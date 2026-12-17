"use client";

import Link from "next/link";
import { useState } from "react";
import { useFormAction } from "@/lib/use-form-action";
import { saveProduct } from "@/app/admin/(panel)/produkti/actions";
import type { FormState } from "@/lib/admin/form";
import { stockLabel, VAT_RATE, withoutVat } from "@/lib/format";
import { slugify } from "@/lib/slug";
import type { Brand, Product, StockStatus, Unit } from "@/lib/types";
import type { ParentOption } from "./category-form";

const unitNames: Record<Unit, string> = {
  pc: "брой (бр.)",
  m2: "квадратен метър (м²)",
  m: "линеен метър (м)",
  roll: "ролка",
  sheet: "лист",
  pack: "пакет",
  kg: "килограм (кг)",
};

function Field({
  id,
  label,
  required,
  hint,
  children,
  className = "",
}: {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label} {required && <span className="text-bad">*</span>}
      </label>
      {children}
      {hint && <p className="mt-1 text-xs text-ink-muted">{hint}</p>}
    </div>
  );
}

const toInput = (n: number | null | undefined) => (n === null || n === undefined ? "" : String(n).replace(".", ","));
const parse = (s: string) => {
  const n = Number(s.replace(/\s/g, "").replace(",", "."));
  return s.trim() && Number.isFinite(n) ? n : null;
};

export function ProductForm({
  product,
  categories,
  brands,
}: {
  product?: Product;
  categories: ParentOption[];
  brands: Brand[];
}) {
  const [state, onSubmit, pending] = useFormAction<FormState>(saveProduct, { error: null });
  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(product));
  const [onRequest, setOnRequest] = useState(product?.price_on_request ?? false);
  const [retail, setRetail] = useState(toInput(product?.price_retail));
  const [wholesale, setWholesale] = useState(toInput(product?.price_wholesale));

  const vatHint = (v: string) => {
    const n = parse(v);
    return n === null ? "С ДДС, в евро." : `С ДДС, в евро. Без ДДС: ${withoutVat(n).toFixed(2).replace(".", ",")} €`;
  };

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {product && <input type="hidden" name="id" value={product.id} />}

      <section className="space-y-5 border border-line bg-white p-5 sm:p-6">
        <h2 className="font-semibold">Основни данни</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="name" label="Име" required className="sm:col-span-2">
            <input
              id="name"
              name="name"
              required
              maxLength={200}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!slugTouched) setSlug(slugify(e.target.value));
              }}
              className="field"
            />
          </Field>
          <Field id="sku" label="Артикулен номер" required hint="Кодът от складовата програма.">
            <input id="sku" name="sku" required maxLength={60} defaultValue={product?.sku} className="field font-mono" />
          </Field>
          <Field id="slug" label="Адрес (slug)" hint="Попълва се сам от името.">
            <input
              id="slug"
              name="slug"
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(e.target.value);
              }}
              pattern="[a-z0-9]+(-[a-z0-9]+)*"
              className="field font-mono"
            />
          </Field>
          <Field id="category_id" label="Категория" required>
            <select id="category_id" name="category_id" required defaultValue={product?.category_id ?? ""} className="field">
              <option value="" disabled>
                Изберете…
              </option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {"  ".repeat(c.depth * 2)}
                  {c.depth > 0 ? "└ " : ""}
                  {c.label}
                </option>
              ))}
            </select>
          </Field>
          <Field id="brand_id" label="Марка">
            <select id="brand_id" name="brand_id" defaultValue={product?.brand_id ?? ""} className="field">
              <option value="">— Без марка —</option>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </Field>
          <Field id="description" label="Описание" className="sm:col-span-2">
            <textarea id="description" name="description" rows={4} defaultValue={product?.description ?? ""} className="field h-auto py-2" />
          </Field>
        </div>
      </section>

      <section className="space-y-5 border border-line bg-white p-5 sm:p-6">
        <h2 className="font-semibold">Цена и мерна единица</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="unit" label="Мерна единица" required>
            <select id="unit" name="unit" required defaultValue={product?.unit ?? "pc"} className="field">
              {(Object.keys(unitNames) as Unit[]).map((u) => (
                <option key={u} value={u}>
                  {unitNames[u]}
                </option>
              ))}
            </select>
          </Field>
          <Field id="unit_note" label="Бележка към мерната единица" hint="напр. „1 ролка = 10 м²“ или „≈ 10 бр./м²“">
            <input id="unit_note" name="unit_note" defaultValue={product?.unit_note ?? ""} className="field" />
          </Field>

          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm sm:col-span-2">
            <input
              type="checkbox"
              name="price_on_request"
              checked={onRequest}
              onChange={(e) => setOnRequest(e.target.checked)}
              className="size-5 accent-[#a84f0c]"
            />
            Цена при запитване (без цена в сайта)
          </label>

          {!onRequest && (
            <>
              <Field id="price_retail" label="Цена на дребно (€)" required hint={vatHint(retail)}>
                <input
                  id="price_retail"
                  name="price_retail"
                  inputMode="decimal"
                  value={retail}
                  onChange={(e) => setRetail(e.target.value)}
                  className="field"
                />
              </Field>
              <Field id="price_wholesale" label="Цена на едро (€)" hint={`${vatHint(wholesale)} Вижда се само от фирми.`}>
                <input
                  id="price_wholesale"
                  name="price_wholesale"
                  inputMode="decimal"
                  value={wholesale}
                  onChange={(e) => setWholesale(e.target.value)}
                  className="field"
                />
              </Field>
            </>
          )}
          <Field id="min_qty" label="Минимално количество" hint="В избраната мерна единица.">
            <input id="min_qty" name="min_qty" type="number" min={1} step={1} defaultValue={product?.min_qty ?? 1} className="field" />
          </Field>
        </div>
        <p className="text-xs text-ink-muted">Всички цени се въвеждат с {Math.round(VAT_RATE * 100)}% ДДС.</p>
      </section>

      <section className="space-y-5 border border-line bg-white p-5 sm:p-6">
        <h2 className="font-semibold">Характеристики и наличност</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="dimensions" label="Размери">
            <input id="dimensions" name="dimensions" defaultValue={product?.dimensions ?? ""} className="field" />
          </Field>
          <Field id="thickness" label="Дебелина">
            <input id="thickness" name="thickness" defaultValue={product?.thickness ?? ""} className="field" />
          </Field>
          <Field id="color_ral" label="Цвят / RAL">
            <input id="color_ral" name="color_ral" defaultValue={product?.color_ral ?? ""} className="field" />
          </Field>
          <Field id="weight" label="Тегло">
            <input id="weight" name="weight" defaultValue={product?.weight ?? ""} className="field" />
          </Field>
          <Field id="stock_status" label="Наличност" required>
            <select id="stock_status" name="stock_status" defaultValue={product?.stock_status ?? "in_stock"} className="field">
              {(Object.keys(stockLabel) as StockStatus[]).map((s) => (
                <option key={s} value={s}>
                  {stockLabel[s]}
                </option>
              ))}
            </select>
          </Field>
          <Field id="lead_time_text" label="Срок на доставка" hint="За продукти „По поръчка“, напр. „5–7 работни дни“.">
            <input id="lead_time_text" name="lead_time_text" defaultValue={product?.lead_time_text ?? ""} className="field" />
          </Field>
        </div>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
          <input type="checkbox" name="is_active" defaultChecked={product?.is_active ?? true} className="size-5 accent-[#a84f0c]" />
          Видим в сайта
        </label>
      </section>

      <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center gap-3 border-t border-line bg-surface/95 px-4 py-3 backdrop-blur sm:mx-0 sm:px-0">
        <button type="submit" disabled={pending} className="btn-primary">
          {pending ? "Запазване…" : product ? "Запази промените" : "Създай продукта"}
        </button>
        <Link href="/admin/produkti" className="btn-outline">
          Към списъка
        </Link>
        {state.error && (
          <p role="alert" className="text-sm font-medium text-bad">
            {state.error}
          </p>
        )}
        {!state.error && state.ok && (
          <p role="status" className="text-sm font-medium text-ok">
            {state.ok}
          </p>
        )}
      </div>
    </form>
  );
}
