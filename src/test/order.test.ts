import { describe, expect, it } from "vitest";

import { orderSchema, priceOrder } from "@/lib/order";

describe("placing an order", () => {
  it("totals the order from menu prices in rupees", () => {
    const order = priceOrder("nawab-biryani-house", [
      { id: "nb-1", qty: 2 },
      { id: "nb-7", qty: 1 },
    ]);

    expect(order?.itemCount).toBe(3);
    expect(order?.total).toBe(279 * 2 + 99);
  });

  it("rejects items that are not on the restaurant's menu", () => {
    expect(priceOrder("nawab-biryani-house", [{ id: "pj-1", qty: 1 }])).toBeNull();
    expect(priceOrder("no-such-place", [{ id: "nb-1", qty: 1 }])).toBeNull();
  });

  it("needs a name, a 10-digit mobile number and a full address", () => {
    const good = { name: "Asha Rao", phone: "9876543210", address: "12, 4th Cross, Koramangala" };

    expect(orderSchema.safeParse(good).success).toBe(true);
    expect(orderSchema.safeParse({ ...good, name: "" }).success).toBe(false);
    expect(orderSchema.safeParse({ ...good, phone: "12345" }).success).toBe(false);
    expect(orderSchema.safeParse({ ...good, address: "home" }).success).toBe(false);
  });
});
