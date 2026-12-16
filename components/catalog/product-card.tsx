import Link from "next/link";
import { formatPrice, unitLabel } from "@/lib/format";
import type { PublicProduct } from "@/lib/types";
import { AddToCartButton } from "./add-to-cart";
import { ProductImage } from "./product-image";
import { StockBadge } from "./stock-badge";

export function ProductCard({ product: p, brandName }: { product: PublicProduct; brandName: string | null }) {
  const href = `/produkt/${p.slug}`;
  const soldOut = p.stock_status === "out_of_stock";
  const specs = [p.dimensions, p.thickness, p.color_ral].filter(Boolean).join(" · ");

  return (
    <article
      className="group relative flex w-full min-w-0 flex-col border border-line bg-white transition-colors duration-150 hover:border-ink"
    >
      <ProductImage
        image={p.images[0]}
        sizes="(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 50vw"
        className={soldOut ? "grayscale" : ""}
      />
      <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
        <p className="text-[11px] font-semibold tracking-[0.1em] text-ink-muted uppercase">{brandName ?? " "}</p>
        <h3 className="line-clamp-3 text-sm font-semibold leading-snug hyphens-auto [overflow-wrap:anywhere]">
          {/* Stretched link: the whole card is clickable, the add button stays separate. */}
          <Link href={href} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
            {p.name}
          </Link>
        </h3>
        {specs && <p className="text-xs text-ink-muted">{specs}</p>}
        <div className="mt-auto space-y-2 pt-2">
          <StockBadge status={p.stock_status} />
          <div className="min-h-11">
            {p.price_on_request || p.price_retail === null ? (
              <p className="text-sm font-semibold text-accent-ink">Цена при запитване</p>
            ) : (
              <p className="leading-tight">
                <span className="text-lg font-bold">{formatPrice(p.price_retail)}</span>
                <span className="text-xs text-ink-muted"> / {unitLabel[p.unit]}</span>
                <span className="block text-[11px] text-ink-muted">с ДДС{p.unit_note ? ` · ${p.unit_note}` : ""}</span>
              </p>
            )}
          </div>
          <div className="relative z-10">
            <AddToCartButton
              disabled={soldOut}
              line={{
                productId: p.id,
                slug: p.slug,
                sku: p.sku,
                name: p.name,
                unit: p.unit,
                unitNote: p.unit_note,
                imageUrl: p.images[0]?.url ?? null,
                priceRetail: p.price_on_request ? null : p.price_retail,
                minQty: p.min_qty,
              }}
            />
          </div>
        </div>
      </div>
      {/* Keyboard focus ring for the stretched link */}
      <span className="pointer-events-none absolute inset-0 hidden outline-2 outline-offset-2 outline-accent-ink group-has-[a:focus-visible]:block" aria-hidden="true" />
    </article>
  );
}
