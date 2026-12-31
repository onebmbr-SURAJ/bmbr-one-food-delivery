import { useMutation } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Banknote, CheckCircle2, Loader2, MapPin, ShoppingBag } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { useCart } from "@/components/cart-context";
import { QuantityButton } from "@/components/quantity-button";
import { VegMark } from "@/components/veg-mark";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatRupees, getRestaurant } from "@/lib/data";
import { orderSchema } from "@/lib/order";
import { placeOrder } from "@/lib/orders.functions";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout — BMBR ONE" },
      { name: "description", content: "Review your cart and place your order with cash on delivery." },
      { property: "og:title", content: "Checkout — BMBR ONE" },
      { property: "og:description", content: "Review your cart and place your order with cash on delivery." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Checkout,
});

type Placed = { orderNumber: number; total: number; itemCount: number; name: string; address: string };
type FieldErrors = { name?: string; phone?: string; address?: string };

function Checkout() {
  const { ready, cart, count, total, location, clear } = useCart();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [placed, setPlaced] = useState<Placed | null>(null);

  const clearError = (field: keyof FieldErrors) =>
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });

  const submitOrder = useServerFn(placeOrder);
  const mutation = useMutation({ mutationFn: submitOrder });

  const restaurant = cart.restaurantId ? getRestaurant(cart.restaurantId) : undefined;
  const lines = restaurant
    ? restaurant.menu.filter((m) => (cart.items[m.id] ?? 0) > 0)
    : [];

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!restaurant || mutation.isPending) return;

    const parsed = orderSchema.safeParse({ name, phone, address });
    if (!parsed.success) {
      const next: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if ((field === "name" || field === "phone" || field === "address") && !next[field]) {
          next[field] = issue.message;
        }
      }
      setErrors(next);
      return;
    }
    setErrors({});

    mutation.mutate(
      {
        data: {
          ...parsed.data,
          area: location,
          restaurantId: restaurant.id,
          items: Object.entries(cart.items).map(([id, qty]) => ({ id, qty })),
        },
      },
      {
        onSuccess: (result) => {
          if (!result.ok) {
            toast.error(result.error);
            return;
          }
          setPlaced({
            orderNumber: result.orderNumber,
            total: result.total,
            itemCount: result.itemCount,
            name: parsed.data.name,
            address: parsed.data.address,
          });
          clear();
          window.scrollTo({ top: 0 });
        },
        onError: () => toast.error("We couldn't place your order. Please try again."),
      },
    );
  };

  if (placed) {
    return (
      <div className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-6 py-10 text-center">
        <span className="flex size-20 items-center justify-center rounded-full bg-primary-soft">
          <CheckCircle2 className="size-11 text-primary" />
        </span>
        <h1 className="mt-5 text-2xl font-extrabold">Order placed!</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Thank you, {placed.name}. Your food is on its way.
        </p>
        <dl className="mt-6 w-full rounded-2xl border border-border bg-card p-4 text-left text-sm shadow-card">
          <div className="flex justify-between gap-4 py-1.5">
            <dt className="text-muted-foreground">Order number</dt>
            <dd className="font-bold">#{placed.orderNumber}</dd>
          </div>
          <div className="flex justify-between gap-4 py-1.5">
            <dt className="text-muted-foreground">Items</dt>
            <dd className="font-bold">{placed.itemCount}</dd>
          </div>
          <div className="flex justify-between gap-4 py-1.5">
            <dt className="text-muted-foreground">Pay on delivery</dt>
            <dd className="font-bold">{formatRupees(placed.total)}</dd>
          </div>
          <div className="mt-1.5 border-t border-dashed border-border pt-3">
            <dt className="text-muted-foreground">Delivering to</dt>
            <dd className="mt-1 break-words font-medium">{placed.address}</dd>
          </div>
        </dl>
        <Link
          to="/"
          className="mt-6 w-full rounded-2xl bg-gradient-primary px-5 py-3.5 text-sm font-bold text-primary-foreground shadow-float"
        >
          Order more food
        </Link>
      </div>
    );
  }

  if (ready && (count === 0 || !restaurant)) {
    return (
      <div className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-6 text-center">
        <span className="flex size-20 items-center justify-center rounded-full bg-primary-soft">
          <ShoppingBag className="size-10 text-primary" />
        </span>
        <h1 className="mt-5 text-xl font-extrabold">Your cart is empty</h1>
        <p className="mt-2 text-sm text-muted-foreground">Add something tasty to get started.</p>
        <Link
          to="/"
          className="mt-6 rounded-2xl bg-primary px-6 py-3 text-sm font-bold text-primary-foreground"
        >
          Browse restaurants
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-screen max-w-xl bg-background pb-10">
      <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-border bg-card/95 px-4 py-3 backdrop-blur-md">
        {restaurant ? (
          <Link
            to="/restaurant/$id"
            params={{ id: restaurant.id }}
            aria-label="Back to menu"
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted"
          >
            <ArrowLeft className="size-5" />
          </Link>
        ) : (
          <Link
            to="/"
            aria-label="Back to restaurants"
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted"
          >
            <ArrowLeft className="size-5" />
          </Link>
        )}
        <div className="min-w-0">
          <h1 className="text-lg font-extrabold leading-tight">Checkout</h1>
          {restaurant && (
            <p className="truncate text-xs text-muted-foreground">{restaurant.name}</p>
          )}
        </div>
      </header>

      <main className="space-y-5 px-4 pt-5">
        <section aria-labelledby="summary-heading" className="rounded-2xl border border-border bg-card p-4 shadow-card">
          <h2 id="summary-heading" className="text-base font-extrabold">
            Your order
          </h2>
          <ul className="mt-2 divide-y divide-border">
            {restaurant &&
              lines.map((item) => (
                <li key={item.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3">
                  <div className="flex min-w-0 items-start gap-2">
                    <VegMark veg={item.veg} className="mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold leading-snug">{item.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatRupees(item.price)} × {cart.items[item.id] ?? 0} ={" "}
                        <span className="font-semibold text-foreground">
                          {formatRupees(item.price * (cart.items[item.id] ?? 0))}
                        </span>
                      </p>
                    </div>
                  </div>
                  <QuantityButton restaurantId={restaurant.id} itemId={item.id} name={item.name} />
                </li>
              ))}
          </ul>
          <div className="mt-2 space-y-1.5 border-t border-dashed border-border pt-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">
                Item total ({count} {count === 1 ? "item" : "items"})
              </span>
              <span className="font-semibold">{formatRupees(total)}</span>
            </div>
            <div className="flex justify-between text-base font-extrabold">
              <span>To pay</span>
              <span data-testid="checkout-total">{formatRupees(total)}</span>
            </div>
          </div>
        </section>

        <form onSubmit={onSubmit} noValidate className="space-y-5">
          <section aria-labelledby="details-heading" className="rounded-2xl border border-border bg-card p-4 shadow-card">
            <h2 id="details-heading" className="text-base font-extrabold">
              Delivery details
            </h2>
            <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <MapPin className="size-3.5 text-primary" />
              Delivering in {location}
            </p>

            <div className="mt-4 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="name">Customer Name</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    clearError("name");
                  }}
                  autoComplete="name"
                  maxLength={80}
                  placeholder="e.g. Asha Rao"
                  aria-invalid={errors.name ? true : undefined}
                  aria-describedby={errors.name ? "name-error" : undefined}
                  className="h-11 rounded-xl"
                />
                {errors.name && (
                  <p id="name-error" className="text-xs font-medium text-destructive">
                    {errors.name}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="phone">Phone Number</Label>
                <div className="flex">
                  <span className="flex h-11 items-center rounded-l-xl border border-r-0 border-input bg-muted px-3 text-sm font-semibold text-muted-foreground">
                    +91
                  </span>
                  <Input
                    id="phone"
                    value={phone}
                    onChange={(e) => {
                    setPhone(e.target.value.replace(/\D/g, "").slice(0, 10));
                    clearError("phone");
                  }}
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    placeholder="10-digit mobile number"
                    aria-invalid={errors.phone ? true : undefined}
                    aria-describedby={errors.phone ? "phone-error" : undefined}
                    className="h-11 rounded-l-none rounded-r-xl"
                  />
                </div>
                {errors.phone && (
                  <p id="phone-error" className="text-xs font-medium text-destructive">
                    {errors.phone}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="address">Full Address</Label>
                <Textarea
                  id="address"
                  value={address}
                  onChange={(e) => {
                    setAddress(e.target.value);
                    clearError("address");
                  }}
                  autoComplete="street-address"
                  maxLength={300}
                  rows={3}
                  placeholder="House / flat no., street, landmark, pincode"
                  aria-invalid={errors.address ? true : undefined}
                  aria-describedby={errors.address ? "address-error" : undefined}
                  className="rounded-xl"
                />
                {errors.address && (
                  <p id="address-error" className="text-xs font-medium text-destructive">
                    {errors.address}
                  </p>
                )}
              </div>
            </div>
          </section>

          <div className="flex items-center gap-3 rounded-2xl bg-primary-soft p-4 text-sm">
            <Banknote className="size-6 shrink-0 text-primary" />
            <p className="font-medium">
              Pay <span className="font-extrabold">{formatRupees(total)}</span> in cash when your
              order arrives.
            </p>
          </div>

          <button
            type="submit"
            disabled={mutation.isPending || !ready}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-primary px-5 py-4 text-base font-extrabold text-primary-foreground shadow-float transition-transform active:scale-[0.99] disabled:opacity-70"
          >
            {mutation.isPending && <Loader2 className="size-5 animate-spin" />}
            Place Order (Cash on Delivery)
          </button>
        </form>
      </main>
    </div>
  );
}
