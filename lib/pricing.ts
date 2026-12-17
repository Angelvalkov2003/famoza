import "server-only";
import { mockProducts } from "./mock/products";
import { getAdminClient, isSupabaseConfigured } from "./supabase/server";
import type { StockStatus, Unit, Viewer } from "./types";

// The one place that decides what a cart line costs (PLAN.md section 10):
//  * prices are stored VAT-inclusive;
//  * companies pay the wholesale price when the product has one, everyone else the retail price;
//  * "price on request" lines carry no price.

export type PricedProduct = {
  id: string;
  sku: string;
  name: string;
  slug: string;
  unit: Unit;
  min_qty: number;
  stock_status: StockStatus;
  unitPrice: number | null;
  priceKind: "retail" | "wholesale" | null;
};

type Row = {
  id: string;
  sku: string;
  name: string;
  slug: string;
  unit: Unit;
  min_qty: number;
  stock_status: StockStatus;
  price_retail: number | string | null;
  price_wholesale: number | string | null;
  price_on_request: boolean;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const num = (v: number | string | null) => (v === null ? null : Number(v));

function price(row: Row, viewer: Viewer): PricedProduct {
  const retail = num(row.price_retail);
  const wholesale = num(row.price_wholesale);
  const onRequest = row.price_on_request || retail === null;
  const useWholesale = !onRequest && viewer === "company" && wholesale !== null;
  return {
    id: row.id,
    sku: row.sku,
    name: row.name,
    slug: row.slug,
    unit: row.unit,
    min_qty: row.min_qty,
    stock_status: row.stock_status,
    unitPrice: onRequest ? null : useWholesale ? wholesale : retail,
    priceKind: onRequest ? null : useWholesale ? "wholesale" : "retail",
  };
}

/** Active products by id, priced for this viewer. Unknown or hidden ids are left out. */
export async function priceProducts(ids: string[], viewer: Viewer): Promise<Map<string, PricedProduct>> {
  const wanted = [...new Set(ids.filter((id) => UUID.test(id) || !isSupabaseConfigured))].slice(0, 200);
  const out = new Map<string, PricedProduct>();
  if (wanted.length === 0) return out;

  let rows: Row[];
  if (!isSupabaseConfigured) {
    rows = mockProducts.filter((p) => p.is_active && wanted.includes(p.id));
  } else {
    // Service role: wholesale prices are read here and returned only for companies.
    const { data, error } = await getAdminClient()
      .from("products")
      .select("id, sku, name, slug, unit, min_qty, stock_status, price_retail, price_wholesale, price_on_request")
      .in("id", wanted)
      .eq("is_active", true);
    if (error) throw new Error(`Pricing failed: ${error.message}`);
    rows = data as Row[];
  }
  rows.forEach((r) => out.set(r.id, price(r, viewer)));
  return out;
}
