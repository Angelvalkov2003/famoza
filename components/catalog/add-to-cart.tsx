"use client";

import { useState } from "react";
import { Check, Minus, Plus, ShoppingCart } from "lucide-react";
import { cart, type CartLine } from "@/lib/cart";
import { unitLabel } from "@/lib/format";

type LineData = Omit<CartLine, "qty">;

function useAdded() {
  const [added, setAdded] = useState(false);
  const flash = () => {
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };
  return [added, flash] as const;
}

/** Compact button for product cards: adds the minimum quantity. */
export function AddToCartButton({ line, disabled }: { line: LineData; disabled?: boolean }) {
  const [added, flash] = useAdded();
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => {
        cart.add(line, line.minQty);
        flash();
      }}
      className="btn-primary h-10 w-full px-3"
      aria-label={disabled ? `${line.name}: изчерпан` : `Добави ${line.name} в количката`}
    >
      {disabled ? (
        "Изчерпан"
      ) : added ? (
        <>
          <Check className="size-4" aria-hidden="true" /> Добавено
        </>
      ) : (
        <>
          <ShoppingCart className="size-4" aria-hidden="true" /> Добави
        </>
      )}
    </button>
  );
}

export function QuantityStepper({
  value,
  min,
  onChange,
  unit,
  label,
}: {
  value: number;
  min: number;
  onChange: (v: number) => void;
  unit: CartLine["unit"];
  label: string;
}) {
  return (
    <div className="flex h-11 items-stretch rounded-xs border border-line-strong bg-white">
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        className="flex w-11 items-center justify-center text-ink disabled:opacity-35"
        aria-label="Намали количеството"
      >
        <Minus className="size-4" aria-hidden="true" />
      </button>
      <label className="flex items-center gap-1 border-x border-line px-2">
        <span className="sr-only">{label}</span>
        <input
          type="number"
          inputMode="numeric"
          min={min}
          value={value}
          onChange={(e) => {
            const n = Number.parseInt(e.target.value, 10);
            onChange(Number.isFinite(n) ? Math.max(min, n) : min);
          }}
          className="w-14 bg-transparent text-center text-sm font-semibold focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
        />
        <span className="text-xs text-ink-muted">{unitLabel[unit]}</span>
      </label>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        className="flex w-11 items-center justify-center text-ink"
        aria-label="Увеличи количеството"
      >
        <Plus className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}

/** Quantity + add button for the product page. */
export function AddToCartWithQuantity({ line, disabled }: { line: LineData; disabled?: boolean }) {
  const [qty, setQty] = useState(line.minQty);
  const [added, flash] = useAdded();
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <QuantityStepper value={qty} min={line.minQty} onChange={setQty} unit={line.unit} label="Количество" />
      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          cart.add(line, qty);
          flash();
        }}
        className="btn-primary h-11 flex-1"
      >
        {disabled ? (
          "Изчерпан"
        ) : added ? (
          <>
            <Check className="size-5" aria-hidden="true" /> Добавено в количката
          </>
        ) : (
          <>
            <ShoppingCart className="size-5" aria-hidden="true" /> Добави в количката
          </>
        )}
      </button>
      <span className="sr-only" aria-live="polite">
        {added ? "Продуктът е добавен в количката" : ""}
      </span>
    </div>
  );
}
