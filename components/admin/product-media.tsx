"use client";

// Images and PDF files of one product: upload to Cloudinary, reorder, rename, delete.

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ArrowLeft, ArrowRight, ArrowDown, ArrowUp, FileText, Trash2 } from "lucide-react";
import {
  addProductFile,
  addProductImages,
  deleteProductMedia,
  renameProductFile,
  reorderProductMedia,
} from "@/app/admin/(panel)/produkti/actions";
import type { AdminProduct } from "@/lib/admin/data";
import { CloudinaryUpload } from "./cloudinary-upload";

const iconBtn =
  "flex size-9 items-center justify-center rounded-xs bg-white/90 text-ink hover:bg-white disabled:pointer-events-none disabled:opacity-30";

function move<T>(list: T[], from: number, to: number): T[] {
  const next = list.slice();
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export function ProductMedia({ product }: { product: AdminProduct }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const run = (fn: () => Promise<string | null>) =>
    startTransition(async () => {
      setError(null);
      const err = await fn();
      if (err) setError(err);
      router.refresh();
    });

  const { images, files } = product;

  return (
    <div className="space-y-6" aria-busy={pending}>
      {error && (
        <p role="alert" className="border-l-4 border-bad bg-white p-3 text-sm text-bad">
          {error}
        </p>
      )}

      <section className="space-y-4 border border-line bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold">Снимки</h2>
            <p className="text-xs text-ink-muted">Първата снимка е главната (в картата на продукта). До 10 MB на снимка.</p>
          </div>
          <CloudinaryUpload
            kind="product"
            multiple
            label="Качи снимки"
            onUploaded={(assets) => run(() => addProductImages(product.id, assets, product.name))}
          />
        </div>
        {images.length ? (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {images.map((img, i) => (
              <li key={img.id} className="group relative border border-line">
                <div className="relative aspect-[4/3] bg-surface">
                  <Image src={img.url} alt={img.alt} fill sizes="240px" className="object-cover" />
                </div>
                {i === 0 && (
                  <span className="absolute left-2 top-2 bg-accent px-2 py-0.5 text-[11px] font-bold text-navy">Главна</span>
                )}
                <div className="flex justify-between gap-1 border-t border-line bg-surface p-1">
                  <div className="flex gap-1">
                    <button
                      type="button"
                      className={iconBtn}
                      disabled={i === 0 || pending}
                      aria-label="Премести наляво"
                      onClick={() => run(() => reorderProductMedia(product.id, "product_images", move(images, i, i - 1).map((x) => x.id)))}
                    >
                      <ArrowLeft className="size-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className={iconBtn}
                      disabled={i === images.length - 1 || pending}
                      aria-label="Премести надясно"
                      onClick={() => run(() => reorderProductMedia(product.id, "product_images", move(images, i, i + 1).map((x) => x.id)))}
                    >
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                  <button
                    type="button"
                    className={`${iconBtn} hover:text-bad`}
                    disabled={pending}
                    aria-label={`Изтрий снимка ${i + 1}`}
                    onClick={() => {
                      if (window.confirm("Да изтрия ли снимката?")) run(() => deleteProductMedia(product.id, "product_images", img.id));
                    }}
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="border border-dashed border-line-strong p-6 text-center text-sm text-ink-muted">Още няма снимки.</p>
        )}
      </section>

      <section className="space-y-4 border border-line bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold">PDF файлове</h2>
            <p className="text-xs text-ink-muted">Технически листове, декларации, сертификати. До 20 MB на файл.</p>
          </div>
          <CloudinaryUpload
            kind="file"
            label="Качи PDF"
            onUploaded={([a]) => run(() => addProductFile(product.id, a, a.originalName.replace(/\.pdf$/i, "")))}
          />
        </div>
        {files.length ? (
          <ul className="divide-y divide-line-soft border-y border-line-soft">
            {files.map((f, i) => (
              <li key={f.id} className="flex flex-wrap items-center gap-2 py-2">
                <FileText className="size-5 shrink-0 text-accent-ink" aria-hidden="true" />
                <form
                  className="flex min-w-48 flex-1 gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const title = String(new FormData(e.currentTarget).get("title") ?? "");
                    run(() => renameProductFile(product.id, f.id, title));
                  }}
                >
                  <label htmlFor={`file-${f.id}`} className="sr-only">
                    Заглавие на файла
                  </label>
                  <input id={`file-${f.id}`} name="title" defaultValue={f.title} className="field h-9" />
                  <button type="submit" className="btn-outline h-9 px-3" disabled={pending}>
                    Запази
                  </button>
                </form>
                <a href={f.url} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-accent-ink underline">
                  Отвори
                </a>
                <button
                  type="button"
                  className="flex size-9 items-center justify-center text-ink-muted disabled:opacity-30"
                  disabled={i === 0 || pending}
                  aria-label="Премести нагоре"
                  onClick={() => run(() => reorderProductMedia(product.id, "product_files", move(files, i, i - 1).map((x) => x.id)))}
                >
                  <ArrowUp className="size-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="flex size-9 items-center justify-center text-ink-muted disabled:opacity-30"
                  disabled={i === files.length - 1 || pending}
                  aria-label="Премести надолу"
                  onClick={() => run(() => reorderProductMedia(product.id, "product_files", move(files, i, i + 1).map((x) => x.id)))}
                >
                  <ArrowDown className="size-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="flex size-9 items-center justify-center text-ink-muted hover:text-bad"
                  disabled={pending}
                  aria-label={`Изтрий ${f.title}`}
                  onClick={() => {
                    if (window.confirm(`Да изтрия ли „${f.title}“?`)) run(() => deleteProductMedia(product.id, "product_files", f.id));
                  }}
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="border border-dashed border-line-strong p-6 text-center text-sm text-ink-muted">Още няма файлове.</p>
        )}
      </section>
    </div>
  );
}
