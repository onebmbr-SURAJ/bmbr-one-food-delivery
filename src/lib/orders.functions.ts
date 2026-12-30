import { createServerFn } from "@tanstack/react-start";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { placeOrderSchema, priceOrder } from "@/lib/order";

export type PlaceOrderResult =
  | { ok: true; orderNumber: number; total: number; itemCount: number }
  | { ok: false; error: string };

/** Public: customers order without an account. Prices come from the menu, not the request. */
export const placeOrder = createServerFn({ method: "POST" })
  .inputValidator((d) => placeOrderSchema.parse(d))
  .handler(async ({ data }): Promise<PlaceOrderResult> => {
    const priced = priceOrder(data.restaurantId, data.items);
    if (!priced) {
      return { ok: false, error: "Some items in your cart are no longer available." };
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin
      .from("orders")
      .insert({
        customer_name: data.name,
        phone: data.phone,
        address: data.address,
        delivery_area: data.area,
        restaurant_id: priced.restaurantId,
        restaurant_name: priced.restaurantName,
        items: priced.lines,
        item_count: priced.itemCount,
        total: priced.total,
      })
      .select("order_number")
      .single();

    if (error || !row) {
      console.error("placeOrder failed", error?.message);
      return { ok: false, error: "We couldn't place your order. Please try again." };
    }

    return {
      ok: true,
      orderNumber: row.order_number,
      total: priced.total,
      itemCount: priced.itemCount,
    };
  });

export type SavedOrder = {
  id: string;
  orderNumber: number;
  customerName: string;
  phone: string;
  address: string;
  deliveryArea: string;
  restaurantName: string;
  items: { name: string; qty: number; price: number; veg: boolean }[];
  itemCount: number;
  total: number;
  paymentMethod: string;
  createdAt: string;
};

export type OrdersResult = { allowed: boolean; orders: SavedOrder[]; totalCount: number };

function parseItems(value: unknown): SavedOrder["items"] {
  if (!Array.isArray(value)) return [];
  const out: SavedOrder["items"] = [];
  for (const entry of value) {
    if (typeof entry !== "object" || entry === null) continue;
    const { name, qty, price, veg } = entry as Record<string, unknown>;
    if (typeof name === "string" && typeof qty === "number" && typeof price === "number") {
      out.push({ name, qty, price, veg: veg === true });
    }
  }
  return out;
}

/** Admin only: the newest 100 orders. Row-level security also blocks everyone else. */
export const listOrders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<OrdersResult> => {
    const { data: isAdmin, error: roleError } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (roleError) throw new Error("Could not check access");
    if (!isAdmin) return { allowed: false, orders: [], totalCount: 0 };

    const { data, error, count } = await context.supabase
      .from("orders")
      .select(
        "id, order_number, customer_name, phone, address, delivery_area, restaurant_name, items, item_count, total, payment_method, created_at",
        { count: "exact" },
      )
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(100);
    if (error) throw new Error("Could not load orders");

    return {
      allowed: true,
      totalCount: count ?? data.length,
      orders: data.map((o) => ({
        id: o.id,
        orderNumber: o.order_number,
        customerName: o.customer_name,
        phone: o.phone,
        address: o.address,
        deliveryArea: o.delivery_area,
        restaurantName: o.restaurant_name,
        items: parseItems(o.items),
        itemCount: o.item_count,
        total: o.total,
        paymentMethod: o.payment_method,
        createdAt: o.created_at,
      })),
    };
  });
