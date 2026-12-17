import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Building2, FileText, Phone, Truck, Warehouse } from "lucide-react";
import { Breadcrumbs } from "@/components/catalog/breadcrumbs";
import { AddToCartWithQuantity } from "@/components/catalog/add-to-cart";
import { StockBadge } from "@/components/catalog/stock-badge";
import { Gallery } from "@/components/product/gallery";
import { getBrands, getCategoryTree, getProductBySlug } from "@/lib/catalog";
import { categoryHref, getAncestors } from "@/lib/categories";
import { formatPrice, unitLabel, VAT_RATE, withoutVat } from "@/lib/format";
import { site } from "@/lib/site";
import { getViewer } from "@/lib/account/profile";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import type { Viewer } from "@/lib/types";

/** The signed-in account decides. In demo mode (no Supabase) `?demo=firma` previews the company view. */
async function viewerFrom(sp: Record<string, string | string[] | undefined>): Promise<Viewer> {
  if (!isSupabaseConfigured) return sp.demo === "firma" ? "company" : "guest";
  return getViewer();
}

export async function generateMetadata({ params }: PageProps<"/produkt/[slug]">): Promise<Metadata> {
  const p = await getProductBySlug((await params).slug, "guest");
  if (!p) return {};
  return {
    title: p.name,
    description: p.description ?? `${p.name} – поръчайте онлайн от склада на Фамоза-7 в София.`,
    alternates: { canonical: `/produkt/${p.slug}` },
  };
}

export default async function ProductPage({ params, searchParams }: PageProps<"/produkt/[slug]">) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const viewer = await viewerFrom(sp);
  const [p, tree, brands] = await Promise.all([getProductBySlug(slug, viewer), getCategoryTree(), getBrands()]);
  if (!p) notFound();

  const trail = getAncestors(tree, p.category_id);
  const brand = brands.find((b) => b.id === p.brand_id);
  const soldOut = p.stock_status === "out_of_stock";
  const onRequest = p.price_on_request || p.price_retail === null;
  const wholesale = "price_wholesale" in p ? p.price_wholesale : null;
  const unit = unitLabel[p.unit];

  const specs: [string, string | null][] = [
    ["Артикулен №", p.sku],
    ["Марка", brand?.name ?? null],
    ["Размери", p.dimensions],
    ["Дебелина", p.thickness],
    ["Цвят", p.color_ral],
    ["Тегло", p.weight],
    ["Мерна единица", p.unit_note ? `${unit} (${p.unit_note})` : unit],
    ["Минимално количество", p.min_qty > 1 ? `${p.min_qty} ${unit}` : null],
  ];

  return (
    <div className="container-page py-5 lg:py-8">
      <Breadcrumbs
        items={[
          { label: "Каталог", href: "/" },
          ...trail.map((n) => ({ label: n.name, href: categoryHref(n) })),
          { label: p.name },
        ]}
      />

      <div className="mt-5 grid gap-8 lg:grid-cols-2 lg:gap-12">
        <Gallery images={p.images} name={p.name} />

        <div>
          {brand && <p className="eyebrow">{brand.name}</p>}
          <h1 className="mt-2 text-2xl font-bold leading-tight sm:text-3xl">{p.name}</h1>
          <div className="mt-3">
            <StockBadge status={p.stock_status} leadTime={p.lead_time_text} />
          </div>

          <div className="mt-6 border-y border-line py-5">
            {onRequest ? (
              <>
                <p className="text-xl font-bold text-accent-ink">Цена при запитване</p>
                <p className="mt-1 text-sm text-ink-muted">
                  Добавете в количката и изпратете поръчка: ще ви върнем оферта.
                </p>
              </>
            ) : (
              <>
                <p>
                  <span className="text-3xl font-bold">{formatPrice(p.price_retail!)}</span>
                  <span className="text-ink-muted"> / {unit}</span>
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  с {Math.round(VAT_RATE * 100)}% ДДС{p.unit_note ? ` · ${p.unit_note}` : ""}
                </p>
              </>
            )}

            {viewer === "company" && !onRequest && (
              <div className="mt-4 border-l-4 border-accent bg-surface p-4">
                <p className="flex items-center gap-2 text-sm font-semibold">
                  <Building2 className="size-4" aria-hidden="true" /> За фирми
                </p>
                <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                  {wholesale !== null && (
                    <>
                      <dt className="text-ink-muted">Цена на едро</dt>
                      <dd className="font-bold">
                        {formatPrice(wholesale)} <span className="font-normal text-ink-muted">с ДДС</span>
                      </dd>
                      <dt className="text-ink-muted">Цена на едро без ДДС</dt>
                      <dd className="font-semibold">{formatPrice(withoutVat(wholesale))}</dd>
                    </>
                  )}
                  <dt className="text-ink-muted">Цена на дребно без ДДС</dt>
                  <dd>{formatPrice(withoutVat(p.price_retail!))}</dd>
                </dl>
              </div>
            )}
          </div>

          <div className="mt-5">
            <AddToCartWithQuantity
              disabled={soldOut}
              line={{
                productId: p.id,
                slug: p.slug,
                sku: p.sku,
                name: p.name,
                unit: p.unit,
                unitNote: p.unit_note,
                imageUrl: p.images[0]?.url ?? null,
                priceRetail: onRequest ? null : p.price_retail,
                minQty: p.min_qty,
              }}
            />
            {soldOut && (
              <p className="mt-3 text-sm text-ink-muted">
                Продуктът е изчерпан. Обадете се на{" "}
                <a href={site.store.phoneHref} className="font-semibold text-ink underline">
                  {site.store.phone}
                </a>{" "}
                за срок на доставка.
              </p>
            )}
          </div>

          <ul className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
            <li className="flex gap-3 border border-line p-3">
              <Warehouse className="size-5 shrink-0 text-accent-ink" aria-hidden="true" />
              <span>
                <span className="font-semibold">Вземане от склада</span>
                <span className="block text-ink-muted">кв. „Суходол“, Пон.–Пет. 08–17 ч.</span>
              </span>
            </li>
            <li className="flex gap-3 border border-line p-3">
              <Truck className="size-5 shrink-0 text-accent-ink" aria-hidden="true" />
              <span>
                <span className="font-semibold">Доставка до адрес</span>
                <span className="block text-ink-muted">цената се договаря при потвърждение</span>
              </span>
            </li>
          </ul>

          <p className="mt-4 flex items-center gap-2 text-sm text-ink-muted">
            <Phone className="size-4" aria-hidden="true" /> Въпроси за продукта:{" "}
            <a href={site.store.phoneHref} className="font-semibold text-ink hover:underline">
              {site.store.phone}
            </a>
          </p>

          {!isSupabaseConfigured ? (
            <p className="mt-6 text-xs text-ink-muted">
              Демо преглед:{" "}
              {viewer === "company" ? (
                <Link href={`/produkt/${p.slug}`} className="font-semibold text-accent-ink underline">
                  виж като гост
                </Link>
              ) : (
                <Link href={`/produkt/${p.slug}?demo=firma`} className="font-semibold text-accent-ink underline">
                  виж като фирма (цени на едро)
                </Link>
              )}
            </p>
          ) : viewer === "guest" ? (
            <p className="mt-6 text-xs text-ink-muted">
              Фирма ли сте?{" "}
              <Link href="/registratsiya" className="font-semibold text-accent-ink underline">
                Регистрирайте фирмен акаунт
              </Link>
              , за да виждате цените на едро.
            </p>
          ) : null}
        </div>
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-3">
        <section aria-labelledby="specs" className="lg:col-span-2">
          <p className="eyebrow">Продукт</p>
          <h2 id="specs" className="mt-1 text-xl font-semibold">
            Характеристики
          </h2>
          {p.description && <p className="mt-4 max-w-prose">{p.description}</p>}
          <dl className="mt-5 divide-y divide-line-soft border-y border-line-soft text-sm">
            {specs
              .filter((s): s is [string, string] => Boolean(s[1]))
              .map(([k, v]) => (
                <div key={k} className="grid grid-cols-[minmax(0,10rem)_1fr] gap-4 py-3">
                  <dt className="text-ink-muted">{k}</dt>
                  <dd className="font-medium">{v}</dd>
                </div>
              ))}
          </dl>
        </section>

        {p.files.length > 0 && (
          <section aria-labelledby="docs">
            <p className="eyebrow">Документи</p>
            <h2 id="docs" className="mt-1 text-xl font-semibold">
              Файлове за изтегляне
            </h2>
            <ul className="mt-5 space-y-2">
              {p.files.map((f) => (
                <li key={f.id}>
                  <a
                    href={f.url}
                    className="flex min-h-14 items-center gap-3 border border-line px-4 py-3 text-sm font-medium hover:border-ink"
                  >
                    <FileText className="size-5 shrink-0 text-accent-ink" aria-hidden="true" />
                    {f.title}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
