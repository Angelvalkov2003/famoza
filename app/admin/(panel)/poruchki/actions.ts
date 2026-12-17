"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { bool, str } from "@/lib/admin/form";
import { getAdminOrder } from "@/lib/admin/data";
import { sendStatusEmail } from "@/lib/order-emails";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/order-status";
import { getAdminClient } from "@/lib/supabase/server";

export async function updateOrder(fd: FormData): Promise<void> {
  await requireAdmin();
  const id = str(fd, "id");
  const status = str(fd, "status") as OrderStatus;
  const back = (p: Record<string, string>): never => redirect(`/admin/poruchki/${id}?${new URLSearchParams(p)}`);
  if (!ORDER_STATUSES.includes(status)) back({ greshka: "Невалиден статус." });

  const before = await getAdminOrder(id);
  if (!before) back({ greshka: "Поръчката не е намерена." });

  const { error } = await getAdminClient()
    .from("orders")
    .update({ status, admin_note: str(fd, "admin_note").slice(0, 4000) || null })
    .eq("id", id);
  if (error) back({ greshka: `Грешка в базата: ${error.message}` });
  revalidatePath("/admin", "layout");
  revalidatePath("/profil");

  let ok = "Поръчката е запазена.";
  if (bool(fd, "notify") && before!.status !== status) {
    const sent = await sendStatusEmail({ ...before!, status });
    ok += sent ? " Клиентът е уведомен по имейл." : " Имейлът до клиента НЕ е изпратен (вижте настройките на Resend).";
  }
  back({ ok });
}
