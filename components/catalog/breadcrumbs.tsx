import Link from "next/link";
import { ChevronRight } from "lucide-react";

export type Crumb = { label: string; href?: string };

export function Breadcrumbs({ items, dark = false }: { items: Crumb[]; dark?: boolean }) {
  return (
    <nav aria-label="Навигационна пътека" className="text-xs">
      <ol className={`flex flex-wrap items-center gap-1 ${dark ? "text-white/70" : "text-ink-muted"}`}>
        {items.map((c, i) => {
          const last = i === items.length - 1;
          return (
            <li key={`${c.label}-${i}`} className="flex items-center gap-1">
              {c.href && !last ? (
                <Link href={c.href} className={dark ? "hover:text-white" : "hover:text-ink"}>
                  {c.label}
                </Link>
              ) : (
                <span aria-current={last ? "page" : undefined} className={dark ? "text-white" : "text-ink"}>
                  {c.label}
                </span>
              )}
              {!last && <ChevronRight className="size-3.5 opacity-60" aria-hidden="true" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
