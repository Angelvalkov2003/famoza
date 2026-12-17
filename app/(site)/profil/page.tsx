import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Building2, LogOut, Package } from "lucide-react";
import { ProfileForm } from "@/components/account/profile-form";
import { OrderLines, StatusPill } from "@/components/orders/order-lines";
import { displayName, getProfile } from "@/lib/account/profile";
import { formatPrice } from "@/lib/format";
import { deliveryLabel, formatDate, statusLabel, statusText, statusTone } from "@/lib/order-status";
import { getMyOrders } from "@/lib/orders";
import { signOut } from "../account-actions";

export const metadata: Metadata = { title: "Моят профил", robots: { index: false } };

export default async function ProfilePage({ searchParams }: PageProps<"/profil">) {
  const [profile, sp] = await Promise.all([getProfile(), searchParams]);
  if (!profile) redirect("/vhod?next=/profil");
  const orders = await getMyOrders();

  return (
    <div className="container-page py-8 lg:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">{profile.account_type === "company" ? "Фирмен акаунт" : "Акаунт"}</p>
          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{displayName(profile)}</h1>
          <p className="mt-1 text-sm text-ink-muted">{profile.email}</p>
        </div>
        <form action={signOut}>
          <button type="submit" className="btn-outline">
            <LogOut className="size-4" aria-hidden="true" /> Изход
          </button>
        </form>
      </div>

      {sp.nov === "1" && (
        <p role="status" className="mt-6 border-l-4 border-ok bg-white p-3 text-sm font-medium text-ok">
          Добре дошли! Акаунтът е създаден.
          {profile.account_type === "company" ? " Вече виждате цените на едро в страницата на всеки продукт." : ""}
        </p>
      )}
      {sp.ok === "parola" && (
        <p role="status" className="mt-6 border-l-4 border-ok bg-white p-3 text-sm font-medium text-ok">
          Паролата е сменена.
        </p>
      )}

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <section aria-labelledby="orders-heading">
          <h2 id="orders-heading" className="flex items-center gap-2 text-lg font-semibold">
            <Package className="size-5 text-accent-ink" aria-hidden="true" /> Моите поръчки
          </h2>
          {orders.length === 0 ? (
            <div className="mt-4 border border-dashed border-line-strong p-8 text-center text-sm text-ink-muted">
              Още нямате поръчки.{" "}
              <Link href="/" className="font-semibold text-accent-ink underline underline-offset-4">
                Към каталога
              </Link>
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {orders.map((o) => (
                <li key={o.id}>
                  <details className="group border border-line bg-white">
                    <summary className="flex cursor-pointer flex-wrap items-center gap-x-4 gap-y-1 p-4 marker:content-none">
                      <span className="font-mono font-semibold">{o.number}</span>
                      <StatusPill className={statusTone[o.status]}>{statusLabel[o.status]}</StatusPill>
                      <span className="text-sm text-ink-muted">{formatDate(o.created_at)}</span>
                      <span className="ml-auto font-semibold">
                        {o.total_estimate === null ? "по запитване" : formatPrice(o.total_estimate)}
                      </span>
                    </summary>
                    <div className="space-y-3 border-t border-line p-4">
                      <p className="text-sm">{statusText[o.status]}</p>
                      <p className="text-sm text-ink-muted">
                        {deliveryLabel[o.delivery_method]}
                        {o.delivery_address ? `: ${o.delivery_address}` : ""}
                      </p>
                      <OrderLines order={o} />
                      {o.note && <p className="text-sm text-ink-muted">Бележка: {o.note}</p>}
                    </div>
                  </details>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="data-heading" className="border border-line bg-white p-5 sm:p-6 lg:self-start">
          <h2 id="data-heading" className="text-lg font-semibold">
            Моите данни
          </h2>
          {profile.account_type === "company" && (
            <p className="mt-2 flex gap-2 text-xs text-ink-muted">
              <Building2 className="size-4 shrink-0" aria-hidden="true" />
              За смяна на типа на акаунта се свържете с нас.
            </p>
          )}
          <div className="mt-5">
            <ProfileForm profile={profile} />
          </div>
          <p className="mt-6 text-sm">
            <Link href="/zabravena-parola" className="font-semibold text-accent-ink underline underline-offset-4">
              Смяна на паролата
            </Link>
          </p>
        </section>
      </div>
    </div>
  );
}
