// Catalog data access. Today it reads the demo data in lib/mock; in stage 2 the same
// functions will query Supabase. Pages and components must only import from here.
//
// Rule from PLAN.md: price_wholesale never leaves the server unless the viewer is a company.

import { cache } from "react";
import { buildTree } from "./categories";
import { mockBrands } from "./mock/brands";
import { mockCategories } from "./mock/categories";
import { mockProducts } from "./mock/products";
import type { Brand, CategoryNode, Product, PublicProduct, StockStatus, Viewer } from "./types";

export type SortKey = "relevance" | "price_asc" | "price_desc" | "name";

export type ProductQuery = {
  categoryIds?: readonly string[];
  brandSlugs?: readonly string[];
  stock?: "available"; // in_stock + on_order
  q?: string;
  sort?: SortKey;
};

export function toPublic(p: Product): PublicProduct {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { price_wholesale, ...rest } = p;
  return rest;
}

export const getCategoryTree = cache(async (): Promise<CategoryNode[]> => buildTree(mockCategories));

export const getBrands = cache(async (): Promise<Brand[]> => mockBrands);

const normalize = (s: string) => s.toLocaleLowerCase("bg").normalize("NFKD").replace(/\p{M}/gu, "");

const stockRank: Record<StockStatus, number> = { in_stock: 0, on_order: 1, out_of_stock: 2 };

function matches(p: Product, q: ProductQuery, brands: readonly Brand[]): boolean {
  if (!p.is_active) return false;
  if (q.categoryIds && !q.categoryIds.includes(p.category_id)) return false;
  if (q.brandSlugs?.length) {
    const slug = brands.find((b) => b.id === p.brand_id)?.slug;
    if (!slug || !q.brandSlugs.includes(slug)) return false;
  }
  if (q.stock === "available" && p.stock_status === "out_of_stock") return false;
  if (q.q) {
    const hay = normalize(`${p.name} ${p.sku} ${brands.find((b) => b.id === p.brand_id)?.name ?? ""}`);
    if (!normalize(q.q).split(/\s+/).filter(Boolean).every((w) => hay.includes(w))) return false;
  }
  return true;
}

function sortProducts(list: Product[], sort: SortKey = "relevance"): Product[] {
  const price = (p: Product) => p.price_retail ?? Number.POSITIVE_INFINITY;
  const sorted = list.slice();
  switch (sort) {
    case "price_asc":
      return sorted.sort((a, b) => price(a) - price(b));
    case "price_desc":
      return sorted.sort((a, b) => (b.price_retail ?? -1) - (a.price_retail ?? -1));
    case "name":
      return sorted.sort((a, b) => a.name.localeCompare(b.name, "bg"));
    default:
      return sorted.sort(
        (a, b) => stockRank[a.stock_status] - stockRank[b.stock_status] || a.sort_order - b.sort_order,
      );
  }
}

export type ProductListing = {
  products: PublicProduct[];
  /** Brands that occur in the result before the brand filter is applied, with counts. */
  brandFacets: (Brand & { count: number })[];
};

export async function listProducts(query: ProductQuery): Promise<ProductListing> {
  const brands = await getBrands();
  const withoutBrand = mockProducts.filter((p) => matches(p, { ...query, brandSlugs: undefined }, brands));
  const filtered = withoutBrand.filter((p) => matches(p, query, brands));

  const brandFacets = brands
    .map((b) => ({ ...b, count: withoutBrand.filter((p) => p.brand_id === b.id).length }))
    .filter((b) => b.count > 0);

  return { products: sortProducts(filtered, query.sort).map(toPublic), brandFacets };
}

export async function getProductBySlug(slug: string, viewer: Viewer): Promise<Product | PublicProduct | null> {
  const p = mockProducts.find((x) => x.slug === slug && x.is_active);
  if (!p) return null;
  return viewer === "company" ? p : toPublic(p);
}

export async function getAllProductSlugs(): Promise<string[]> {
  return mockProducts.filter((p) => p.is_active).map((p) => p.slug);
}
