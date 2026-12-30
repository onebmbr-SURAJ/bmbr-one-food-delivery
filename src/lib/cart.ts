export type Cart = {
  restaurantId: string | null;
  items: Record<string, number>;
};

export const EMPTY_CART: Cart = { restaurantId: null, items: {} };

/** Adds one of an item. A cart holds one restaurant's items: adding from another starts a new cart. */
export function addItem(cart: Cart, restaurantId: string, itemId: string): Cart {
  const base = cart.restaurantId === restaurantId ? cart.items : {};
  return { restaurantId, items: { ...base, [itemId]: (base[itemId] ?? 0) + 1 } };
}

export function removeItem(cart: Cart, itemId: string): Cart {
  const qty = cart.items[itemId] ?? 0;
  if (qty === 0) return cart;
  const items = { ...cart.items };
  if (qty <= 1) delete items[itemId];
  else items[itemId] = qty - 1;
  return Object.keys(items).length === 0 ? EMPTY_CART : { restaurantId: cart.restaurantId, items };
}

export function cartCount(cart: Cart): number {
  return Object.values(cart.items).reduce((sum, qty) => sum + qty, 0);
}

export function cartTotal(cart: Cart, priceOf: (itemId: string) => number): number {
  return Object.entries(cart.items).reduce((sum, [id, qty]) => sum + priceOf(id) * qty, 0);
}
