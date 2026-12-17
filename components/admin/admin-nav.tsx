"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, FolderTree, LayoutDashboard, Package, Tag, Users } from "lucide-react";

const items = [
  { href: "/admin", label: "Начало", icon: LayoutDashboard, exact: true },
  { href: "/admin/poruchki", label: "Поръчки", icon: ClipboardList },
  { href: "/admin/klienti", label: "Клиенти", icon: Users },
  { href: "/admin/kategorii", label: "Категории", icon: FolderTree },
  { href: "/admin/produkti", label: "Продукти", icon: Package },
  { href: "/admin/marki", label: "Марки", icon: Tag },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Админ меню">
      <ul className="flex gap-1 overflow-x-auto lg:flex-col">
        {items.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href);
          return (
            <li key={href} className="shrink-0">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex h-11 items-center gap-3 rounded-xs px-3 text-sm font-medium ${
                  active ? "bg-white/10 text-white" : "text-white/70 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon className={`size-4 ${active ? "text-accent" : ""}`} aria-hidden="true" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
