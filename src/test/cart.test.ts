import { describe, expect, it } from "vitest";

import { EMPTY_CART, addItem, cartCount, cartTotal, removeItem } from "@/lib/cart";

const prices: Record<string, number> = { a: 279, b: 99 };
const priceOf = (id: string) => prices[id] ?? 0;

describe("cart", () => {
  it("shows total items and total price across everything added", () => {
    let cart = addItem(EMPTY_CART, "r1", "a");
    cart = addItem(cart, "r1", "a");
    cart = addItem(cart, "r1", "b");

    expect(cartCount(cart)).toBe(3);
    expect(cartTotal(cart, priceOf)).toBe(279 * 2 + 99);
  });

  it("lowers the count and total when an item is removed", () => {
    let cart = addItem(addItem(EMPTY_CART, "r1", "a"), "r1", "b");
    cart = removeItem(cart, "a");

    expect(cartCount(cart)).toBe(1);
    expect(cartTotal(cart, priceOf)).toBe(99);
    expect(removeItem(cart, "b")).toEqual(EMPTY_CART);
  });
});
