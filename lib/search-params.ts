import type { SortKey } from "./catalog";

export type RawSearchParams = Record<string, string | string[] | undefined>;

export type CatalogFilters = {
  q: string;
  brands: string[];
  available: boolean;
  sort: SortKey;
};

const SORTS: SortKey[] = ["relevance", "price_asc", "price_desc", "name"];

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export function parseCatalogFilters(sp: RawSearchParams): CatalogFilters {
  const rawBrands = sp.marka;
  const brands = (Array.isArray(rawBrands) ? rawBrands : rawBrands ? rawBrands.split(",") : []).filter(Boolean);
  const sort = first(sp.podredba) as SortKey | undefined;
  return {
    q: (first(sp.q) ?? "").trim().slice(0, 100),
    brands,
    available: first(sp.nalichnost) === "1",
    sort: sort && SORTS.includes(sort) ? sort : "relevance",
  };
}

export const sortLabels: Record<SortKey, string> = {
  relevance: "Препоръчани",
  price_asc: "Цена: ниска към висока",
  price_desc: "Цена: висока към ниска",
  name: "Име: А–Я",
};
