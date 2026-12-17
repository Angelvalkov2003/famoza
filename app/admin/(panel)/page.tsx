import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, FolderTree, Package, Tag } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { SetupNotice } from "@/components/admin/setup-notice";
import { getAdminBrands, getAdminCategories, getAdminProducts } from "@/lib/admin/data";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Начало" };

export default async function AdminHome() {
  if (!isSupabaseConfigured) {
    return (
      <>
        <AdminPageHeader eyebrow="Админ панел" title="Добре дошли" />
        <SetupNotice />
      </>
    );
  }

  const [categories, products, brands] = await Promise.all([getAdminCategories(), getAdminProducts(), getAdminBrands()]);
  const cards = [
    { href: "/admin/kategorii", label: "Категории", count: categories.length, icon: FolderTree, note: `${categories.filter((c) => !c.parent_id).length} главни` },
    { href: "/admin/produkti", label: "Продукти", count: products.length, icon: Package, note: `${products.filter((p) => !p.is_active).length} скрити` },
    { href: "/admin/marki", label: "Марки", count: brands.length, icon: Tag, note: "производители" },
  ];

  return (
    <>
      <AdminPageHeader eyebrow="Админ панел" title="Добре дошли" />
      <ul className="grid gap-4 sm:grid-cols-3">
        {cards.map(({ href, label, count, icon: Icon, note }) => (
          <li key={href}>
            <Link href={href} className="flex flex-col gap-3 border border-line bg-white p-5 hover:border-ink">
              <Icon className="size-6 text-accent-ink" aria-hidden="true" />
              <span className="text-3xl font-bold">{count}</span>
              <span className="flex items-center justify-between text-sm font-semibold">
                {label} <ArrowRight className="size-4" aria-hidden="true" />
              </span>
              <span className="text-xs text-ink-muted">{note}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-8 text-sm text-ink-muted">Поръчките и клиентите ще се появят тук в етапи 4 и 5.</p>
    </>
  );
}
