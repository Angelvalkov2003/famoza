import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { AdminNav } from "@/components/admin/admin-nav";
import { Logo } from "@/components/logo";
import { requireAdmin } from "@/lib/admin/auth";
import { logout } from "../vhod/actions";

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="flex flex-1 flex-col lg:flex-row">
      <aside className="on-dark flex flex-col gap-4 bg-navy p-4 text-white lg:sticky lg:top-0 lg:h-screen lg:w-60 lg:shrink-0 lg:gap-8 lg:p-5">
        <div className="flex items-center justify-between">
          <Logo />
          <span className="text-[10px] font-semibold tracking-[0.2em] text-white/60 uppercase lg:hidden">Админ</span>
        </div>
        <AdminNav />
        <div className="mt-auto hidden space-y-1 lg:block">
          <Link href="/" className="flex h-10 items-center gap-2 px-3 text-sm text-white/70 hover:text-white">
            <ExternalLink className="size-4" aria-hidden="true" /> Към сайта
          </Link>
          <form action={logout}>
            <button type="submit" className="flex h-10 items-center gap-2 px-3 text-sm text-white/70 hover:text-white">
              <LogOut className="size-4" aria-hidden="true" /> Изход
            </button>
          </form>
        </div>
      </aside>
      <main id="main" className="min-w-0 flex-1 p-4 sm:p-6 lg:p-10">
        {children}
        <form action={logout} className="mt-10 lg:hidden">
          <button type="submit" className="btn-outline">
            <LogOut className="size-4" aria-hidden="true" /> Изход
          </button>
        </form>
      </main>
    </div>
  );
}
