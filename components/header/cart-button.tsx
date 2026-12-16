"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useCartCount } from "@/lib/cart";

export function CartButton() {
  const count = useCartCount();
  return (
    <Link
      href="/kolichka"
      className="relative flex h-11 items-center gap-2 rounded-xs bg-white/8 px-3 text-sm font-medium hover:bg-white/15"
      aria-label={count ? `Количка, ${count} артикула` : "Количка, празна"}
    >
      <ShoppingCart className="size-5" aria-hidden="true" />
      <span className="hidden sm:inline">Количка</span>
      {count > 0 && (
        <span className="absolute -right-1.5 -top-1.5 flex min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[11px] font-bold leading-5 text-navy">
          {count}
        </span>
      )}
    </Link>
  );
}
