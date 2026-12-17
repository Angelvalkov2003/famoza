"use server";

import { requireAdmin } from "@/lib/admin/auth";
import { createUploadSignature, isCloudinaryConfigured, type CloudinaryResource, type UploadSignature } from "@/lib/cloudinary";

const FOLDERS = { product: "famoza/products", category: "famoza/categories", file: "famoza/files" } as const;

/** Signs one browser → Cloudinary upload. Admin only. */
export async function getUploadSignature(kind: keyof typeof FOLDERS): Promise<UploadSignature> {
  await requireAdmin();
  if (!isCloudinaryConfigured) throw new Error("CLOUDINARY_URL не е зададен.");
  const resource: CloudinaryResource = kind === "file" ? "raw" : "image";
  return createUploadSignature(FOLDERS[kind], resource);
}
