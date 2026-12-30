import { Link, useLocation } from "@tanstack/react-router";
import { ChevronRight, ShoppingBag } from "lucide-react";

import { useCart } from "@/components/cart-context";
import { formatRupees } from "@/lib/data";

export function CartBar() {
  const { count, total } = useCart();
  const pathname = useLocation({ select: (l) => l.pathname });

  if (count === 0 || pathname.startsWith("/checkout")) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <Link
        to="/checkout"
        aria-label={`View cart, ${count} ${count === 1 ? "item" : "items"}, ${formatRupees(total)}`}
        className="pointer-events-auto mx-auto flex max-w-xl items-center justify-between gap-3 rounded-2xl bg-gradient-primary px-4 py-3 text-primary-foreground shadow-float transition-transform active:scale-[0.98]"
      >
        <span className="flex min-w-0 items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-foreground/20">
            <ShoppingBag className="size-5" />
          </span>
          <span className="min-w-0 leading-tight">
            <span className="block text-sm font-bold">
              {count} {count === 1 ? "item" : "items"} | {formatRupees(total)}
            </span>
            <span className="block text-xs opacity-90">Cash on Delivery</span>
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-1 text-sm font-bold">
          View Cart <ChevronRight className="size-4" />
        </span>
      </Link>
    </div>
  );
}
