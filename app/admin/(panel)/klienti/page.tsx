import type { Metadata } from "next";
import Link from "next/link";
import { Building2, User } from "lucide-react";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { Flash } from "@/components/admin/flash";
import { AdminPageHeader } from "@/components/admin/page-header";
import { SetupNotice } from "@/components/admin/setup-notice";
import { getAdminCustomers } from "@/lib/admin/data";
import { formatDate } from "@/lib/order-status";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import { setAccountType } from "./actions";

export const metadata: Metadata = { title: "Клиенти" };

export default async function AdminCustomersPage({ searchParams }: PageProps<"/admin/klienti">) {
  if (!isSupabaseConfigured) {
    return (
      <>
        <AdminPageHeader eyebrow="Продажби" title="Клиенти" />
        <SetupNotice />
      </>
    );
  }
  const sp = await searchParams;
  const tip = sp.tip === "firmi" ? "company" : sp.tip === "litsa" ? "individual" : null;
  const all = await getAdminCustomers();
  const shown = tip ? all.filter((c) => c.account_type === tip) : all;
  const companies = all.filter((c) => c.account_type === "company").length;

  const tab = (href: string, label: string, n: number, active: boolean) => (
    <Link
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
      <AdminPageHeader eyebrow="Продажби" title="Клиенти" />
      <Flash ok={sp.ok} error={sp.greshka} />
      <nav aria-label="Филтър по тип" className="mb-5 flex flex-wrap gap-2">
        {tab("/admin/klienti", "Всички", all.length, !tip)}
        {tab("/admin/klienti?tip=firmi", "Фирми", companies, tip === "company")}
        {tab("/admin/klienti?tip=litsa", "Частни лица", all.length - companies, tip === "individual")}
      </nav>

      <ul className="space-y-3">
        {shown.map((c) => {
          const isCompany = c.account_type === "company";
          return (
            <li key={c.id} id={c.id} className="scroll-mt-6 border border-line bg-white p-4 target:border-accent">
              <div className="flex flex-wrap items-start gap-3">
                {isCompany ? (
                  <Building2 className="mt-0.5 size-5 shrink-0 text-accent-ink" aria-hidden="true" />
                ) : (
                  <User className="mt-0.5 size-5 shrink-0 text-ink-muted" aria-hidden="true" />
                )}
                <div className="min-w-0 flex-1 text-sm">
                  <p className="font-semibold">
                    {isCompany && c.company_name ? c.company_name : `${c.first_name} ${c.last_name}`}
                  </p>
                  {isCompany && (
                    <p className="text-ink-muted">
                      ЕИК {c.eik}
                      {c.vat_number ? ` · ДДС № ${c.vat_number}` : ""} · МОЛ {c.mol} · {c.company_address}
                      <br />
                      Лице за контакт: {c.first_name} {c.last_name}
                    </p>
                  )}
                  <p className="mt-1">
                    <a href={`mailto:${c.email}`} className="hover:underline">
                      {c.email}
                    </a>{" "}
                    ·{" "}
                    <a href={`tel:${c.phone.replace(/[^\d+]/g, "")}`} className="hover:underline">
                      {c.phone}
                    </a>
                    {c.address ? ` · ${c.address}` : ""}
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">
                    Регистрация {formatDate(c.created_at)} · поръчки: {c.order_count}
                  </p>
                </div>
                <form action={setAccountType.bind(null, c.id, isCompany ? "individual" : "company")}>
                  <ConfirmSubmit
                    message={
                      isCompany
                        ? `Да направя ли „${c.company_name}“ частно лице? Няма да вижда цени на едро.`
                        : `Да направя ли акаунта фирмен? Ще вижда цени на едро.`
                    }
                    label={isCompany ? "Направи частно лице" : "Направи фирма"}
                    className="btn-outline h-9 px-3 text-xs"
                  >
                    {isCompany ? "Направи частно лице" : "Направи фирма"}
                  </ConfirmSubmit>
                </form>
              </div>
            </li>
          );
        })}
        {shown.length === 0 && (
          <li className="border border-dashed border-line-strong p-8 text-center text-sm text-ink-muted">Няма клиенти.</li>
        )}
      </ul>
    </>
  );
}
