import "server-only";
import { createHash } from "node:crypto";

// Minimal Cloudinary client (no SDK): signed direct uploads from the admin browser and deletes.
// Credentials come from CLOUDINARY_URL=cloudinary://<api_key>:<api_secret>@<cloud_name>.

export type CloudinaryResource = "image" | "raw";

type Config = { cloudName: string; apiKey: string; apiSecret: string };

function config(): Config {
  const raw = process.env.CLOUDINARY_URL;
  const m = raw?.match(/^cloudinary:\/\/([^:]+):([^@]+)@(.+)$/);
  if (!m) throw new Error("CLOUDINARY_URL is missing or malformed");
  return { apiKey: m[1], apiSecret: m[2], cloudName: m[3] };
}

export const isCloudinaryConfigured = Boolean(process.env.CLOUDINARY_URL);

/** Cloudinary signature: SHA-1 of the sorted params joined as k=v&k=v, followed by the secret. */
function sign(params: Record<string, string | number>, secret: string): string {
  const toSign = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return createHash("sha1").update(toSign + secret).digest("hex");
}

export type UploadSignature = {
  url: string;
  fields: Record<string, string>;
};

/** Short-lived signature so the browser can upload straight to Cloudinary (no file passes through our server). */
export function createUploadSignature(folder: string, resource: CloudinaryResource): UploadSignature {
  const { cloudName, apiKey, apiSecret } = config();
  const timestamp = Math.floor(Date.now() / 1000);
  const params = { folder, timestamp };
  return {
    url: `https://api.cloudinary.com/v1_1/${cloudName}/${resource}/upload`,
    fields: { api_key: apiKey, folder, timestamp: String(timestamp), signature: sign(params, apiSecret) },
  };
}

/** Best-effort delete; a leftover file in Cloudinary is harmless, so failures are only logged. */
export async function destroyAsset(publicId: string | null | undefined, resource: CloudinaryResource): Promise<void> {
  if (!publicId || !isCloudinaryConfigured) return;
  try {
    const { cloudName, apiKey, apiSecret } = config();
    const timestamp = Math.floor(Date.now() / 1000);
    const body = new URLSearchParams({
      public_id: publicId,
      timestamp: String(timestamp),
      api_key: apiKey,
      signature: sign({ public_id: publicId, timestamp }, apiSecret),
    });
    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/${resource}/destroy`, { method: "POST", body });
    if (!res.ok) console.warn(`Cloudinary destroy failed for ${publicId}: ${res.status}`);
  } catch (e) {
    console.warn(`Cloudinary destroy failed for ${publicId}`, e);
  }
}

/** Only accept URLs that point at our own Cloudinary account. */
export function isOwnCloudinaryUrl(url: string): boolean {
  try {
    const { cloudName } = config();
    const u = new URL(url);
    return u.protocol === "https:" && u.hostname === "res.cloudinary.com" && u.pathname.startsWith(`/${cloudName}/`);
  } catch {
    return false;
  }
}
