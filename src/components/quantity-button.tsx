import { Minus, Plus } from "lucide-react";

import { useCart } from "@/components/cart-context";

type Props = { restaurantId: string; itemId: string; name: string };

export function QuantityButton({ restaurantId, itemId, name }: Props) {
  const { cart, add, remove } = useCart();
  const qty = cart.items[itemId] ?? 0;

  if (qty === 0) {
    return (
      <button
        type="button"
        aria-label={`Add ${name} to cart`}
        onClick={() => add(restaurantId, itemId)}
        className="h-9 rounded-xl border border-primary/40 bg-card px-3 text-xs font-bold uppercase tracking-wide text-primary shadow-card transition-colors hover:bg-primary-soft active:scale-95"
      >
        Add to Cart
      </button>
    );
  }

  return (
    <div className="flex h-9 items-center rounded-xl bg-primary text-primary-foreground shadow-card">
      <button
        type="button"
        aria-label={`Remove one ${name}`}
        onClick={() => remove(itemId)}
        className="flex h-9 w-9 items-center justify-center rounded-l-xl transition-colors hover:bg-foreground/10"
      >
        <Minus className="size-4" />
      </button>
      <span aria-label={`${qty} in cart`} className="min-w-6 text-center text-sm font-bold tabular-nums">
        {qty}
      </span>
      <button
        type="button"
        aria-label={`Add one more ${name}`}
        onClick={() => add(restaurantId, itemId)}
        className="flex h-9 w-9 items-center justify-center rounded-r-xl transition-colors hover:bg-foreground/10"
      >
        <Plus className="size-4" />
      </button>
    </div>
  );
}
