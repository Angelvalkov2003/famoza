import "server-only";

// Admin reads: service role, so inactive rows and wholesale prices are included.

import { PUBLIC_PRODUCT_COLUMNS } from "@/lib/catalog";
import { getAdminClient } from "@/lib/supabase/server";
import type { Brand, Category, Product } from "@/lib/types";
import { normalizeOrder, ORDER_SELECT, type Order, type OrderStatus } from "@/lib/order-status";

export type AdminCategory = Category & { product_count: number };

function fail(what: string, error: { message: string }): never {
  throw new Error(`Supabase: could not load ${what}: ${error.message}`);
}

export async function getAdminCategories(): Promise<AdminCategory[]> {
  const db = getAdminClient();
  const [cats, prods] = await Promise.all([
    db.from("categories").select("id, parent_id, name, slug, description, image_url, is_active, sort_order"),
    db.from("products").select("category_id"),
  ]);
  if (cats.error) fail("categories", cats.error);
  if (prods.error) fail("product counts", prods.error);
  const counts = new Map<string, number>();
  for (const p of prods.data) counts.set(p.category_id, (counts.get(p.category_id) ?? 0) + 1);
  return cats.data.map((c) => ({ ...c, product_count: counts.get(c.id) ?? 0 }));
}

export async function getAdminBrands(): Promise<(Brand & { product_count: number })[]> {
  const db = getAdminClient();
  const [brands, prods] = await Promise.all([
    db.from("brands").select("id, name, slug, logo_url").order("name"),
    db.from("products").select("brand_id"),
  ]);
  if (brands.error) fail("brands", brands.error);
  if (prods.error) fail("product counts", prods.error);
  const counts = new Map<string, number>();
  for (const p of prods.data) if (p.brand_id) counts.set(p.brand_id, (counts.get(p.brand_id) ?? 0) + 1);
  return brands.data.map((b) => ({ ...b, product_count: counts.get(b.id) ?? 0 }));
}

export type AdminProductRow = Pick<
  Product,
  "id" | "sku" | "name" | "slug" | "category_id" | "brand_id" | "unit" | "price_retail" | "price_on_request" | "stock_status" | "is_active"
> & { image_url: string | null };

export async function getAdminProducts(): Promise<AdminProductRow[]> {
  const { data, error } = await getAdminClient()
    .from("products")
    .select(
      "id, sku, name, slug, category_id, brand_id, unit, price_retail, price_on_request, stock_status, is_active, sort_order, images:product_images(url, sort_order)",
    )
    .order("sort_order")
    .order("name");
  if (error) fail("products", error);
  return data.map(({ images, ...p }) => ({
    ...p,
    price_retail: p.price_retail === null ? null : Number(p.price_retail),
    image_url: [...(images ?? [])].sort((a, b) => a.sort_order - b.sort_order)[0]?.url ?? null,
  }));
}

export type AdminProduct = Product & {
  images: (Product["images"][number] & { cloudinary_public_id: string | null })[];
  files: (Product["files"][number] & { cloudinary_public_id: string | null })[];
};

export async function getAdminProduct(id: string): Promise<AdminProduct | null> {
  const { data, error } = await getAdminClient()
    .from("products")
    .select(
      `${PUBLIC_PRODUCT_COLUMNS}, price_wholesale, images:product_images(id, url, alt, sort_order, cloudinary_public_id), files:product_files(id, title, url, sort_order, cloudinary_public_id)`,
    )
    .eq("id", id)
    .maybeSingle();
  if (error) fail("product", error);
  if (!data) return null;
  const p = data as unknown as AdminProduct;
  const num = (v: unknown) => (v === null || v === undefined ? null : Number(v));
  return {
    ...p,
    price_retail: num(p.price_retail),
    price_wholesale: num(p.price_wholesale),
    images: [...p.images].sort((a, b) => a.sort_order - b.sort_order),
    files: [...p.files].sort((a, b) => a.sort_order - b.sort_order),
  };
}

// ───────────── orders and customers ─────────────

export async function getAdminOrders(status?: OrderStatus): Promise<Order[]> {
  let q = getAdminClient().from("orders").select(ORDER_SELECT).order("created_at", { ascending: false }).limit(300);
  if (status) q = q.eq("status", status);
  const { data, error } = await q;
  if (error) fail("orders", error);
  return data.map(normalizeOrder);
}

export async function getAdminOrder(id: string): Promise<Order | null> {
  const { data, error } = await getAdminClient().from("orders").select(ORDER_SELECT).eq("id", id).maybeSingle();
  if (error) fail("order", error);
  return data ? normalizeOrder(data) : null;
}

export async function countOrdersByStatus(): Promise<Record<OrderStatus, number>> {
  const { data, error } = await getAdminClient().from("orders").select("status");
  if (error) fail("order counts", error);
  const counts = { new: 0, confirmed: 0, ready: 0, completed: 0, cancelled: 0 } as Record<OrderStatus, number>;
  for (const o of data) counts[o.status as OrderStatus] += 1;
  return counts;
}

export type AdminCustomer = {
  id: string;
  email: string;
  account_type: "individual" | "company";
  first_name: string;
  last_name: string;
  phone: string;
  address: string | null;
  company_name: string | null;
  eik: string | null;
  vat_number: string | null;
  mol: string | null;
  company_address: string | null;
  created_at: string;
  last_sign_in_at: string | null;
  order_count: number;
};

export async function getAdminCustomers(): Promise<AdminCustomer[]> {
  const db = getAdminClient();
  const [profiles, orders, users] = await Promise.all([
    db.from("profiles").select("*").order("created_at", { ascending: false }),
    db.from("orders").select("user_id").not("user_id", "is", null),
    db.auth.admin.listUsers({ perPage: 1000 }),
  ]);
  if (profiles.error) fail("customers", profiles.error);
  if (orders.error) fail("customer orders", orders.error);
  if (users.error) fail("customer e-mails", users.error);
  const emails = new Map(users.data.users.map((u) => [u.id, { email: u.email ?? "", last: u.last_sign_in_at ?? null }]));
  const counts = new Map<string, number>();
  for (const o of orders.data) counts.set(o.user_id, (counts.get(o.user_id) ?? 0) + 1);
  return profiles.data.map((p) => ({
    ...p,
    email: emails.get(p.id)?.email ?? "",
    last_sign_in_at: emails.get(p.id)?.last ?? null,
    order_count: counts.get(p.id) ?? 0,
  }));
}
