"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { bool, dbErrorMessage, optPrice, optStr, str, type FormState } from "@/lib/admin/form";
import { destroyAsset, isOwnCloudinaryUrl } from "@/lib/cloudinary";
import { SLUG_PATTERN, slugify } from "@/lib/slug";
import { getAdminClient } from "@/lib/supabase/server";
import type { StockStatus, Unit } from "@/lib/types";

const UNITS: Unit[] = ["pc", "m2", "m", "roll", "sheet", "pack", "kg"];
const STOCK: StockStatus[] = ["in_stock", "on_order", "out_of_stock"];

function refresh(productId?: string) {
  revalidatePath("/", "layout");
  if (productId) revalidatePath(`/admin/produkti/${productId}`);
}

function backToList(params: Record<string, string>): never {
  redirect(`/admin/produkti?${new URLSearchParams(params)}`);
}

export async function saveProduct(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const id = optStr(fd, "id");
  const name = str(fd, "name");
  const sku = str(fd, "sku");
  const slug = str(fd, "slug") || slugify(name);
  const unit = str(fd, "unit") as Unit;
  const stock = str(fd, "stock_status") as StockStatus;
  const onRequest = bool(fd, "price_on_request");
  const retail = optPrice(fd, "price_retail");
  const wholesale = optPrice(fd, "price_wholesale");
  const minQty = Number.parseInt(str(fd, "min_qty") || "1", 10);

  if (!name) return { error: "Въведете име на продукта." };
  if (!sku) return { error: "Въведете артикулен номер." };
  if (!SLUG_PATTERN.test(slug)) return { error: "Адресът (slug) може да съдържа само малки латински букви, цифри и тирета." };
  if (!str(fd, "category_id")) return { error: "Изберете категория." };
  if (!UNITS.includes(unit)) return { error: "Изберете мерна единица." };
  if (!STOCK.includes(stock)) return { error: "Изберете наличност." };
  if (Number.isNaN(retail) || Number.isNaN(wholesale)) return { error: "Цената трябва да е число, например 12,50." };
  if (!onRequest && retail === null) return { error: "Въведете цена на дребно или отметнете „Цена при запитване“." };
  if (!Number.isInteger(minQty) || minQty < 1) return { error: "Минималното количество трябва да е цяло число, поне 1." };

  const row = {
    name,
    sku,
    slug,
    description: optStr(fd, "description"),
    category_id: str(fd, "category_id"),
    brand_id: optStr(fd, "brand_id"),
    unit,
    unit_note: optStr(fd, "unit_note"),
    dimensions: optStr(fd, "dimensions"),
    thickness: optStr(fd, "thickness"),
    color_ral: optStr(fd, "color_ral"),
    weight: optStr(fd, "weight"),
    price_retail: onRequest ? null : retail,
    price_wholesale: onRequest ? null : wholesale,
    price_on_request: onRequest,
    min_qty: minQty,
    stock_status: stock,
    lead_time_text: optStr(fd, "lead_time_text"),
    is_active: bool(fd, "is_active"),
  };

  const db = getAdminClient();
  if (id) {
    const { error } = await db.from("products").update(row).eq("id", id);
    if (error) return { error: dbErrorMessage(error) };
    refresh(id);
    return { error: null, ok: "Промените са запазени." };
  }

  const { data, error } = await db.from("products").insert(row).select("id").single();
  if (error) return { error: dbErrorMessage(error) };
  refresh();
  redirect(`/admin/produkti/${data.id}?ok=${encodeURIComponent("Продуктът е създаден. Добавете снимки.")}`);
}

export async function toggleProduct(id: string, active: boolean): Promise<void> {
  await requireAdmin();
  const { error } = await getAdminClient().from("products").update({ is_active: active }).eq("id", id);
  if (error) backToList({ greshka: dbErrorMessage(error) });
  refresh(id);
  backToList({ ok: active ? "Продуктът е видим." : "Продуктът е скрит." });
}

export async function deleteProduct(id: string): Promise<void> {
  await requireAdmin();
  const db = getAdminClient();
  const [{ data: images }, { data: files }] = await Promise.all([
    db.from("product_images").select("cloudinary_public_id").eq("product_id", id),
    db.from("product_files").select("cloudinary_public_id").eq("product_id", id),
  ]);
  const { error } = await db.from("products").delete().eq("id", id);
  if (error) backToList({ greshka: dbErrorMessage(error) });
  await Promise.all([
    ...(images ?? []).map((i) => destroyAsset(i.cloudinary_public_id, "image")),
    ...(files ?? []).map((f) => destroyAsset(f.cloudinary_public_id, "raw")),
  ]);
  refresh();
  backToList({ ok: "Продуктът е изтрит." });
}

// ─── media (called from the client media manager; each returns an error message or null) ───

type Asset = { url: string; publicId: string; originalName: string };

function validAssets(assets: Asset[]): boolean {
  return assets.every((a) => isOwnCloudinaryUrl(a.url) && typeof a.publicId === "string" && a.publicId.length < 300);
}

async function nextSort(table: "product_images" | "product_files", productId: string): Promise<number> {
  const { data } = await getAdminClient()
    .from(table)
    .select("sort_order")
    .eq("product_id", productId)
    .order("sort_order", { ascending: false })
    .limit(1);
  return (data?.[0]?.sort_order ?? -1) + 1;
}

export async function addProductImages(productId: string, assets: Asset[], alt: string): Promise<string | null> {
  await requireAdmin();
  if (!validAssets(assets)) return "Невалиден файл.";
  const start = await nextSort("product_images", productId);
  const { error } = await getAdminClient()
    .from("product_images")
    .insert(assets.map((a, i) => ({ product_id: productId, url: a.url, cloudinary_public_id: a.publicId, alt, sort_order: start + i })));
  if (error) return dbErrorMessage(error);
  refresh(productId);
  return null;
}

export async function addProductFile(productId: string, asset: Asset, title: string): Promise<string | null> {
  await requireAdmin();
  if (!validAssets([asset])) return "Невалиден файл.";
  const { error } = await getAdminClient().from("product_files").insert({
    product_id: productId,
    url: asset.url,
    cloudinary_public_id: asset.publicId,
    title: title.trim().slice(0, 200) || "Документ (PDF)",
    sort_order: await nextSort("product_files", productId),
  });
  if (error) return dbErrorMessage(error);
  refresh(productId);
  return null;
}

export async function renameProductFile(productId: string, fileId: string, title: string): Promise<string | null> {
  await requireAdmin();
  const clean = title.trim().slice(0, 200);
  if (!clean) return "Въведете заглавие.";
  const { error } = await getAdminClient().from("product_files").update({ title: clean }).eq("id", fileId).eq("product_id", productId);
  if (error) return dbErrorMessage(error);
  refresh(productId);
  return null;
}

export async function deleteProductMedia(
  productId: string,
  table: "product_images" | "product_files",
  mediaId: string,
): Promise<string | null> {
  await requireAdmin();
  const db = getAdminClient();
  const { data } = await db.from(table).select("cloudinary_public_id").eq("id", mediaId).eq("product_id", productId).maybeSingle();
  const { error } = await db.from(table).delete().eq("id", mediaId).eq("product_id", productId);
  if (error) return dbErrorMessage(error);
  await destroyAsset(data?.cloudinary_public_id, table === "product_images" ? "image" : "raw");
  refresh(productId);
  return null;
}

/** Saves a new order: ids in the order they should appear. The first image is the main one. */
export async function reorderProductMedia(
  productId: string,
  table: "product_images" | "product_files",
  orderedIds: string[],
): Promise<string | null> {
  await requireAdmin();
  const db = getAdminClient();
  const results = await Promise.all(
    orderedIds.map((mid, i) => db.from(table).update({ sort_order: i }).eq("id", mid).eq("product_id", productId)),
  );
  const failed = results.find((r) => r.error);
  if (failed?.error) return dbErrorMessage(failed.error);
  refresh(productId);
  return null;
}
