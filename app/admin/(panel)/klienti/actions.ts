"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { getAdminClient } from "@/lib/supabase/server";

/** PLAN.md section 6: the admin can turn a suspicious company account into a private one (and back). */
export async function setAccountType(id: string, type: "individual" | "company"): Promise<void> {
  await requireAdmin();
  const { error } = await getAdminClient().from("profiles").update({ account_type: type }).eq("id", id);
  const params: Record<string, string> = error
    ? { greshka: error.code === "23514" ? "За фирмен акаунт трябват име на фирмата и валиден ЕИК." : error.message }
    : { ok: type === "company" ? "Акаунтът е фирмен: вижда цени на едро." : "Акаунтът е частно лице: не вижда цени на едро." };
  revalidatePath("/admin/klienti");
  redirect(`/admin/klienti?${new URLSearchParams(params)}#${id}`);
}
