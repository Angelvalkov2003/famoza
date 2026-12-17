import type { Metadata } from "next";
import Link from "next/link";
import { StatusPill } from "@/components/orders/order-lines";
import { AdminPageHeader } from "@/components/admin/page-header";
import { SetupNotice } from "@/components/admin/setup-notice";
import { countOrdersByStatus, getAdminOrders } from "@/lib/admin/data";
import { formatPrice } from "@/lib/format";
import {
  customerTypeLabel,
  deliveryLabel,
  formatDate,
  ORDER_STATUSES,
  statusLabel,
  statusTone,
  type OrderStatus,
} from "@/lib/order-status";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Поръчки" };

export default async function AdminOrdersPage({ searchParams }: PageProps<"/admin/poruchki">) {
  if (!isSupabaseConfigured) {
    return (
      <>
        <AdminPageHeader eyebrow="Продажби" title="Поръчки" />
        <SetupNotice />
      </>
    );
  }
  const sp = await searchParams;
  const status = ORDER_STATUSES.includes(sp.status as OrderStatus) ? (sp.status as OrderStatus) : undefined;
  const [orders, counts] = await Promise.all([getAdminOrders(status), countOrdersByStatus()]);
  const all = Object.values(counts).reduce((a, b) => a + b, 0);

  const tab = (href: string, label: string, n: number, active: boolean) => (
    <Link
      key={href}
      href={href}
      aria-current={active ? "page" : undefined}
      className={`flex h-10 items-center gap-2 border px-3 text-sm font-medium ${
        active ? "border-ink bg-white" : "border-line bg-surface text-ink-muted hover:text-ink"
      }`}
    >
      {label} <span className="text-xs">{n}</span>
    </Link>
  );

  return (
    <>
      <AdminPageHeader eyebrow="Продажби" title="Поръчки" />
      <nav aria-label="Филтър по статус" className="mb-5 flex flex-wrap gap-2">
        {tab("/admin/poruchki", "Всички", all, !status)}
        {ORDER_STATUSES.map((s) => tab(`/admin/poruchki?status=${s}`, statusLabel[s], counts[s], status === s))}
      </nav>

      <ul className="divide-y divide-line-soft border-y border-line-soft bg-white">
        {orders.map((o) => (
          <li key={o.id}>
            <Link href={`/admin/poruchki/${o.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 p-3 hover:bg-surface">
              <span className="w-28 font-mono text-sm font-semibold">{o.number}</span>
              <StatusPill className={statusTone[o.status]}>{statusLabel[o.status]}</StatusPill>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">
                  {o.contact_name}
                  {o.company_name ? ` · ${o.company_name}` : ""}
                </span>
                <span className="block text-xs text-ink-muted">
                  {customerTypeLabel[o.customer_type]} · {deliveryLabel[o.delivery_method]} · {o.items.length} арт.
                </span>
              </span>
              <span className="text-xs text-ink-muted">{formatDate(o.created_at)}</span>
              <span className="w-28 text-right font-semibold">
                {o.total_estimate === null ? "запитване" : formatPrice(o.total_estimate)}
              </span>
            </Link>
          </li>
        ))}
        {orders.length === 0 && <li className="p-8 text-center text-sm text-ink-muted">Няма поръчки.</li>}
      </ul>
    </>
  );
}
