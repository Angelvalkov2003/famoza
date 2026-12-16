import type { StockStatus, Unit } from "./types";

/** Bulgarian standard VAT rate. Prices are stored VAT-inclusive (PLAN.md section 10). */
export const VAT_RATE = 0.2;

const eur = new Intl.NumberFormat("bg-BG", { style: "currency", currency: "EUR" });

export function formatPrice(value: number): string {
  return eur.format(value);
}

export function withoutVat(priceWithVat: number): number {
  return Math.round((priceWithVat / (1 + VAT_RATE)) * 100) / 100;
}

export const unitLabel: Record<Unit, string> = {
  pc: "бр.",
  m2: "м²",
  m: "м",
  roll: "ролка",
  sheet: "лист",
  pack: "пакет",
  kg: "кг",
};

export const stockLabel: Record<StockStatus, string> = {
  in_stock: "В наличност",
  on_order: "По поръчка",
  out_of_stock: "Изчерпан",
};
