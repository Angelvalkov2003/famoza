// DEMO DATA. Product names, specs and prices are placeholders until the client sends
// the export from their warehouse program (PLAN.md, question К1). Do not present as real.

import type { Product, ProductImage, StockStatus, Unit } from "../types";

type Seed = {
  slug: string;
  sku: string;
  name: string;
  category: string;
  brand: string | null;
  unit: Unit;
  retail: number | null;
  wholesale?: number | null;
  onRequest?: boolean;
  stock?: StockStatus;
  unitNote?: string;
  dimensions?: string;
  thickness?: string;
  color?: string;
  weight?: string;
  minQty?: number;
  leadTime?: string;
  image?: "tile" | "membrane" | "sheet" | "window" | "gutter" | "board";
  pdf?: boolean;
  description?: string;
};

const seeds: Seed[] = [
  { slug: "bramac-max-cherveno", sku: "BR-MAX-01", name: "Керемида Bramac Max, керемиденочервена", category: "c-tiles-bramac-max", brand: "b-bramac", unit: "pc", retail: 1.38, wholesale: 1.21, dimensions: "420 × 330 мм", weight: "4,4 кг/бр.", unitNote: "≈ 10 бр./м²", image: "tile", pdf: true, minQty: 50, description: "Бетонна керемида с двойно странично и челно припокриване. Подходяща за наклон от 17°." },
  { slug: "bramac-max-antratsit", sku: "BR-MAX-02", name: "Керемида Bramac Max, антрацит", category: "c-tiles-bramac-max", brand: "b-bramac", unit: "pc", retail: 1.44, wholesale: 1.26, dimensions: "420 × 330 мм", weight: "4,4 кг/бр.", unitNote: "≈ 10 бр./м²", image: "tile", minQty: 50 },
  { slug: "bramac-classic-kafyavo", sku: "BR-CL-03", name: "Керемида Bramac Classic, кафява", category: "c-tiles-bramac-classic", brand: "b-bramac", unit: "pc", retail: 1.29, wholesale: 1.12, dimensions: "420 × 330 мм", unitNote: "≈ 10 бр./м²", stock: "on_order", leadTime: "5–7 работни дни", image: "tile", minQty: 50 },
  { slug: "bramac-bilo-universal", sku: "BR-ACC-11", name: "Било универсално Bramac", category: "c-tiles-bramac-acc", brand: "b-bramac", unit: "pc", retail: 4.9, wholesale: 4.2, dimensions: "дължина 420 мм", unitNote: "≈ 2,5 бр./л.м." },
  { slug: "tondach-figaro-natur", sku: "TD-FIG-01", name: "Глинена керемида Tondach Figaro, натурална", category: "c-tiles-tondach-figaro", brand: "b-tondach", unit: "pc", retail: 2.15, wholesale: 1.9, dimensions: "445 × 265 мм", unitNote: "≈ 12 бр./м²", image: "tile", pdf: true, minQty: 50 },
  { slug: "tondach-stodo-engob", sku: "TD-STO-02", name: "Глинена керемида Tondach Stodo 12, ангоба", category: "c-tiles-tondach-stodo", brand: "b-tondach", unit: "pc", retail: null, onRequest: true, stock: "on_order", leadTime: "2–3 седмици" },
  { slug: "metalna-keremida-ral8017", sku: "MK-8017", name: "Метална керемида, RAL 8017", category: "c-tiles-metal", brand: null, unit: "m2", retail: 9.6, wholesale: 8.4, thickness: "0,5 мм", color: "RAL 8017", image: "sheet" },
  { slug: "velux-ggl-ck02", sku: "VX-GGL-CK02", name: "Покривен прозорец VELUX GGL CK02", category: "c-windows-velux-win", brand: "b-velux", unit: "pc", retail: 389, wholesale: 352, dimensions: "55 × 78 см", image: "window", pdf: true, description: "Прозорец с централна ос на въртене, дървен, бял лак. Обшивката се поръчва отделно." },
  { slug: "velux-ggu-mk06", sku: "VX-GGU-MK06", name: "Покривен прозорец VELUX GGU MK06", category: "c-windows-velux-win", brand: "b-velux", unit: "pc", retail: 529, wholesale: 478, dimensions: "78 × 118 см", stock: "on_order", leadTime: "7–10 работни дни", image: "window" },
  { slug: "velux-edw-ck02", sku: "VX-EDW-CK02", name: "Обшивка VELUX EDW CK02 за профилирани покриви", category: "c-windows-velux-flash", brand: "b-velux", unit: "pc", retail: 96, wholesale: 86 },
  { slug: "vz-membrana-posipka-4kg", sku: "VZ-SL-4", name: "Битумна мембрана с посипка, 4 кг/м², сива", category: "c-wp-bitumen-vz-slate", brand: "b-vz", unit: "roll", retail: 62, wholesale: 54, unitNote: "1 ролка = 10 м²", thickness: "4 кг/м²", image: "membrane", pdf: true },
  { slug: "vz-membrana-4mm", sku: "VZ-PL-4", name: "Битумна мембрана без посипка, 4 мм", category: "c-wp-bitumen-vz-plain", brand: "b-vz", unit: "roll", retail: 54, wholesale: 47, unitNote: "1 ролка = 10 м²", thickness: "4 мм", image: "membrane" },
  { slug: "bh-membrana-elastomer", sku: "BH-EL-5", name: "Еластомерна битумна мембрана Büsscher Hoffmann", category: "c-wp-bitumen-bh", brand: "b-bh", unit: "roll", retail: 79, wholesale: 69, unitNote: "1 ролка = 7,5 м²", thickness: "5 мм", stock: "out_of_stock", image: "membrane" },
  { slug: "novaglass-membrana-3mm", sku: "NG-3", name: "Битумна мембрана Novaglass, 3 мм", category: "c-wp-bitumen-ng", brand: "b-ng", unit: "roll", retail: 41, wholesale: 36, unitNote: "1 ролка = 10 м²", thickness: "3 мм" },
  { slug: "difuzno-folio-cbsa-135", sku: "CB-DF-135", name: "Дифузно фолио CB S.A., 135 г/м²", category: "c-wp-diffusion", brand: "b-cbsa", unit: "roll", retail: 58, wholesale: 51, unitNote: "1 ролка = 75 м²", dimensions: "1,5 × 50 м", image: "membrane" },
  { slug: "difuzno-folio-wabis-160", sku: "WB-DF-160", name: "Дифузно фолио Wabis, 160 г/м²", category: "c-wp-diffusion", brand: "b-wabis", unit: "roll", retail: 69, wholesale: 61, unitNote: "1 ролка = 75 м²", dimensions: "1,5 × 50 м" },
  { slug: "medna-lamarina-06", sku: "CU-06", name: "Медна ламарина на ролка, 0,6 мм", category: "c-metal-copper", brand: null, unit: "kg", retail: null, onRequest: true, thickness: "0,6 мм", dimensions: "ширина 670 мм", image: "sheet" },
  { slug: "titantsink-07", sku: "TZ-07", name: "Титанцинкова ламарина, 0,7 мм", category: "c-metal-tizn", brand: null, unit: "sheet", retail: 118, wholesale: 104, thickness: "0,7 мм", dimensions: "1 × 2 м", image: "sheet" },
  { slug: "potsinkovana-05", sku: "ZN-05", name: "Поцинкована ламарина, 0,5 мм", category: "c-metal-galv", brand: null, unit: "sheet", retail: 24.5, wholesale: 21, thickness: "0,5 мм", dimensions: "1,25 × 2 м", image: "sheet" },
  { slug: "lamarina-pvc-ral7016", sku: "PVC-7016", name: "Ламарина с PVC покритие, RAL 7016", category: "c-metal-pvc", brand: null, unit: "m2", retail: 11.2, wholesale: 9.8, thickness: "0,5 мм", color: "RAL 7016" },
  { slug: "obshivka-po-detayl", sku: "FM-OB-01", name: "Ламаринена обшивка по детайл на клиента", category: "c-metal-custom", brand: "b-famoza", unit: "m", retail: null, onRequest: true, stock: "on_order", leadTime: "3–5 работни дни", description: "Огъване на обшивки, капаци и поли по ваш чертеж или замерване на място." },
  { slug: "bezshevan-uluk-6", sku: "FM-UL-6", name: "Безшевен улук американски тип 6\", изтегляне на място", category: "c-gutters-seamless", brand: "b-famoza", unit: "m", retail: 14.5, wholesale: 12.5, color: "по RAL каталог", image: "gutter" },
  { slug: "vodostochna-traba-100", sku: "VT-100", name: "Водосточна тръба Ø100 мм, кафява", category: "c-gutters-pipes", brand: null, unit: "pc", retail: 16.9, wholesale: 14.6, dimensions: "Ø100 мм × 3 м", image: "gutter" },
  { slug: "shapka-za-komin-ocinkovana", sku: "FM-SK-01", name: "Шапка за комин, поцинкована", category: "c-acc-chimney", brand: "b-famoza", unit: "pc", retail: 38, wholesale: 32 },
  { slug: "osb-3-18mm", sku: "OSB-18", name: "OSB-3 плоскост, 18 мм", category: "c-boards-osb", brand: null, unit: "sheet", retail: 27.9, wholesale: 24.5, dimensions: "2500 × 1250 мм", thickness: "18 мм", image: "board", minQty: 1 },
  { slug: "gazova-gorelka", sku: "GG-01", name: "Газова горелка за битумни мембрани", category: "c-tools-torch", brand: null, unit: "pc", retail: 64, wholesale: 56 },
];

const imageAlt: Record<NonNullable<Seed["image"]>, string> = {
  tile: "Керемиди",
  membrane: "Ролка хидроизолация",
  sheet: "Ламарина",
  window: "Покривен прозорец",
  gutter: "Улук",
  board: "Плоскост",
};

export const mockProducts: Product[] = seeds.map((s, i) => {
  const onRequest = s.onRequest ?? s.retail === null;
  const images: ProductImage[] = s.image
    ? [
        { id: `${s.sku}-img-1`, url: `/mock/${s.image}.svg`, alt: imageAlt[s.image], sort_order: 0 },
        { id: `${s.sku}-img-2`, url: `/mock/${s.image}-detail.svg`, alt: `${imageAlt[s.image]} – детайл`, sort_order: 1 },
      ]
    : [];
  return {
    id: `p-${i + 1}`,
    sku: s.sku,
    name: s.name,
    slug: s.slug,
    description: s.description ?? null,
    category_id: s.category,
    brand_id: s.brand,
    unit: s.unit,
    unit_note: s.unitNote ?? null,
    dimensions: s.dimensions ?? null,
    thickness: s.thickness ?? null,
    color_ral: s.color ?? null,
    weight: s.weight ?? null,
    price_retail: onRequest ? null : s.retail,
    price_wholesale: onRequest ? null : (s.wholesale ?? null),
    price_on_request: onRequest,
    min_qty: s.minQty ?? 1,
    stock_status: s.stock ?? "in_stock",
    lead_time_text: s.leadTime ?? null,
    is_active: true,
    sort_order: i,
    images,
    files: s.pdf
      ? [
          { id: `${s.sku}-f1`, title: "Технически лист (PDF)", url: "#", sort_order: 0 },
          { id: `${s.sku}-f2`, title: "Декларация за експлоатационни показатели (PDF)", url: "#", sort_order: 1 },
        ]
      : [],
  };
});
