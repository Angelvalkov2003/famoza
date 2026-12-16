"use client";

// Brand / availability filters and sorting. State lives in the URL so results are
// shareable and rendered on the server. On mobile the filters open in a bottom sheet.

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { sortLabels } from "@/lib/search-params";
import type { SortKey } from "@/lib/catalog";

type BrandFacet = { slug: string; name: string; count: number };

function useUrlUpdater() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();

  const update = (mutate: (p: URLSearchParams) => void) => {
    const next = new URLSearchParams(params.toString());
    mutate(next);
    const qs = next.toString();
    startTransition(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  };
  return { params, update, pending };
}

function FilterFields({ brands, idPrefix }: { brands: BrandFacet[]; idPrefix: string }) {
  const { params, update } = useUrlUpdater();
  const selected = new Set((params.get("marka") ?? "").split(",").filter(Boolean));
  const available = params.get("nalichnost") === "1";

  const toggleBrand = (slug: string) =>
    update((p) => {
      const s = new Set(selected);
      if (s.has(slug)) s.delete(slug);
      else s.add(slug);
      if (s.size) p.set("marka", [...s].join(","));
      else p.delete("marka");
    });

  return (
    <div className="space-y-7">
      <fieldset>
        <legend className="eyebrow mb-3">Наличност</legend>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
          <input
            type="checkbox"
            checked={available}
            onChange={() => update((p) => (available ? p.delete("nalichnost") : p.set("nalichnost", "1")))}
            className="size-5 accent-[#a84f0c]"
          />
          Само налични и по поръчка
        </label>
      </fieldset>

      {brands.length > 0 && (
        <fieldset>
          <legend className="eyebrow mb-3">Марка</legend>
          <ul className="space-y-0.5">
            {brands.map((b) => (
              <li key={b.slug}>
                <label
                  htmlFor={`${idPrefix}-brand-${b.slug}`}
                  className="flex min-h-11 cursor-pointer items-center gap-3 text-sm"
                >
                  <input
                    id={`${idPrefix}-brand-${b.slug}`}
                    type="checkbox"
                    checked={selected.has(b.slug)}
                    onChange={() => toggleBrand(b.slug)}
                    className="size-5 accent-[#a84f0c]"
                  />
                  <span className="flex-1">{b.name}</span>
                  <span className="text-xs text-ink-muted">{b.count}</span>
                </label>
              </li>
            ))}
          </ul>
        </fieldset>
      )}

      {(selected.size > 0 || available) && (
        <button
          type="button"
          onClick={() =>
            update((p) => {
              p.delete("marka");
              p.delete("nalichnost");
            })
          }
          className="text-sm font-semibold text-accent-ink underline underline-offset-4"
        >
          Изчисти филтрите
        </button>
      )}
    </div>
  );
}

export function DesktopFilters({ brands }: { brands: BrandFacet[] }) {
  return (
    <aside aria-label="Филтри" className="hidden w-60 shrink-0 lg:block">
      <div className="sticky top-44">
        <FilterFields brands={brands} idPrefix="d" />
      </div>
    </aside>
  );
}

export function SortSelect({ value }: { value: SortKey }) {
  const { update, pending } = useUrlUpdater();
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="hidden text-ink-muted sm:inline">Подреди:</span>
      <span className="sr-only sm:hidden">Подреди</span>
      <select
        value={value}
        onChange={(e) =>
          update((p) => (e.target.value === "relevance" ? p.delete("podredba") : p.set("podredba", e.target.value)))
        }
        className="h-11 rounded-xs border border-line-strong bg-white px-2 text-sm font-medium"
        aria-busy={pending}
      >
        {(Object.keys(sortLabels) as SortKey[]).map((k) => (
          <option key={k} value={k}>
            {sortLabels[k]}
          </option>
        ))}
      </select>
    </label>
  );
}

export function MobileFiltersButton({ brands, activeCount, resultCount }: { brands: BrandFacet[]; activeCount: number; resultCount: number }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const trigger = triggerRef.current;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    sheetRef.current?.querySelector<HTMLElement>("button, input")?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
      trigger?.focus();
    };
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className="btn-outline h-11 px-4 lg:hidden"
      >
        <SlidersHorizontal className="size-4" aria-hidden="true" />
        Филтри
        {activeCount > 0 && (
          <span className="flex size-5 items-center justify-center rounded-full bg-accent text-[11px] font-bold text-navy">
            {activeCount}
          </span>
        )}
      </button>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 animate-fade-in bg-navy/60" onClick={() => setOpen(false)} aria-hidden="true" />
          <div
            ref={sheetRef}
            role="dialog"
            aria-modal="true"
            aria-label="Филтри"
            className="absolute inset-x-0 bottom-0 flex max-h-[85vh] animate-sheet-up flex-col rounded-t-sm bg-white"
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-2">
              <p className="font-semibold">Филтри</p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex size-11 items-center justify-center"
                aria-label="Затвори филтрите"
              >
                <X className="size-6" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <FilterFields brands={brands} idPrefix="m" />
            </div>
            <div className="border-t border-line p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <button type="button" onClick={() => setOpen(false)} className="btn-primary w-full">
                Покажи {resultCount} {resultCount === 1 ? "продукт" : "продукта"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
