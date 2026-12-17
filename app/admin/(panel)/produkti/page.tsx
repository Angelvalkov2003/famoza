import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Eye, EyeOff, ImageOff, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { StockBadge } from "@/components/catalog/stock-badge";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { Flash } from "@/components/admin/flash";
import { AdminPageHeader } from "@/components/admin/page-header";
import { SetupNotice } from "@/components/admin/setup-notice";
import { categoryOptions } from "@/lib/admin/category-options";
import { getAdminBrands, getAdminCategories, getAdminProducts } from "@/lib/admin/data";
import { buildTree, findNode, getAncestors, getDescendantIds } from "@/lib/categories";
import { formatPrice, unitLabel } from "@/lib/format";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import { deleteProduct, toggleProduct } from "./actions";

export const metadata: Metadata = { title: "Продукти" };

const norm = (s: string) => s.toLocaleLowerCase("bg");

export default async function AdminProductsPage({ searchParams }: PageProps<"/admin/produkti">) {
  const sp = await searchParams;
  const addButton = (
    <Link href="/admin/produkti/nov" className="btn-primary">
      <Plus className="size-4" aria-hidden="true" /> Нов продукт
    </Link>
  );
  if (!isSupabaseConfigured) {
    return (
      <>
        <AdminPageHeader eyebrow="Каталог" title="Продукти" />
        <SetupNotice />
      </>
    );
  }

  const [products, categories, brands] = await Promise.all([getAdminProducts(), getAdminCategories(), getAdminBrands()]);
  const tree = buildTree(categories, { includeInactive: true });
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const cat = typeof sp.kategoriya === "string" ? sp.kategoriya : "";
  const catNode = cat ? findNode(tree, cat) : null;
  const catIds = catNode ? new Set(getDescendantIds(catNode)) : null;

  const shown = products.filter(
    (p) => (!catIds || catIds.has(p.category_id)) && (!q || norm(`${p.name} ${p.sku}`).includes(norm(q))),
  );
  const brandName = (id: string | null) => brands.find((b) => b.id === id)?.name;
  const categoryPath = (id: string) =>
    getAncestors(tree, id)
      .map((n) => n.name)
      .join(" › ");

  return (
    <>
      <AdminPageHeader eyebrow="Каталог" title="Продукти" actions={addButton} />
      <Flash ok={sp.ok} error={sp.greshka} />

      <form className="mb-5 flex flex-wrap gap-2" role="search">
        <label htmlFor="q" className="sr-only">
          Търсене по име или артикулен номер
        </label>
        <input id="q" name="q" type="search" defaultValue={q} placeholder="Име или артикулен №" className="field max-w-xs" />
        <label htmlFor="kategoriya" className="sr-only">
          Категория
        </label>
        <select id="kategoriya" name="kategoriya" defaultValue={cat} className="field max-w-xs">
          <option value="">Всички категории</option>
          {categoryOptions(categories).map((c) => (
            <option key={c.id} value={c.id}>
              {"  ".repeat(c.depth * 2)}
              {c.label}
            </option>
          ))}
        </select>
        <button type="submit" className="btn-outline">
          <Search className="size-4" aria-hidden="true" /> Търси
        </button>
      </form>

      <p className="mb-3 text-sm text-ink-muted">
        {shown.length} от {products.length} продукта
      </p>

      <ul className="divide-y divide-line-soft border-y border-line-soft bg-white">
        {shown.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center gap-3 p-3 sm:flex-nowrap">
            <div className="relative aspect-[4/3] w-16 shrink-0 bg-surface">
              {p.image_url ? (
                <Image src={p.image_url} alt="" fill sizes="64px" className="object-cover" />
              ) : (
                <ImageOff className="absolute inset-0 m-auto size-4 text-ink-muted" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <Link href={`/admin/produkti/${p.id}`} className={`font-medium hover:underline ${p.is_active ? "" : "text-ink-muted line-through"}`}>
                {p.name}
              </Link>
              {!p.is_active && <span className="ml-2 text-xs font-semibold text-warn">скрит</span>}
              <p className="truncate text-xs text-ink-muted">
                {p.sku}
                {brandName(p.brand_id) ? ` · ${brandName(p.brand_id)}` : ""} · {categoryPath(p.category_id)}
              </p>
            </div>
            <div className="w-28 text-right text-sm">
              {p.price_on_request || p.price_retail === null ? (
                <span className="text-accent-ink">При запитване</span>
              ) : (
                <>
                  <span className="font-semibold">{formatPrice(p.price_retail)}</span>
                  <span className="text-xs text-ink-muted"> / {unitLabel[p.unit]}</span>
                </>
              )}
            </div>
            <div className="w-28">
              <StockBadge status={p.stock_status} />
            </div>
            <div className="flex items-center">
              <form action={toggleProduct.bind(null, p.id, !p.is_active)}>
                <button
                  type="submit"
                  className="flex size-9 items-center justify-center text-ink-muted hover:text-ink"
                  aria-label={p.is_active ? `Скрий „${p.name}“` : `Покажи „${p.name}“`}
                >
                  {p.is_active ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
                </button>
              </form>
              <Link
                href={`/admin/produkti/${p.id}`}
                className="flex size-9 items-center justify-center text-ink-muted hover:text-ink"
                aria-label={`Редактирай „${p.name}“`}
              >
                <Pencil className="size-4" aria-hidden="true" />
              </Link>
              <form action={deleteProduct.bind(null, p.id)}>
                <ConfirmSubmit
                  message={`Да изтрия ли „${p.name}“ заедно със снимките и файловете му? Това не може да се върне.`}
                  label={`Изтрий „${p.name}“`}
                  className="flex size-9 items-center justify-center text-ink-muted hover:text-bad"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </ConfirmSubmit>
              </form>
            </div>
          </li>
        ))}
        {shown.length === 0 && <li className="p-8 text-center text-sm text-ink-muted">Няма продукти по тези критерии.</li>}
      </ul>
    </>
  );
}
