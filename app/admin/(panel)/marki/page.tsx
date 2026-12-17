import type { Metadata } from "next";
import { Plus, Trash2 } from "lucide-react";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { Flash } from "@/components/admin/flash";
import { AdminPageHeader } from "@/components/admin/page-header";
import { SetupNotice } from "@/components/admin/setup-notice";
import { getAdminBrands } from "@/lib/admin/data";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import { deleteBrand, saveBrand } from "./actions";

export const metadata: Metadata = { title: "Марки" };

export default async function AdminBrandsPage({ searchParams }: PageProps<"/admin/marki">) {
  const sp = await searchParams;
  if (!isSupabaseConfigured) {
    return (
      <>
        <AdminPageHeader eyebrow="Каталог" title="Марки" />
        <SetupNotice />
      </>
    );
  }
  const brands = await getAdminBrands();

  return (
    <>
      <AdminPageHeader eyebrow="Каталог" title="Марки" />
      <Flash ok={sp.ok} error={sp.greshka} />

      <form action={saveBrand} className="mb-8 flex max-w-2xl flex-wrap items-end gap-3 border border-line bg-white p-4">
        <div className="min-w-48 flex-1">
          <label htmlFor="new-brand" className="mb-1.5 block text-sm font-medium">
            Нова марка
          </label>
          <input id="new-brand" name="name" required maxLength={120} placeholder="напр. Bramac" className="field" />
        </div>
        <button type="submit" className="btn-primary">
          <Plus className="size-4" aria-hidden="true" /> Добави
        </button>
      </form>

      <ul className="max-w-2xl divide-y divide-line-soft border-y border-line-soft bg-white">
        {brands.map((b) => (
          <li key={b.id} className="flex flex-wrap items-end gap-3 p-3">
            <form action={saveBrand} className="flex flex-1 flex-wrap items-end gap-3">
              <input type="hidden" name="id" value={b.id} />
              <div className="min-w-40 flex-1">
                <label htmlFor={`name-${b.id}`} className="mb-1 block text-xs text-ink-muted">
                  Име
                </label>
                <input id={`name-${b.id}`} name="name" defaultValue={b.name} required className="field h-10" />
              </div>
              <div className="min-w-40 flex-1">
                <label htmlFor={`slug-${b.id}`} className="mb-1 block text-xs text-ink-muted">
                  Адрес (slug) · {b.product_count} продукта
                </label>
                <input id={`slug-${b.id}`} name="slug" defaultValue={b.slug} className="field h-10 font-mono" />
              </div>
              <button type="submit" className="btn-outline h-10 px-4">
                Запази
              </button>
            </form>
            <form action={deleteBrand.bind(null, b.id)}>
              <ConfirmSubmit
                message={`Да изтрия ли марката „${b.name}“? ${b.product_count} продукта ще останат без марка.`}
                label={`Изтрий „${b.name}“`}
                className="flex size-10 items-center justify-center text-ink-muted hover:text-bad"
              >
                <Trash2 className="size-4" aria-hidden="true" />
              </ConfirmSubmit>
            </form>
          </li>
        ))}
        {brands.length === 0 && <li className="p-6 text-center text-sm text-ink-muted">Още няма марки.</li>}
      </ul>
    </>
  );
}
