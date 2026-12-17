"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { bool, dbErrorMessage, optStr, str, type FormState } from "@/lib/admin/form";
import { isOwnCloudinaryUrl } from "@/lib/cloudinary";
import { SLUG_PATTERN, slugify } from "@/lib/slug";
import { getAdminClient } from "@/lib/supabase/server";

const LIST = "/admin/kategorii";

function refresh() {
  revalidatePath("/", "layout"); // header nav + catalog
}

function back(params: Record<string, string>): never {
  redirect(`${LIST}?${new URLSearchParams(params)}`);
}

export async function saveCategory(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const id = optStr(fd, "id");
  const name = str(fd, "name");
  const slug = str(fd, "slug") || slugify(name);
  const parentId = optStr(fd, "parent_id");
  const imageUrl = optStr(fd, "image_url");

  if (!name) return { error: "Въведете име." };
  if (!SLUG_PATTERN.test(slug)) return { error: "Адресът (slug) може да съдържа само малки латински букви, цифри и тирета." };
  if (id && parentId === id) return { error: "Категорията не може да е родител на себе си." };
  if (imageUrl && !isOwnCloudinaryUrl(imageUrl)) return { error: "Снимката трябва да е качена през бутона." };

  const db = getAdminClient();
  const row = {
    name,
    slug,
    parent_id: parentId,
    description: optStr(fd, "description"),
    image_url: imageUrl,
    is_active: bool(fd, "is_active"),
  };

  if (id) {
    const { error } = await db.from("categories").update(row).eq("id", id);
    if (error) return { error: dbErrorMessage(error) };
  } else {
    // New categories go to the end of their siblings.
    const siblings = db.from("categories").select("sort_order").order("sort_order", { ascending: false }).limit(1);
    const { data: last } = await (parentId ? siblings.eq("parent_id", parentId) : siblings.is("parent_id", null));
    const { error } = await db.from("categories").insert({ ...row, sort_order: (last?.[0]?.sort_order ?? -1) + 1 });
    if (error) return { error: dbErrorMessage(error) };
  }

  refresh();
  back({ ok: id ? `„${name}“ е запазена.` : `„${name}“ е добавена.` });
}

/** Swaps the category with its previous/next sibling, then renumbers the siblings 0..n. */
export async function moveCategory(id: string, direction: "up" | "down"): Promise<void> {
  await requireAdmin();
  const db = getAdminClient();
  const { data: self } = await db.from("categories").select("id, parent_id").eq("id", id).single();
  if (!self) back({ greshka: "Категорията не е намерена." });

  const q = db.from("categories").select("id, sort_order, name").order("sort_order").order("name");
  const { data: siblings, error } = await (self.parent_id ? q.eq("parent_id", self.parent_id) : q.is("parent_id", null));
  if (error || !siblings) back({ greshka: "Подредбата не успя." });

  const order = siblings.map((s) => s.id);
  const i = order.indexOf(id);
  const j = direction === "up" ? i - 1 : i + 1;
  if (j < 0 || j >= order.length) back({});
  [order[i], order[j]] = [order[j], order[i]];

  const results = await Promise.all(order.map((sid, idx) => db.from("categories").update({ sort_order: idx }).eq("id", sid)));
  const failed = results.find((r) => r.error);
  if (failed?.error) back({ greshka: dbErrorMessage(failed.error) });
  refresh();
  back({});
}

export async function toggleCategory(id: string, active: boolean): Promise<void> {
  await requireAdmin();
  const { error } = await getAdminClient().from("categories").update({ is_active: active }).eq("id", id);
  if (error) back({ greshka: dbErrorMessage(error) });
  refresh();
  back({ ok: active ? "Категорията е видима." : "Категорията е скрита заедно с подкатегориите си." });
}

export async function deleteCategory(id: string): Promise<void> {
  await requireAdmin();
  const db = getAdminClient();
  const [{ count: children }, { count: products }] = await Promise.all([
    db.from("categories").select("id", { count: "exact", head: true }).eq("parent_id", id),
    db.from("products").select("id", { count: "exact", head: true }).eq("category_id", id),
  ]);
  if (children || products) {
    back({
      greshka: `Категорията не може да се изтрие: има ${children ?? 0} подкатегории и ${products ?? 0} продукта. Преместете ги или я скрийте.`,
    });
  }
  const { data } = await db.from("categories").select("name").eq("id", id).single();
  const { error } = await db.from("categories").delete().eq("id", id);
  if (error) back({ greshka: dbErrorMessage(error) });
  refresh();
  back({ ok: `„${data?.name ?? "Категорията"}“ е изтрита.` });
}

