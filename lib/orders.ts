import "server-only";
import { getSessionClient, getSessionUser } from "@/lib/supabase/session";
import { normalizeOrder, CUSTOMER_ORDER_SELECT, type Order } from "./order-status";

/** The signed-in customer's orders, newest first (RLS: own rows only). */
export async function getMyOrders(): Promise<Order[]> {
  const user = await getSessionUser();
  if (!user) return [];
  const supabase = await getSessionClient();
  const { data, error } = await supabase
    .from("orders")
    .select(CUSTOMER_ORDER_SELECT)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw new Error(`Orders load failed: ${error.message}`);
  return (data ?? []).map(normalizeOrder);
}
