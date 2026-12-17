"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { dbErrorMessage, optStr, str } from "@/lib/admin/form";
import { SLUG_PATTERN, slugify } from "@/lib/slug";
import { getAdminClient } from "@/lib/supabase/server";

function back(params: Record<string, string>): never {
  redirect(`/admin/marki?${new URLSearchParams(params)}`);
}

export async function saveBrand(fd: FormData): Promise<void> {
  await requireAdmin();
  const id = optStr(fd, "id");
  const name = str(fd, "name");
  const slug = str(fd, "slug") || slugify(name);
  if (!name) back({ greshka: "Въведете име на марката." });
  if (!SLUG_PATTERN.test(slug)) back({ greshka: "Адресът (slug) може да съдържа само малки латински букви, цифри и тирета." });

  const db = getAdminClient();
  const { error } = id
    ? await db.from("brands").update({ name, slug }).eq("id", id)
    : await db.from("brands").insert({ name, slug });
  if (error) back({ greshka: dbErrorMessage(error) });
  revalidatePath("/", "layout");
  back({ ok: id ? `„${name}“ е запазена.` : `„${name}“ е добавена.` });
}

export async function deleteBrand(id: string): Promise<void> {
  await requireAdmin();
  const { error } = await getAdminClient().from("brands").delete().eq("id", id);
  if (error) back({ greshka: dbErrorMessage(error) });
  revalidatePath("/", "layout");
  back({ ok: "Марката е изтрита. Продуктите ѝ остават без марка." });
}
