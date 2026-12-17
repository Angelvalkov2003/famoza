import "server-only";

// Catalog data access for the public site. Pages and components import only from here.
// Source: Supabase when configured, otherwise the demo data in lib/mock.
//
// Rule from PLAN.md: price_wholesale never leaves the server unless the viewer is a company.
// With Supabase this is enforced twice: the public key cannot even read that column.

import { cache } from "react";
import { buildTree } from "./categories";
import { mockBrands } from "./mock/brands";
import { mockCategories } from "./mock/categories";
import { mockProducts } from "./mock/products";
import { getAdminClient, getPublicClient, isSupabaseConfigured } from "./supabase/server";
import type { Brand, Category, CategoryNode, Product, PublicProduct, StockStatus, Viewer } from "./types";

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

/** Every column the public key may read (see supabase/migrations/0001_catalog.sql). */
export const PUBLIC_PRODUCT_COLUMNS =
  "id, sku, name, slug, description, category_id, brand_id, unit, unit_note, dimensions, thickness, color_ral, weight, price_retail, price_on_request, min_qty, stock_status, lead_time_text, is_active, sort_order";

const PRODUCT_RELATIONS =
  "images:product_images(id, url, alt, sort_order), files:product_files(id, title, url, sort_order)";

type Row = PublicProduct & { price_wholesale?: number | null };

/** Normalizes a Supabase row: numeric → number, children sorted. */
function normalizeProduct<T extends Row>(row: T): T {
  const num = (v: unknown) => (v === null || v === undefined ? null : Number(v));
  return {
    ...row,
    price_retail: num(row.price_retail),
    ...("price_wholesale" in row ? { price_wholesale: num(row.price_wholesale) } : {}),
    images: [...(row.images ?? [])].sort((a, b) => a.sort_order - b.sort_order),
    files: [...(row.files ?? [])].sort((a, b) => a.sort_order - b.sort_order),
  };
}

function fail(what: string, error: { message: string }): never {
  throw new Error(`Supabase: could not load ${what}: ${error.message}`);
}

const loadCategories = cache(async (): Promise<Category[]> => {
  if (!isSupabaseConfigured) return mockCategories;
  const { data, error } = await getPublicClient()
    .from("categories")
    .select("id, parent_id, name, slug, description, image_url, is_active, sort_order");
  if (error) fail("categories", error);
  return data;
});

const loadProducts = cache(async (): Promise<PublicProduct[]> => {
  if (!isSupabaseConfigured) return mockProducts.filter((p) => p.is_active).map(toPublic);
  const { data, error } = await getPublicClient()
    .from("products")
    .select(`${PUBLIC_PRODUCT_COLUMNS}, ${PRODUCT_RELATIONS}`)
    .eq("is_active", true);
  if (error) fail("products", error);
  return (data as unknown as PublicProduct[]).map(normalizeProduct);
});

export const getCategoryTree = cache(async (): Promise<CategoryNode[]> => buildTree(await loadCategories()));

export const getBrands = cache(async (): Promise<Brand[]> => {
  if (!isSupabaseConfigured) return mockBrands;
  const { data, error } = await getPublicClient().from("brands").select("id, name, slug, logo_url").order("name");
  if (error) fail("brands", error);
  return data;
});

const normalize = (s: string) => s.toLocaleLowerCase("bg").normalize("NFKD").replace(/\p{M}/gu, "");

const stockRank: Record<StockStatus, number> = { in_stock: 0, on_order: 1, out_of_stock: 2 };

function matches(p: PublicProduct, q: ProductQuery, brands: readonly Brand[]): boolean {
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

function sortProducts(list: PublicProduct[], sort: SortKey = "relevance"): PublicProduct[] {
  const sorted = list.slice();
  switch (sort) {
    case "price_asc":
      return sorted.sort((a, b) => (a.price_retail ?? Infinity) - (b.price_retail ?? Infinity));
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

// Filtering runs in memory: a roofing store has hundreds to a few thousand products.
// Move it into SQL with pagination if the catalog grows well beyond that.
export async function listProducts(query: ProductQuery): Promise<ProductListing> {
  const [all, brands] = await Promise.all([loadProducts(), getBrands()]);
  const withoutBrand = all.filter((p) => matches(p, { ...query, brandSlugs: undefined }, brands));
  const filtered = withoutBrand.filter((p) => matches(p, query, brands));

  const brandFacets = brands
    .map((b) => ({ ...b, count: withoutBrand.filter((p) => p.brand_id === b.id).length }))
    .filter((b) => b.count > 0);

  return { products: sortProducts(filtered, query.sort), brandFacets };
}

export async function getProductBySlug(slug: string, viewer: Viewer): Promise<Product | PublicProduct | null> {
  if (!isSupabaseConfigured) {
    const p = mockProducts.find((x) => x.slug === slug && x.is_active);
    if (!p) return null;
    return viewer === "company" ? p : toPublic(p);
  }

  if (viewer === "company") {
    // Service role: the only path that reads price_wholesale.
    const { data, error } = await getAdminClient()
      .from("products")
      .select(`${PUBLIC_PRODUCT_COLUMNS}, price_wholesale, ${PRODUCT_RELATIONS}`)
      .eq("slug", slug)
      .eq("is_active", true)
      .maybeSingle();
    if (error) fail("product", error);
    return data ? normalizeProduct(data as unknown as Product) : null;
  }

  return (await loadProducts()).find((p) => p.slug === slug) ?? null;
}
