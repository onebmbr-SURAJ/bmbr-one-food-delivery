import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { EMPTY_CART, addItem, cartCount, cartTotal, removeItem, type Cart } from "@/lib/cart";
import { DEFAULT_LOCATION, LOCATIONS, priceOf } from "@/lib/data";

type CartContextValue = {
  ready: boolean;
  cart: Cart;
  count: number;
  total: number;
  location: string;
  setLocation: (location: string) => void;
  add: (restaurantId: string, itemId: string) => void;
  remove: (itemId: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

const CART_KEY = "bmbr-one-cart";
const LOCATION_KEY = "bmbr-one-location";

function readCart(): Cart {
  try {
    const raw = window.localStorage.getItem(CART_KEY);
    if (!raw) return EMPTY_CART;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return EMPTY_CART;
    const { restaurantId, items } = parsed as { restaurantId?: unknown; items?: unknown };
    if (typeof restaurantId !== "string" || typeof items !== "object" || items === null) {
      return EMPTY_CART;
    }
    const clean: Record<string, number> = {};
    for (const [id, qty] of Object.entries(items)) {
      if (typeof qty === "number" && Number.isInteger(qty) && qty > 0 && priceOf(id) > 0) {
        clean[id] = qty;
      }
    }
    return Object.keys(clean).length > 0 ? { restaurantId, items: clean } : EMPTY_CART;
  } catch {
    return EMPTY_CART;
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [cart, setCart] = useState<Cart>(EMPTY_CART);
  const [location, setLocationState] = useState(DEFAULT_LOCATION);

  useEffect(() => {
    setCart(readCart());
    try {
      const saved = window.localStorage.getItem(LOCATION_KEY);
      if (saved && LOCATIONS.includes(saved)) setLocationState(saved);
    } catch {
      // Storage unavailable: keep the defaults.
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
      window.localStorage.setItem(LOCATION_KEY, location);
    } catch {
      // Storage unavailable: the cart lives for this visit only.
    }
  }, [ready, cart, location]);

  const add = useCallback((restaurantId: string, itemId: string) => {
    setCart((prev) => addItem(prev, restaurantId, itemId));
  }, []);
  const remove = useCallback((itemId: string) => {
    setCart((prev) => removeItem(prev, itemId));
  }, []);
  const clear = useCallback(() => setCart(EMPTY_CART), []);
  const setLocation = useCallback((next: string) => setLocationState(next), []);

  const value = useMemo<CartContextValue>(
    () => ({
      ready,
      cart,
      count: cartCount(cart),
      total: cartTotal(cart, priceOf),
      location,
      setLocation,
      add,
      remove,
      clear,
    }),
    [ready, cart, location, setLocation, add, remove, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
