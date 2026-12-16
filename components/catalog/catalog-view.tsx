import Link from "next/link";
import { ArrowRight, SearchX } from "lucide-react";
import { categoryHref } from "@/lib/categories";
import { getBrands, listProducts } from "@/lib/catalog";
import type { CatalogFilters } from "@/lib/search-params";
import type { CategoryNode } from "@/lib/types";
import { Breadcrumbs, type Crumb } from "./breadcrumbs";
import { DesktopFilters, MobileFiltersButton, SortSelect } from "./filters";
import { ProductCard } from "./product-card";

type Props = {
  eyebrow: string;
  title: React.ReactNode;
  intro?: string;
  crumbs?: Crumb[];
  subcategories: CategoryNode[];
  categoryIds?: string[];
  filters: CatalogFilters;
  hero?: boolean;
};

/** Low dark banner: brand feel without pushing products below the fold. */
function Banner({ eyebrow, title, intro, crumbs, hero }: Pick<Props, "eyebrow" | "title" | "intro" | "crumbs" | "hero">) {
  return (
    <section className="on-dark relative overflow-hidden bg-navy text-white">
      {/* Roof-line pattern stands in for a real roof photo until the client provides one. */}
      <svg className="absolute inset-0 h-full w-full opacity-[0.07]" aria-hidden="true">
        <defs>
          <pattern id="roof" width="56" height="28" patternUnits="userSpaceOnUse">
            <path d="M0 28 L28 4 L56 28" fill="none" stroke="#fff" strokeWidth="1.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#roof)" />
      </svg>
      <div className={`container-page relative ${hero ? "py-6 sm:py-12" : "py-5 sm:py-8"}`}>
        {crumbs && (
          <div className="mb-3">
            <Breadcrumbs items={crumbs} dark />
          </div>
        )}
        <p className="eyebrow">{eyebrow}</p>
        <h1 className={`mt-2 font-bold leading-tight ${hero ? "text-2xl sm:text-4xl" : "text-2xl sm:text-3xl"}`}>{title}</h1>
        {intro && <p className="mt-3 hidden max-w-2xl text-sm text-white/75 sm:block sm:text-base">{intro}</p>}
      </div>
    </section>
  );
}

export async function CatalogView(props: Props) {
  const { subcategories, categoryIds, filters } = props;
  const [{ products, brandFacets }, brands] = await Promise.all([
    listProducts({
      categoryIds,
      brandSlugs: filters.brands,
      stock: filters.available ? "available" : undefined,
      q: filters.q,
      sort: filters.sort,
    }),
    getBrands(),
  ]);
  const brandName = (id: string | null) => brands.find((b) => b.id === id)?.name ?? null;
  const activeCount = filters.brands.length + (filters.available ? 1 : 0);
  const facets = brandFacets.map(({ slug, name, count }) => ({ slug, name, count }));

  return (
    <>
      <Banner {...props} />

      {subcategories.length > 0 && (
        <section aria-label="Подкатегории" className="border-b border-line bg-surface">
          <ul className="container-page flex gap-2 overflow-x-auto py-4 sm:grid sm:grid-cols-3 sm:overflow-visible lg:grid-cols-4 xl:grid-cols-6">
            {subcategories.map((c) => (
              <li key={c.id} className="shrink-0">
                <Link
                  href={categoryHref(c)}
                  className="flex h-full min-h-14 items-center justify-between gap-3 border border-line bg-white px-4 py-3 text-sm font-semibold transition-colors duration-150 hover:border-ink"
                >
                  <span>{c.name}</span>
                  <ArrowRight className="size-4 shrink-0 text-accent-ink" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="container-page flex gap-10 py-6 lg:py-8">
        <DesktopFilters brands={facets} />

        <section aria-labelledby="results-heading" className="min-w-0 flex-1">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 id="results-heading" className="text-sm text-ink-muted">
              {filters.q && (
                <>
                  Резултати за <span className="font-semibold text-ink">„{filters.q}“</span>:{" "}
                </>
              )}
              <span className="font-semibold text-ink">{products.length}</span>{" "}
              {products.length === 1 ? "продукт" : "продукта"}
            </h2>
            <div className="flex items-center gap-2">
              <MobileFiltersButton brands={facets} activeCount={activeCount} resultCount={products.length} />
              <SortSelect value={filters.sort} />
            </div>
          </div>

          {products.length > 0 ? (
            <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
              {products.map((p) => (
                <li key={p.id} className="flex">
                  <div className="flex w-full">
                    <ProductCard product={p} brandName={brandName(p.brand_id)} />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex flex-col items-center border border-dashed border-line-strong px-6 py-16 text-center">
              <SearchX className="size-10 text-ink-muted" aria-hidden="true" />
              <p className="mt-4 font-semibold">Няма продукти по тези критерии</p>
              <p className="mt-1 max-w-sm text-sm text-ink-muted">
                Пробвайте с по-малко филтри или ни се обадете: ще намерим материала и по поръчка.
              </p>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
