"use client";

import { useRef, useState } from "react";
import { Loader2, Upload } from "lucide-react";
import { getUploadSignature } from "@/app/admin/upload-actions";

export type UploadedAsset = { url: string; publicId: string; originalName: string };

type Props = {
  kind: "product" | "category" | "file";
  label: string;
  multiple?: boolean;
  onUploaded: (assets: UploadedAsset[]) => void | Promise<void>;
};

const ACCEPT = { product: "image/*", category: "image/*", file: "application/pdf" } as const;
const MAX_MB = { product: 10, category: 10, file: 20 } as const;

/** Uploads straight from the browser to Cloudinary with a server-signed request. */
export function CloudinaryUpload({ kind, label, multiple = false, onUploaded }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(files: FileList) {
    setError(null);
    setBusy(true);
    try {
      const done: UploadedAsset[] = [];
      for (const file of Array.from(files)) {
        if (file.size > MAX_MB[kind] * 1024 * 1024) throw new Error(`„${file.name}“ е по-голям от ${MAX_MB[kind]} MB.`);
        const sig = await getUploadSignature(kind);
        const body = new FormData();
        for (const [k, v] of Object.entries(sig.fields)) body.append(k, v);
        body.append("file", file);
        const res = await fetch(sig.url, { method: "POST", body });
        const json = (await res.json()) as { secure_url?: string; public_id?: string; error?: { message: string } };
        if (!res.ok || !json.secure_url || !json.public_id) {
          throw new Error(json.error?.message ?? `Cloudinary върна грешка ${res.status}.`);
        }
        done.push({ url: json.secure_url, publicId: json.public_id, originalName: file.name });
      }
      await onUploaded(done);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Качването не успя.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT[kind]}
        multiple={multiple}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => e.target.files?.length && upload(e.target.files)}
      />
      <button type="button" className="btn-outline" disabled={busy} onClick={() => inputRef.current?.click()}>
        {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Upload className="size-4" aria-hidden="true" />}
        {busy ? "Качване…" : label}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-sm text-bad">
          {error}
        </p>
      )}
    </div>
  );
}
