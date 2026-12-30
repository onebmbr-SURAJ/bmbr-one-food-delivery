import { z } from "zod";

import { LOCATIONS, getRestaurant } from "@/lib/data";

export const orderSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { message: "Please enter your name" })
    .max(80, { message: "Name must be under 80 characters" }),
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, { message: "Enter a valid 10-digit mobile number" }),
  address: z
    .string()
    .trim()
    .min(10, { message: "Please enter your full address" })
    .max(300, { message: "Address must be under 300 characters" }),
});

export type OrderDetails = z.infer<typeof orderSchema>;

export const placeOrderSchema = orderSchema.extend({
  area: z.string().refine((v) => LOCATIONS.includes(v), { message: "Choose a delivery location" }),
  restaurantId: z.string().min(1).max(80),
  items: z
    .array(z.object({ id: z.string().min(1).max(40), qty: z.number().int().min(1).max(50) }))
    .min(1, { message: "Your cart is empty" })
    .max(50),
});

export type PlaceOrderInput = z.infer<typeof placeOrderSchema>;

export type OrderLine = { id: string; name: string; qty: number; price: number; veg: boolean };

export type PricedOrder = {
  restaurantId: string;
  restaurantName: string;
  lines: OrderLine[];
  itemCount: number;
  total: number;
};

/** Prices an order from the menu, never from what the browser sent. Null when an item is not on that menu. */
export function priceOrder(
  restaurantId: string,
  items: { id: string; qty: number }[],
): PricedOrder | null {
  const restaurant = getRestaurant(restaurantId);
  if (!restaurant || items.length === 0) return null;

  const quantities = new Map<string, number>();
  for (const { id, qty } of items) quantities.set(id, (quantities.get(id) ?? 0) + qty);

  const lines: OrderLine[] = [];
  for (const [id, qty] of quantities) {
    const item = restaurant.menu.find((m) => m.id === id);
    if (!item) return null;
    lines.push({ id, name: item.name, qty, price: item.price, veg: item.veg });
  }

  return {
    restaurantId: restaurant.id,
    restaurantName: restaurant.name,
    lines,
    itemCount: lines.reduce((sum, l) => sum + l.qty, 0),
    total: lines.reduce((sum, l) => sum + l.price * l.qty, 0),
  };
}
