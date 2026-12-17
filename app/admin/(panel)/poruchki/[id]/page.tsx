import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, Phone } from "lucide-react";
import { Flash } from "@/components/admin/flash";
import { AdminPageHeader } from "@/components/admin/page-header";
import { SetupNotice } from "@/components/admin/setup-notice";
import { OrderLines, StatusPill } from "@/components/orders/order-lines";
import { getAdminOrder } from "@/lib/admin/data";
import { customerTypeLabel, deliveryLabel, formatDate, ORDER_STATUSES, statusLabel, statusTone } from "@/lib/order-status";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import { updateOrder } from "../actions";

export const metadata: Metadata = { title: "Поръчка" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function AdminOrderPage({ params, searchParams }: PageProps<"/admin/poruchki/[id]">) {
  if (!isSupabaseConfigured) return <SetupNotice />;
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  if (!UUID.test(id)) notFound();
  const o = await getAdminOrder(id);
  if (!o) notFound();

  return (
    <>
      <AdminPageHeader
        eyebrow={`Поръчка · ${formatDate(o.created_at)}`}
        title={o.number}
        actions={
          <Link href="/admin/poruchki" className="btn-outline">
            <ArrowLeft className="size-4" aria-hidden="true" /> Всички поръчки
          </Link>
        }
      />
      <Flash ok={sp.ok} error={sp.greshka} />

      <div className="grid max-w-6xl gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-6">
          <section className="border border-line bg-white p-5">
            <h2 className="mb-3 font-semibold">Продукти</h2>
            <OrderLines order={o} showKind />
          </section>
          {o.note && (
            <section className="border border-line bg-white p-5">
              <h2 className="mb-2 font-semibold">Бележка от клиента</h2>
              <p className="whitespace-pre-line text-sm">{o.note}</p>
            </section>
          )}
        </div>

        <div className="space-y-6">
          <section className="space-y-2 border border-line bg-white p-5 text-sm">
            <h2 className="mb-1 font-semibold">Клиент</h2>
            <p className="font-medium">{o.contact_name}</p>
            <p className="text-ink-muted">{customerTypeLabel[o.customer_type]}</p>
            {o.company_name && (
              <p>
                {o.company_name}
                {o.eik ? `, ЕИК ${o.eik}` : ""}
              </p>
            )}
            <p className="flex items-center gap-2">
              <Phone className="size-4 text-accent-ink" aria-hidden="true" />
              <a href={`tel:${o.contact_phone.replace(/[^\d+]/g, "")}`} className="font-semibold hover:underline">
                {o.contact_phone}
              </a>
            </p>
            <p className="flex items-center gap-2">
              <Mail className="size-4 text-accent-ink" aria-hidden="true" />
              <a href={`mailto:${o.contact_email}`} className="break-all hover:underline">
                {o.contact_email}
              </a>
            </p>
            <p className="border-t border-line-soft pt-2">
              <span className="font-semibold">{deliveryLabel[o.delivery_method]}</span>
              {o.delivery_address ? `: ${o.delivery_address}` : ""}
            </p>
            {o.user_id && (
              <p>
                <Link href={`/admin/klienti#${o.user_id}`} className="font-semibold text-accent-ink underline">
                  Профил на клиента
                </Link>
              </p>
            )}
          </section>

          <form action={updateOrder} className="space-y-4 border border-line bg-white p-5">
            <input type="hidden" name="id" value={o.id} />
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Статус</h2>
              <StatusPill className={statusTone[o.status]}>{statusLabel[o.status]}</StatusPill>
            </div>
            <div>
              <label htmlFor="status" className="sr-only">
                Нов статус
              </label>
              <select id="status" name="status" defaultValue={o.status} className="field">
                {ORDER_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {statusLabel[s]}
                  </option>
                ))}
              </select>
            </div>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
              <input type="checkbox" name="notify" defaultChecked className="size-5 accent-[#a84f0c]" />
              Уведоми клиента по имейл при смяна на статуса
            </label>
            <div>
              <label htmlFor="admin_note" className="mb-1.5 block text-sm font-medium">
                Вътрешна бележка <span className="text-ink-muted">(клиентът не я вижда)</span>
              </label>
              <textarea
                id="admin_note"
                name="admin_note"
                rows={4}
                defaultValue={o.admin_note ?? ""}
                className="field h-auto py-2"
              />
            </div>
            <button type="submit" className="btn-primary w-full">
              Запази
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
