import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ClipboardList, FolderTree, Package, Tag, Users } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { SetupNotice } from "@/components/admin/setup-notice";
import { countOrdersByStatus, getAdminBrands, getAdminCategories, getAdminCustomers, getAdminProducts } from "@/lib/admin/data";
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

  const [categories, products, brands, orders, customers] = await Promise.all([
    getAdminCategories(),
    getAdminProducts(),
    getAdminBrands(),
    countOrdersByStatus(),
    getAdminCustomers(),
  ]);
  const cards = [
    { href: "/admin/poruchki?status=new", label: "Нови поръчки", count: orders.new, icon: ClipboardList, note: `${orders.confirmed + orders.ready} в изпълнение` },
    { href: "/admin/klienti", label: "Клиенти", count: customers.length, icon: Users, note: `${customers.filter((c) => c.account_type === "company").length} фирми` },
    { href: "/admin/kategorii", label: "Категории", count: categories.length, icon: FolderTree, note: `${categories.filter((c) => !c.parent_id).length} главни` },
    { href: "/admin/produkti", label: "Продукти", count: products.length, icon: Package, note: `${products.filter((p) => !p.is_active).length} скрити` },
    { href: "/admin/marki", label: "Марки", count: brands.length, icon: Tag, note: "производители" },
  ];

  return (
    <>
      <AdminPageHeader eyebrow="Админ панел" title="Добре дошли" />
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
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
    </>
  );
}
