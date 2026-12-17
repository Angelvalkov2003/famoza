"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useState, useTransition } from "react";
import { ArrowLeft, CheckCircle2, Clock, ImageOff, MapPin, ShoppingCart, Trash2, Truck, Warehouse } from "lucide-react";
import { QuantityStepper } from "@/components/catalog/add-to-cart";
import { cart, useCart } from "@/lib/cart";
import { formatPrice, unitLabel } from "@/lib/format";
import { site } from "@/lib/site";
import { placeOrder, quoteCart, type CartQuote } from "./actions";

type Delivery = "pickup" | "delivery";

function Field({
  label,
  name,
  type = "text",
  required = false,
  autoComplete,
  hint,
  defaultValue,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  autoComplete?: string;
  hint?: string;
  defaultValue?: string;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
        {required ? <span className="text-bad"> *</span> : <span className="text-ink-muted"> (по желание)</span>}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        required={required}
        autoComplete={autoComplete}
        defaultValue={defaultValue}
        className="field"
      />
      {hint && <p className="mt-1 text-xs text-ink-muted">{hint}</p>}
    </div>
  );
}

export function CartView() {
  const lines = useCart();
  const [delivery, setDelivery] = useState<Delivery>("pickup");
  const [asCompany, setAsCompany] = useState<boolean | null>(null);
  const [quote, setQuote] = useState<CartQuote | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [placed, setPlaced] = useState<string | null>(null);
  const [sending, startSending] = useTransition();
  const idsKey = lines.map((l) => l.productId).join(",");

  // Fresh prices from the server: companies get wholesale prices, removed products are flagged.
  useEffect(() => {
    if (!idsKey) return;
    let live = true;
    quoteCart(idsKey.split(","))
      .then((q) => live && setQuote(q))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [idsKey]);

  if (placed) {
    return (
      <div role="status" className="flex flex-col items-center border border-line bg-white px-6 py-14 text-center">
        <CheckCircle2 className="size-12 text-ok" aria-hidden="true" />
        <p className="mt-4 text-xl font-bold">Поръчката е изпратена</p>
        {placed !== "—" && (
          <p className="mt-1 text-sm">
            Номер: <span className="font-mono font-semibold">{placed}</span>
          </p>
        )}
        <p className="mt-3 max-w-md text-sm text-ink-muted">
          Ще проверим наличността и ще се свържем с вас, за да потвърдим цената, получаването и плащането. Изпратихме ви
          и имейл с поръчката.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-primary">
            Към каталога
          </Link>
          {quote?.contact && (
            <Link href="/profil" className="btn-outline">
              Моите поръчки
            </Link>
          )}
        </div>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="flex flex-col items-center border border-dashed border-line-strong px-6 py-16 text-center">
        <ShoppingCart className="size-10 text-ink-muted" aria-hidden="true" />
        <p className="mt-4 text-lg font-semibold">Количката е празна</p>
        <p className="mt-1 max-w-sm text-sm text-ink-muted">Разгледайте каталога и добавете продуктите, които ви трябват.</p>
        <Link href="/" className="btn-primary mt-6">
          <ArrowLeft className="size-4" aria-hidden="true" /> Към каталога
        </Link>
      </div>
    );
  }

  // Server quote wins over the snapshot stored in the browser.
  const priceOf = (productId: string, snapshot: number | null) =>
    quote ? (quote.lines[productId]?.unitPrice ?? null) : snapshot;
  const unavailable = quote ? lines.filter((l) => !quote.lines[l.productId] || quote.lines[l.productId].soldOut) : [];
  const priced = lines.filter((l) => priceOf(l.productId, l.priceRetail) !== null);
  const total = priced.reduce((sum, l) => sum + (priceOf(l.productId, l.priceRetail) ?? 0) * l.qty, 0);
  const onRequestCount = lines.length - priced.length;
  const contact = quote?.contact ?? null;
  const company = asCompany ?? Boolean(contact?.company);

  return (
    <form
      className="grid gap-8 lg:grid-cols-[1fr_24rem] lg:gap-12"
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        const get = (k: string) => String(fd.get(k) ?? "");
        setError(null);
        startSending(async () => {
          const res = await placeOrder({
            lines: lines.map((l) => ({ productId: l.productId, qty: l.qty })),
            name: get("name"),
            phone: get("phone"),
            email: get("email"),
            company: company ? get("company") : "",
            eik: company ? get("eik") : "",
            delivery,
            address: get("address"),
            note: get("note"),
            website: get("website"),
          });
          if (res.ok) {
            cart.clear();
            setPlaced(res.number);
            window.scrollTo({ top: 0 });
          } else {
            setError(res.error);
          }
        });
      }}
    >
      <div className="space-y-8">
        <section aria-labelledby="lines-heading">
          <h2 id="lines-heading" className="sr-only">
            Продукти в количката
          </h2>
          <ul className="divide-y divide-line border-y border-line">
            {lines.map((l) => (
              <li key={l.productId} className="grid grid-cols-[4.5rem_1fr] gap-x-4 gap-y-3 py-4 sm:grid-cols-[6rem_1fr_auto]">
                <div className="relative aspect-[4/3] bg-surface">
                  {l.imageUrl ? (
                    <Image src={l.imageUrl} alt="" fill sizes="96px" className="object-cover" />
                  ) : (
                    <ImageOff className="absolute inset-0 m-auto size-5 text-ink-muted" aria-hidden="true" />
                  )}
                </div>
                <div className="min-w-0">
                  <Link href={`/produkt/${l.slug}`} className="text-sm font-semibold leading-snug hover:underline">
                    {l.name}
                  </Link>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    Арт. № {l.sku}
                    {l.unitNote ? ` · ${l.unitNote}` : ""}
                  </p>
                  <p className="mt-1 text-sm">
                    {priceOf(l.productId, l.priceRetail) !== null ? (
                      <>
                        {formatPrice(priceOf(l.productId, l.priceRetail)!)}{" "}
                        <span className="text-ink-muted">/ {unitLabel[l.unit]}</span>
                        {quote?.lines[l.productId]?.priceKind === "wholesale" && (
                          <span className="ml-2 bg-surface px-1.5 py-0.5 text-xs font-semibold">цена на едро</span>
                        )}
                      </>
                    ) : (
                      <span className="font-semibold text-accent-ink">Цена при запитване</span>
                    )}
                  </p>
                  {quote && !quote.lines[l.productId] && (
                    <p className="mt-1 text-sm font-semibold text-bad">Вече не се предлага. Премахнете го.</p>
                  )}
                  {quote?.lines[l.productId]?.soldOut && (
                    <p className="mt-1 text-sm font-semibold text-bad">Изчерпан. Премахнете го.</p>
                  )}
                </div>
                <div className="col-span-2 flex items-center justify-between gap-3 sm:col-span-1 sm:flex-col sm:items-end">
                  <QuantityStepper
                    value={l.qty}
                    min={l.minQty}
                    unit={l.unit}
                    onChange={(v) => cart.setQty(l.productId, v)}
                    label={`Количество за ${l.name}`}
                  />
                  <div className="flex items-center gap-2">
                    {priceOf(l.productId, l.priceRetail) !== null && (
                      <span className="font-bold">{formatPrice(priceOf(l.productId, l.priceRetail)! * l.qty)}</span>
                    )}
                    <button
                      type="button"
                      onClick={() => cart.remove(l.productId)}
                      className="flex size-11 items-center justify-center text-ink-muted hover:text-bad"
                      aria-label={`Премахни ${l.name}`}
                    >
                      <Trash2 className="size-5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <fieldset>
          <legend className="text-lg font-semibold">Получаване</legend>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {(
              [
                ["pickup", "Вземане от склада", "Безплатно, в работно време", Warehouse],
                ["delivery", "Доставка до адрес", "Цената се договаря с вас", Truck],
              ] as const
            ).map(([value, title, sub, Icon]) => (
              <label
                key={value}
                className={`flex cursor-pointer items-start gap-3 border p-4 ${
                  delivery === value ? "border-ink bg-surface" : "border-line hover:border-line-strong"
                }`}
              >
                <input
                  type="radio"
                  name="delivery"
                  value={value}
                  checked={delivery === value}
                  onChange={() => setDelivery(value)}
                  className="mt-1 size-4 accent-[#a84f0c]"
                />
                <Icon className="size-5 shrink-0 text-accent-ink" aria-hidden="true" />
                <span>
                  <span className="block text-sm font-semibold">{title}</span>
                  <span className="block text-xs text-ink-muted">{sub}</span>
                </span>
              </label>
            ))}
          </div>

          {delivery === "pickup" ? (
            <div className="mt-4 grid gap-4 border border-line p-4 sm:grid-cols-2">
              <ul className="space-y-3 text-sm">
                <li className="flex gap-3">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-accent-ink" aria-hidden="true" />
                  {site.store.address}
                </li>
                <li className="flex gap-3">
                  <Clock className="mt-0.5 size-4 shrink-0 text-accent-ink" aria-hidden="true" />
                  {site.store.hours}
                </li>
                <li>
                  <a
                    href={site.store.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-semibold text-accent-ink underline underline-offset-4"
                  >
                    Отвори в Google Maps<span className="sr-only"> (нов прозорец)</span>
                  </a>
                </li>
              </ul>
              <iframe
                title="Карта до склада на Фамоза-7"
                src={`https://www.google.com/maps?q=${encodeURIComponent("Околовръстен път 710, кв. Суходол, София")}&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="aspect-[4/3] w-full border-0 bg-surface"
              />
            </div>
          ) : (
            <div className="mt-4 space-y-4 border border-line p-4">
              <p className="border-l-4 border-accent bg-surface p-3 text-sm">
                Цената на доставката се договаря с вас при потвърждение на поръчката, според адреса и обема.
              </p>
              <Field
                key={contact ? "account" : "guest"}
                label="Адрес за доставка"
                name="address"
                required
                autoComplete="street-address"
                defaultValue={contact?.address}
              />
            </div>
          )}
        </fieldset>
      </div>

      <aside className="space-y-6 lg:sticky lg:top-44 lg:self-start">
        <fieldset key={contact ? "account" : "guest"} className="space-y-4 border border-line p-4 sm:p-5">
          <legend className="px-1 text-lg font-semibold">Данни за контакт</legend>
          {contact ? (
            <p className="text-sm text-ink-muted">
              Данните са от{" "}
              <Link href="/profil" className="font-semibold text-accent-ink underline underline-offset-4">
                профила ви
              </Link>
              . Можете да ги промените само за тази поръчка.
            </p>
          ) : (
            <p className="text-sm text-ink-muted">
              Поръчвате като гост.{" "}
              <Link href="/vhod?next=/kolichka" className="font-semibold text-accent-ink underline underline-offset-4">
                Влезте
              </Link>
              , за да се попълнят сами и да следите поръчките си.
            </p>
          )}
          <Field label="Име и фамилия" name="name" required autoComplete="name" defaultValue={contact?.name} />
          <Field label="Телефон" name="phone" type="tel" required autoComplete="tel" defaultValue={contact?.phone} />
          <Field label="Имейл" name="email" type="email" required autoComplete="email" defaultValue={contact?.email} />
          <div aria-hidden="true" className="absolute -left-[9999px] h-0 overflow-hidden">
            <label>
              Уебсайт
              <input name="website" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={company}
              onChange={(e) => setAsCompany(e.target.checked)}
              className="size-5 accent-[#a84f0c]"
            />
            Поръчвам за фирма
          </label>
          {company && (
            <>
              <Field label="Фирма" name="company" required autoComplete="organization" defaultValue={contact?.company} />
              <Field label="ЕИК" name="eik" required hint="9 или 13 цифри" defaultValue={contact?.eik} />
            </>
          )}
          <div>
            <label htmlFor="note" className="mb-1.5 block text-sm font-medium">
              Бележка <span className="text-ink-muted">(по желание)</span>
            </label>
            <textarea
              id="note"
              name="note"
              rows={3}
              placeholder="Напр. нужно ми е рязане на ламарината по размер"
              className="field h-auto py-2"
            />
          </div>
        </fieldset>

        <section aria-labelledby="summary" className="on-dark bg-navy p-5 text-white">
          <h2 id="summary" className="eyebrow">
            Обобщение
          </h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-white/75">Артикули</dt>
              <dd>{lines.length}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-white/75">Получаване</dt>
              <dd>{delivery === "pickup" ? "От склада" : "Доставка (по договаряне)"}</dd>
            </div>
            <div className="flex items-baseline justify-between border-t border-white/15 pt-3">
              <dt className="font-semibold">Ориентировъчна сума</dt>
              <dd className="text-2xl font-bold">{formatPrice(total)}</dd>
            </div>
          </dl>
          <p className="mt-2 text-xs text-white/65">
            С ДДС{quote?.viewer === "company" ? ", с вашите фирмени цени" : ""}.{onRequestCount > 0 ? ` ${onRequestCount} артикула са с цена при запитване и не са включени.` : ""}{" "}
            Окончателната цена се потвърждава от нас.
          </p>
          {error && (
            <p role="alert" className="mt-4 bg-white p-3 text-sm font-medium text-bad">
              {error}
            </p>
          )}
          <button type="submit" disabled={sending || unavailable.length > 0} className="btn-primary mt-5 w-full">
            {sending ? "Изпращане…" : "Изпрати поръчката"}
          </button>
          <p className="mt-2 text-center text-xs text-white/65">
            {unavailable.length > 0
              ? "Премахнете продуктите, които вече не се предлагат."
              : "Няма онлайн плащане. Ще се свържем с вас за потвърждение."}
          </p>
          <p className="mt-3 text-center text-xs">
            <Link href="/usloviya" className="text-white/80 underline underline-offset-4 hover:text-white">
              Условия за доставка и плащане
            </Link>
          </p>
        </section>
      </aside>
    </form>
  );
}
