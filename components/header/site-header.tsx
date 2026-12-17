import Link from "next/link";
import { Search, User } from "lucide-react";
import { displayName, getProfile } from "@/lib/account/profile";
import { getCategoryTree } from "@/lib/catalog";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import { Logo } from "@/components/logo";
import { CartButton } from "./cart-button";
import { CategoryNav } from "./category-nav";
import { MobileCategoryDrawer } from "./mobile-category-drawer";

function SearchForm({ id, className = "" }: { id: string; className?: string }) {
  return (
    <form action="/" method="get" role="search" className={`relative ${className}`}>
      <label htmlFor={id} className="sr-only">
        Търсене в каталога
      </label>
      <input
        id={id}
        name="q"
        type="search"
        placeholder="Търсене: керемида, мембрана, VELUX…"
        className="h-11 w-full rounded-xs border border-white/15 bg-white pl-3 pr-12 text-sm text-ink placeholder:text-ink-muted focus:outline-none"
      />
      <button
        type="submit"
        className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-xs bg-accent text-navy hover:bg-accent-hover"
        aria-label="Търси"
      >
        <Search className="size-5" aria-hidden="true" />
      </button>
    </form>
  );
}

export async function SiteHeader() {
  const [tree, profile] = await Promise.all([getCategoryTree(), getProfile()]);
  const account = profile ? displayName(profile) : null;

  return (
    <header className="on-dark z-40 bg-navy text-white lg:sticky lg:top-0">
      {!isSupabaseConfigured && (
        <p className="bg-navy-800 py-1.5 text-center text-xs text-white/75">
          Демо версия: продуктите и цените са примерни.
        </p>
      )}

      <div className="container-page flex h-16 items-center gap-3 lg:h-20 lg:gap-8">
        <MobileCategoryDrawer tree={tree} />
        <Logo />
        <SearchForm id="search-desktop" className="hidden flex-1 md:block lg:max-w-2xl" />
        <nav aria-label="Акаунт и количка" className="ml-auto flex items-center gap-1 sm:gap-2">
          <Link
            href={account ? "/profil" : "/vhod"}
            className="flex h-11 items-center gap-2 rounded-xs px-2.5 text-sm font-medium text-white/90 hover:text-white sm:px-3"
          >
            <User className="size-5" aria-hidden="true" />
            <span className="hidden max-w-40 truncate sm:inline">{account ?? "Вход"}</span>
            <span className="sr-only sm:hidden">{account ? "Моят профил" : "Вход"}</span>
          </Link>
          <CartButton />
        </nav>
      </div>

      <div className="container-page pb-3 md:hidden">
        <SearchForm id="search-mobile" />
      </div>

      <CategoryNav tree={tree} />
    </header>
  );
}
