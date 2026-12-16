// Domain types. Field names mirror the Supabase data model in PLAN.md section 10
// so the mock layer can later be swapped for real queries without touching the UI.

export type Category = {
  id: string;
  name: string;
  slug: string; // unique among siblings
  parent_id: string | null; // null = main category (shown in the header nav)
  description: string | null;
  image_url: string | null;
  is_active: boolean;
  sort_order: number;
};

export type CategoryNode = Category & {
  children: CategoryNode[];
  /** Slug chain from the root, e.g. ["keremidi", "bramac"]. */
  path: string[];
  depth: number;
};

export type Brand = {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
};

export type Unit = "pc" | "m2" | "m" | "roll" | "sheet" | "pack" | "kg";

export type StockStatus = "in_stock" | "on_order" | "out_of_stock";

export type ProductImage = {
  id: string;
  url: string;
  alt: string;
  sort_order: number;
};

export type ProductFile = {
  id: string;
  title: string;
  url: string;
  sort_order: number;
};

export type Product = {
  id: string;
  sku: string;
  name: string;
  slug: string;
  description: string | null;
  category_id: string;
  brand_id: string | null;
  unit: Unit;
  unit_note: string | null;
  dimensions: string | null;
  thickness: string | null;
  color_ral: string | null;
  weight: string | null;
  /** Retail price in EUR, VAT included. */
  price_retail: number | null;
  /** Wholesale price in EUR, VAT included. Only ever sent to company accounts. */
  price_wholesale: number | null;
  price_on_request: boolean;
  min_qty: number;
  stock_status: StockStatus;
  lead_time_text: string | null;
  is_active: boolean;
  sort_order: number;
  images: ProductImage[];
  files: ProductFile[];
};

/** What a guest or private customer may receive: no wholesale price. */
export type PublicProduct = Omit<Product, "price_wholesale">;

export type Viewer = "guest" | "individual" | "company";
