"use client";

// Cart kept in localStorage so it works without an account (PLAN.md section 9).
// Each line stores a snapshot for display; the server re-prices everything at checkout.

import { useSyncExternalStore } from "react";
import type { Unit } from "./types";

export type CartLine = {
  productId: string;
  slug: string;
  sku: string;
  name: string;
  unit: Unit;
  unitNote: string | null;
  imageUrl: string | null;
  priceRetail: number | null; // VAT included, null = on request
  minQty: number;
  qty: number;
};

const KEY = "famoza.cart.v1";
const EMPTY: CartLine[] = [];
const listeners = new Set<() => void>();
let snapshot: CartLine[] | null = null;

function read(): CartLine[] {
  if (snapshot) return snapshot;
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    snapshot = Array.isArray(parsed) ? (parsed as CartLine[]) : [];
  } catch {
    snapshot = [];
  }
  return snapshot;
}

function write(lines: CartLine[]) {
  snapshot = lines;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(lines));
  } catch {
    // storage full or disabled: keep the in-memory cart for this tab
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      snapshot = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useCart(): CartLine[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function useCartCount(): number {
  return useCart().length;
}

export const cart = {
  add(line: Omit<CartLine, "qty">, qty: number) {
    const lines = read();
    const existing = lines.find((l) => l.productId === line.productId);
    write(
      existing
        ? lines.map((l) => (l.productId === line.productId ? { ...l, qty: l.qty + qty } : l))
        : [...lines, { ...line, qty: Math.max(qty, line.minQty) }],
    );
  },
  setQty(productId: string, qty: number) {
    write(read().map((l) => (l.productId === productId ? { ...l, qty: Math.max(l.minQty, qty) } : l)));
  },
  remove(productId: string) {
    write(read().filter((l) => l.productId !== productId));
  },
  clear() {
    write([]);
  },
};
