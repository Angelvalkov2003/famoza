"use server";

// Checkout (PLAN.md section 9): the browser sends product ids and quantities only.
// Names, prices and the price kind are always read again on the server.

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { getProfile, getViewer } from "@/lib/account/profile";
import { isValidEik } from "@/lib/eik";
import { sendNewOrderEmails } from "@/lib/order-emails";
import { normalizeOrder, ORDER_SELECT, type DeliveryMethod } from "@/lib/order-status";
import { priceProducts } from "@/lib/pricing";
import { getAdminClient, isSupabaseConfigured } from "@/lib/supabase/server";
import type { Unit } from "@/lib/types";

export type CartQuoteLine = {
  productId: string;
  name: string;
  slug: string;
  unit: Unit;
  minQty: number;
  unitPrice: number | null;
  priceKind: "retail" | "wholesale" | null;
  soldOut: boolean;
};

export type CartQuote = {
  viewer: "guest" | "individual" | "company";
  lines: Record<string, CartQuoteLine>;
  /** Prefill for the contact form when signed in. */
  contact: { name: string; phone: string; email: string; address: string; company: string; eik: string } | null;
};

/** Current prices for the cart, for this visitor. Missing ids = product no longer sold. */
export async function quoteCart(productIds: string[]): Promise<CartQuote> {
  const ids = Array.isArray(productIds) ? productIds.filter((x): x is string => typeof x === "string") : [];
  const [viewer, profile] = await Promise.all([getViewer(), getProfile()]);
  const priced = await priceProducts(ids, viewer);
  const lines: Record<string, CartQuoteLine> = {};
  priced.forEach((p) => {
    lines[p.id] = {
      productId: p.id,
      name: p.name,
      slug: p.slug,
      unit: p.unit,
      minQty: p.min_qty,
      unitPrice: p.unitPrice,
      priceKind: p.priceKind,
      soldOut: p.stock_status === "out_of_stock",
    };
  });
  return {
    viewer,
    lines,
    contact: profile
      ? {
          name: [profile.first_name, profile.last_name].filter(Boolean).join(" "),
          phone: profile.phone,
          email: profile.email,
          address: profile.address ?? profile.company_address ?? "",
          company: profile.company_name ?? "",
          eik: profile.eik ?? "",
        }
      : null,
  };
}

export type OrderInput = {
  lines: { productId: string; qty: number }[];
  name: string;
  phone: string;
  email: string;
  company?: string;
  eik?: string;
  delivery: DeliveryMethod;
  address?: string;
  note?: string;
  /** Honeypot: hidden field that people never fill in. */
  website?: string;
};

export type OrderResult = { ok: true; number: string } | { ok: false; error: string };

// Simple brake against scripted spam: 5 orders per 10 minutes per IP (per server instance).
const recent = new Map<string, number[]>();
function tooMany(ip: string): boolean {
  const now = Date.now();
  const list = (recent.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  list.push(now);
  recent.set(ip, list);
  if (recent.size > 5000) recent.clear();
  return list.length > 5;
}

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^[+\d][\d\s()/-]{5,19}$/;

export async function placeOrder(input: OrderInput): Promise<OrderResult> {
  if (!isSupabaseConfigured) {
    return { ok: false, error: "Демо режим: поръчките ще се изпращат след свързване на базата (Supabase)." };
  }
  if (text(input?.website, 100)) return { ok: true, number: "—" }; // bot: pretend success, save nothing

  const name = text(input.name, 120);
  const phone = text(input.phone, 30);
  const email = text(input.email, 200).toLowerCase();
  const delivery: DeliveryMethod = input.delivery === "delivery" ? "delivery" : "pickup";
  const address = text(input.address, 300);
  const note = text(input.note, 2000);
  let company = text(input.company, 200);
  let eik = text(input.eik, 20).replace(/\s/g, "");

  if (!name) return { ok: false, error: "Попълнете име и фамилия." };
  if (!PHONE.test(phone)) return { ok: false, error: "Въведете валиден телефон." };
  if (!EMAIL.test(email)) return { ok: false, error: "Въведете валиден имейл." };
  if (delivery === "delivery" && !address) return { ok: false, error: "Попълнете адрес за доставка." };
  if (company && eik && !isValidEik(eik)) return { ok: false, error: "ЕИК не е валиден. Проверете цифрите." };
  if (!company) eik = "";

  const qtyById = new Map<string, number>();
  for (const l of Array.isArray(input.lines) ? input.lines.slice(0, 200) : []) {
    const qty = Math.floor(Number(l?.qty));
    if (typeof l?.productId === "string" && qty > 0 && qty <= 100_000) {
      qtyById.set(l.productId, (qtyById.get(l.productId) ?? 0) + qty);
    }
  }
  if (qtyById.size === 0) return { ok: false, error: "Количката е празна." };

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (tooMany(ip)) return { ok: false, error: "Твърде много поръчки за кратко време. Обадете ни се по телефона." };

  const [viewer, profile] = await Promise.all([getViewer(), getProfile()]);
  const priced = await priceProducts([...qtyById.keys()], viewer);
  const missing = [...qtyById.keys()].filter((id) => !priced.has(id));
  if (missing.length) {
    return { ok: false, error: "Някои продукти вече не се предлагат. Обновете страницата и проверете количката." };
  }
  const soldOut = [...priced.values()].filter((p) => p.stock_status === "out_of_stock");
  if (soldOut.length) return { ok: false, error: `Изчерпан продукт: ${soldOut.map((p) => p.name).join(", ")}. Премахнете го от количката.` };

  if (profile?.account_type === "company") {
    company ||= profile.company_name ?? "";
    eik ||= profile.eik ?? "";
  }

  const items = [...qtyById.entries()].map(([id, requested], i) => {
    const p = priced.get(id)!;
    const qty = Math.max(requested, p.min_qty);
    return {
      product_id: p.id,
      sku_snapshot: p.sku,
      name_snapshot: p.name,
      unit: p.unit,
      qty,
      unit_price: p.unitPrice,
      price_kind: p.priceKind,
      line_total: p.unitPrice === null ? null : Math.round(p.unitPrice * qty * 100) / 100,
      sort_order: i,
    };
  });
  const pricedItems = items.filter((i) => i.line_total !== null);
  const total = pricedItems.length ? Math.round(pricedItems.reduce((s, i) => s + i.line_total!, 0) * 100) / 100 : null;

  const db = getAdminClient();
  const { data: order, error } = await db
    .from("orders")
    .insert({
      user_id: profile?.id ?? null,
      customer_type: profile ? profile.account_type : "guest",
      contact_name: name,
      contact_phone: phone,
      contact_email: email,
      company_name: company || null,
      eik: eik || null,
      delivery_method: delivery,
      delivery_address: delivery === "delivery" ? address : null,
      note: note || null,
      total_estimate: total,
      has_on_request: items.some((i) => i.unit_price === null),
    })
    .select("id")
    .single();
  if (error || !order) {
    console.error("Order insert failed:", error?.message);
    return { ok: false, error: "Поръчката не беше записана. Опитайте отново или ни се обадете." };
  }

  const { error: itemsError } = await db.from("order_items").insert(items.map((i) => ({ ...i, order_id: order.id })));
  if (itemsError) {
    console.error("Order items insert failed:", itemsError.message);
    await db.from("orders").delete().eq("id", order.id);
    return { ok: false, error: "Поръчката не беше записана. Опитайте отново или ни се обадете." };
  }

  const { data: full } = await db.from("orders").select(ORDER_SELECT).eq("id", order.id).single();
  const saved = normalizeOrder(full!);
  await sendNewOrderEmails(saved);

  revalidatePath("/profil");
  revalidatePath("/admin", "layout");
  return { ok: true, number: saved.number };
}
