"use client";

// Desktop category bar with a mega menu (PLAN.md section 9.1).
// Opens on hover (with a short delay) and on click, closes on Escape, outside click and link click.
// Main categories that do not fit go into „Още“: 4 visible from lg, 6 from xl.

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import { categoryHref } from "@/lib/categories";
import type { CategoryNode } from "@/lib/types";

const VISIBLE_LG = 4;
const VISIBLE_XL = 6;
const MORE = "__more";

function visibilityClass(i: number): string {
  if (i < VISIBLE_LG) return "";
  if (i < VISIBLE_XL) return "hidden xl:block";
  return "hidden";
}

/** Deeper levels as nested lists: any depth renders without special cases. */
function NestedList({ nodes, onNavigate }: { nodes: CategoryNode[]; onNavigate: () => void }) {
  if (!nodes.length) return null;
  return (
    <ul className="mt-1 space-y-0.5 border-l border-line pl-3">
      {nodes.map((n) => (
        <li key={n.id}>
          <Link
            href={categoryHref(n)}
            onClick={onNavigate}
            className="block py-1 text-sm text-ink-muted hover:text-accent-ink"
          >
            {n.name}
          </Link>
          <NestedList nodes={n.children} onNavigate={onNavigate} />
        </li>
      ))}
    </ul>
  );
}

function CategoryColumns({ node, onNavigate }: { node: CategoryNode; onNavigate: () => void }) {
  return (
    <>
      <div className="mb-5 flex items-baseline justify-between gap-6 border-b border-line-soft pb-4">
        <p className="text-lg font-semibold text-ink">{node.name}</p>
        <Link
          href={categoryHref(node)}
          onClick={onNavigate}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent-ink hover:underline"
        >
          Всички продукти в „{node.name}“ <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
      {node.children.length > 0 ? (
        <ul className="grid grid-cols-3 gap-x-8 gap-y-6 xl:grid-cols-4">
          {node.children.map((child) => (
            <li key={child.id}>
              <Link
                href={categoryHref(child)}
                onClick={onNavigate}
                className="font-semibold text-ink hover:text-accent-ink"
              >
                {child.name}
              </Link>
              <NestedList nodes={child.children} onNavigate={onNavigate} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-ink-muted">Тази категория няма подкатегории.</p>
      )}
    </>
  );
}

export function CategoryNav({ tree }: { tree: CategoryNode[] }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const baseId = useId();
  const panelId = `${baseId}-panel`;

  const clearTimer = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };
  const openSoon = (id: string) => {
    clearTimer();
    timer.current = setTimeout(() => setOpenId(id), openId ? 0 : 90);
  };
  const closeSoon = () => {
    clearTimer();
    timer.current = setTimeout(() => setOpenId(null), 160);
  };
  const close = () => {
    clearTimer();
    setOpenId(null);
  };

  useEffect(() => {
    if (!openId) return;
    const shut = () => {
      if (timer.current) clearTimeout(timer.current);
      setOpenId(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const btn = document.getElementById(`${baseId}-btn-${openId}`);
      shut();
      btn?.focus();
    };
    const onDown = (e: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) shut();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [openId, baseId]);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const openNode = openId && openId !== MORE ? tree.find((n) => n.id === openId) : null;
  const overflow = tree.slice(VISIBLE_LG);

  const trigger = (id: string, label: string, extraClass = "") => {
    const isOpen = openId === id;
    return (
      <li
        key={id}
        className={extraClass}
        onPointerEnter={(e) => e.pointerType === "mouse" && openSoon(id)}
      >
        <button
          id={`${baseId}-btn-${id}`}
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={() => {
            clearTimer();
            setOpenId(isOpen ? null : id);
          }}
          className={`relative flex h-12 items-center gap-1.5 px-4 text-sm font-semibold transition-colors duration-150 ${
            isOpen ? "bg-white text-ink" : "text-white/90 hover:text-white"
          }`}
        >
          {label}
          <ChevronDown
            className={`size-4 transition-transform duration-150 ${isOpen ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
          {isOpen && <span className="absolute inset-x-0 top-0 h-0.5 bg-accent" aria-hidden="true" />}
        </button>
      </li>
    );
  };

  return (
    <nav
      ref={navRef}
      aria-label="Категории"
      className="relative hidden border-t border-white/10 bg-navy-800 lg:block"
      onPointerLeave={(e) => e.pointerType === "mouse" && closeSoon()}
      onPointerEnter={(e) => e.pointerType === "mouse" && openId && clearTimer()}
    >
      <ul className="container-page flex items-stretch">
        {tree.map((n, i) => trigger(n.id, n.name, visibilityClass(i)))}
        {overflow.length > 0 &&
          trigger(MORE, "Още", tree.length > VISIBLE_XL ? "" : "xl:hidden")}
      </ul>

      {openId && (
        <div
          id={panelId}
          role="region"
          aria-label={openNode ? `Подкатегории на ${openNode.name}` : "Още категории"}
          className="on-light absolute inset-x-0 top-full animate-fade-in border-b border-line bg-white text-ink shadow-[0_12px_24px_-12px_rgba(11,25,48,0.35)]"
        >
          <div className="container-page max-h-[70vh] overflow-y-auto py-7">
            {openNode ? (
              <CategoryColumns node={openNode} onNavigate={close} />
            ) : (
              <ul className="grid grid-cols-3 gap-x-8 gap-y-6 xl:grid-cols-4">
                {overflow.map((n, i) => (
                  <li key={n.id} className={i + VISIBLE_LG < VISIBLE_XL ? "xl:hidden" : ""}>
                    <Link href={categoryHref(n)} onClick={close} className="font-semibold hover:text-accent-ink">
                      {n.name}
                    </Link>
                    <NestedList nodes={n.children} onNavigate={close} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
