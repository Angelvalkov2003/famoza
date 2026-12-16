"use client";

// Mobile category drawer: one level at a time with „← Назад“ (PLAN.md section 9.1).

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Menu, X } from "lucide-react";
import { categoryHref } from "@/lib/categories";
import type { CategoryNode } from "@/lib/types";

export function MobileCategoryDrawer({ tree }: { tree: CategoryNode[] }) {
  const [open, setOpen] = useState(false);
  const [stack, setStack] = useState<CategoryNode[]>([]);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const current = stack.at(-1) ?? null;
  const items = current ? current.children : tree;

  const close = () => {
    setOpen(false);
    setStack([]);
    triggerRef.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setStack([]);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Move focus into the panel on open and whenever the level changes.
  useEffect(() => {
    if (open) panelRef.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
  }, [open, stack.length]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="-ml-2 flex h-11 items-center gap-2 rounded-xs px-2 text-sm font-semibold lg:hidden"
      >
        <Menu className="size-6" aria-hidden="true" />
        <span className="sr-only sm:not-sr-only">Категории</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 animate-fade-in bg-navy/60" onClick={close} aria-hidden="true" />
          <div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Категории"
            className="absolute inset-y-0 left-0 flex w-[88%] max-w-sm animate-drawer-in flex-col bg-white text-ink"
          >
            <div className="on-dark flex h-14 items-center justify-between bg-navy px-2 text-white">
              {current ? (
                <button
                  type="button"
                  data-autofocus
                  onClick={() => setStack((s) => s.slice(0, -1))}
                  className="flex h-11 items-center gap-1 rounded-xs px-2 text-sm font-semibold"
                >
                  <ChevronLeft className="size-5" aria-hidden="true" /> Назад
                </button>
              ) : (
                <p className="px-2 text-sm font-semibold tracking-[0.14em] uppercase" data-autofocus tabIndex={-1}>
                  Категории
                </p>
              )}
              <button
                type="button"
                onClick={close}
                className="flex size-11 items-center justify-center rounded-xs"
                aria-label="Затвори категориите"
              >
                <X className="size-6" aria-hidden="true" />
              </button>
            </div>

            <div className="on-light flex-1 overflow-y-auto">
              {current && (
                <div className="border-b border-line bg-surface px-4 py-4">
                  <p className="eyebrow">{stack.length > 1 ? stack.at(-2)?.name : "Категории"}</p>
                  <p className="mt-1 text-lg font-semibold">{current.name}</p>
                  <Link
                    href={categoryHref(current)}
                    onClick={close}
                    className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-accent-ink"
                  >
                    Всички продукти тук <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </div>
              )}
              <ul className="divide-y divide-line-soft">
                {items.map((n) => (
                  <li key={n.id}>
                    {n.children.length > 0 ? (
                      <button
                        type="button"
                        onClick={() => setStack((s) => [...s, n])}
                        className="flex min-h-14 w-full items-center justify-between gap-3 px-4 text-left font-medium hover:bg-surface"
                      >
                        {n.name}
                        <span className="flex items-center gap-1 text-xs text-ink-muted">
                          {n.children.length}
                          <ChevronRight className="size-5" aria-hidden="true" />
                        </span>
                      </button>
                    ) : (
                      <Link
                        href={categoryHref(n)}
                        onClick={close}
                        className="flex min-h-14 items-center px-4 font-medium hover:bg-surface"
                      >
                        {n.name}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
