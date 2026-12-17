export type OrderStatus = "new" | "confirmed" | "ready" | "completed" | "cancelled";
export type DeliveryMethod = "pickup" | "delivery";
export type CustomerType = "guest" | "individual" | "company";

export const ORDER_STATUSES: OrderStatus[] = ["new", "confirmed", "ready", "completed", "cancelled"];

export const statusLabel: Record<OrderStatus, string> = {
  new: "Нова",
  confirmed: "Потвърдена",
  ready: "Готова",
  completed: "Завършена",
  cancelled: "Отказана",
};

/** What the customer reads in e-mails and on the profile page. */
export const statusText: Record<OrderStatus, string> = {
  new: "Получихме поръчката и ще се свържем с вас за потвърждение.",
  confirmed: "Поръчката е потвърдена.",
  ready: "Поръчката е готова за вземане от склада или за изпращане.",
  completed: "Поръчката е завършена. Благодарим ви!",
  cancelled: "Поръчката е отказана.",
};

export const statusTone: Record<OrderStatus, string> = {
  new: "bg-accent text-navy",
  confirmed: "bg-navy text-white",
  ready: "bg-ok text-white",
  completed: "bg-surface text-ink border border-line",
  cancelled: "bg-surface text-bad border border-line",
};

export const deliveryLabel: Record<DeliveryMethod, string> = {
  pickup: "Вземане от склада",
  delivery: "Доставка до адрес",
};

export const customerTypeLabel: Record<CustomerType, string> = {
  guest: "Гост",
  individual: "Частно лице",
  company: "Фирма",
};

export type OrderItem = {
  id: string;
  product_id: string | null;
  sku_snapshot: string;
  name_snapshot: string;
  unit: string;
  qty: number;
  unit_price: number | null;
  price_kind: "retail" | "wholesale" | null;
  line_total: number | null;
};

export type Order = {
  id: string;
  number: string;
  user_id: string | null;
  customer_type: CustomerType;
  status: OrderStatus;
  contact_name: string;
  contact_phone: string;
  contact_email: string;
  company_name: string | null;
  eik: string | null;
  delivery_method: DeliveryMethod;
  delivery_address: string | null;
  note: string | null;
  admin_note: string | null;
  total_estimate: number | null;
  has_on_request: boolean;
  created_at: string;
  items: OrderItem[];
};

export const ORDER_SELECT = "*, items:order_items(*)";

/** What a customer may read of their own orders (no admin_note, see supabase/schema.sql). */
export const CUSTOMER_ORDER_SELECT = "id, number, user_id, customer_type, status, contact_name, contact_phone, contact_email, company_name, eik, delivery_method, delivery_address, note, total_estimate, has_on_request, created_at, items:order_items(*)";

/** numeric columns arrive as strings from PostgREST. */
export function normalizeOrder(row: Record<string, unknown>): Order {
  const num = (v: unknown) => (v === null || v === undefined ? null : Number(v));
  const items = ((row.items as Record<string, unknown>[]) ?? [])
    .map((i) => ({ ...i, qty: Number(i.qty), unit_price: num(i.unit_price), line_total: num(i.line_total) }) as OrderItem & { sort_order?: number })
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  const order = row as unknown as Order;
  return { ...order, admin_note: order.admin_note ?? null, total_estimate: num(row.total_estimate), items };
}

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("bg-BG", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Sofia" }).format(new Date(iso));
