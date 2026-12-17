"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useFormAction } from "@/lib/use-form-action";
import { X } from "lucide-react";
import { saveCategory } from "@/app/admin/(panel)/kategorii/actions";
import type { FormState } from "@/lib/admin/form";
import { slugify } from "@/lib/slug";
import type { Category } from "@/lib/types";
import { CloudinaryUpload } from "./cloudinary-upload";

export type ParentOption = { id: string; label: string; depth: number };

export function CategoryForm({
  category,
  parents,
  defaultParentId,
}: {
  category?: Category;
  parents: ParentOption[];
  defaultParentId?: string | null;
}) {
  const [state, onSubmit, pending] = useFormAction<FormState>(saveCategory, { error: null });
  const [name, setName] = useState(category?.name ?? "");
  const [slug, setSlug] = useState(category?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(category));
  const [imageUrl, setImageUrl] = useState(category?.image_url ?? "");

  return (
    <form onSubmit={onSubmit} className="max-w-2xl space-y-5 border border-line bg-white p-5 sm:p-6">
      {category && <input type="hidden" name="id" value={category.id} />}

      <div>
        <label htmlFor="name" className="mb-1.5 block text-sm font-medium">
          Име <span className="text-bad">*</span>
        </label>
        <input
          id="name"
          name="name"
          required
          maxLength={120}
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (!slugTouched) setSlug(slugify(e.target.value));
          }}
          className="field"
        />
      </div>

      <div>
        <label htmlFor="slug" className="mb-1.5 block text-sm font-medium">
          Адрес (slug)
        </label>
        <input
          id="slug"
          name="slug"
          value={slug}
          onChange={(e) => {
            setSlugTouched(true);
            setSlug(e.target.value);
          }}
          pattern="[a-z0-9]+(-[a-z0-9]+)*"
          className="field font-mono"
          aria-describedby="slug-hint"
        />
        <p id="slug-hint" className="mt-1 text-xs text-ink-muted">
          Попълва се сам от името на латиница. Сменете го само ако трябва; старите линкове към категорията ще спрат да работят.
        </p>
      </div>

      <div>
        <label htmlFor="parent_id" className="mb-1.5 block text-sm font-medium">
          Родителска категория
        </label>
        <select id="parent_id" name="parent_id" defaultValue={category?.parent_id ?? defaultParentId ?? ""} className="field">
          <option value="">— Главна категория (в менюто) —</option>
          {parents.map((p) => (
            <option key={p.id} value={p.id}>
              {"  ".repeat(p.depth * 2)}
              {p.depth > 0 ? "└ " : ""}
              {p.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="description" className="mb-1.5 block text-sm font-medium">
          Кратко описание <span className="text-ink-muted">(по желание)</span>
        </label>
        <textarea id="description" name="description" rows={3} defaultValue={category?.description ?? ""} className="field h-auto py-2" />
      </div>

      <div>
        <p className="mb-1.5 text-sm font-medium">
          Снимка <span className="text-ink-muted">(по желание)</span>
        </p>
        <input type="hidden" name="image_url" value={imageUrl} />
        {imageUrl ? (
          <div className="flex items-center gap-3">
            <div className="relative aspect-[4/3] w-32 border border-line bg-surface">
              <Image src={imageUrl} alt="" fill sizes="128px" className="object-cover" />
            </div>
            <button type="button" onClick={() => setImageUrl("")} className="btn-outline h-9 px-3">
              <X className="size-4" aria-hidden="true" /> Премахни
            </button>
          </div>
        ) : (
          <CloudinaryUpload kind="category" label="Качи снимка" onUploaded={([a]) => setImageUrl(a.url)} />
        )}
      </div>

      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
        <input type="checkbox" name="is_active" defaultChecked={category?.is_active ?? true} className="size-5 accent-[#a84f0c]" />
        Видима в сайта
      </label>

      {state.error && (
        <p role="alert" className="text-sm font-medium text-bad">
          {state.error}
        </p>
      )}

      <div className="flex flex-wrap gap-2 border-t border-line-soft pt-5">
        <button type="submit" disabled={pending} className="btn-primary">
          {pending ? "Запазване…" : category ? "Запази" : "Добави категорията"}
        </button>
        <Link href="/admin/kategorii" className="btn-outline">
          Отказ
        </Link>
      </div>
    </form>
  );
}
