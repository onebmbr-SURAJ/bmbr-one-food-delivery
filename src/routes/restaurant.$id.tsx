import { Link, createFileRoute, notFound, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { ArrowLeft, Clock, Star } from "lucide-react";

import { useCart } from "@/components/cart-context";
import { QuantityButton } from "@/components/quantity-button";
import { VegMark } from "@/components/veg-mark";
import { formatRupees, getRestaurant } from "@/lib/data";
import { cn } from "@/lib/utils";

type MenuSearch = { diet?: string };

const FILTERS = [
  { id: undefined, label: "All" },
  { id: "veg", label: "Veg" },
  { id: "nonveg", label: "Non-Veg" },
] as const;

export const Route = createFileRoute("/restaurant/$id")({
  validateSearch: (search: Record<string, unknown>): MenuSearch => {
    const diet = search["diet"];
    return typeof diet === "string" && diet ? { diet } : {};
  },
  loader: ({ params }) => {
    const restaurant = getRestaurant(params.id);
    if (!restaurant) throw notFound();
    return restaurant;
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Restaurant — BMBR ONE" }, { name: "robots", content: "noindex" }] };
    }
    const title = `${loaderData.name} menu — BMBR ONE`;
    const description = `Order ${loaderData.cuisines} from ${loaderData.name}. Delivered in about ${loaderData.deliveryMins} minutes, cash on delivery.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: RestaurantPage,
  notFoundComponent: RestaurantNotFound,
  errorComponent: RestaurantError,
});

function RestaurantNotFound() {
  return (
    <div className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-6 text-center">
      <h1 className="text-xl font-extrabold">Restaurant not found</h1>
      <p className="mt-2 text-sm text-muted-foreground">It may have closed or moved.</p>
      <Link to="/" className="mt-5 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground">
        Browse restaurants
      </Link>
    </div>
  );
}

function RestaurantError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-6 text-center">
      <h1 className="text-xl font-extrabold">This menu didn't load</h1>
      <button
        type="button"
        onClick={() => {
          void router.invalidate();
          reset();
        }}
        className="mt-5 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground"
      >
        Try again
      </button>
    </div>
  );
}

function RestaurantPage() {
  const restaurant = Route.useLoaderData();
  const { diet } = Route.useSearch();
  const { count } = useCart();

  const active = diet === "veg" || diet === "nonveg" ? diet : undefined;
  const items = restaurant.menu.filter((m) =>
    active === "veg" ? m.veg : active === "nonveg" ? !m.veg : true,
  );

  return (
    <div className={cn("mx-auto min-h-screen max-w-xl bg-background", count > 0 ? "pb-28" : "pb-10")}>
      <div className="relative aspect-[16/10] bg-muted">
        <img
          src={restaurant.image}
          alt={`Food from ${restaurant.name}`}
          width={1080}
          height={720}
          fetchPriority="high"
          className="size-full object-cover"
        />
        <Link
          to="/"
          aria-label="Back to restaurants"
          className="absolute left-3 top-3 flex size-10 items-center justify-center rounded-full bg-card/95 text-foreground shadow-card"
        >
          <ArrowLeft className="size-5" />
        </Link>
      </div>

      <div className="relative -mt-6 rounded-t-3xl bg-background px-4 pt-5">
        <div className="rounded-2xl border border-border bg-card p-4 shadow-card">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
            <div className="min-w-0">
              <h1 className="text-xl font-extrabold leading-tight">{restaurant.name}</h1>
              <p className="mt-1 text-sm text-muted-foreground">{restaurant.cuisines}</p>
            </div>
            <span
              aria-label={`Rated ${restaurant.rating} out of 5`}
              className="flex shrink-0 items-center gap-1 rounded-lg bg-rating px-2 py-1 text-sm font-bold text-primary-foreground"
            >
              {restaurant.rating.toFixed(1)}
              <Star className="size-3.5 fill-current" />
            </span>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-dashed border-border pt-3 text-sm font-medium">
            <span className="flex items-center gap-1.5">
              <Clock className="size-4 text-primary" />
              {restaurant.deliveryMins} min
            </span>
            <span>{formatRupees(restaurant.priceForTwo)} for two</span>
            <span className="text-muted-foreground">{restaurant.area}</span>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <h2 className="text-base font-extrabold">Menu</h2>
          <div role="group" aria-label="Filter menu" className="flex gap-2">
            {FILTERS.map((f) => {
              const selected = f.id === active;
              return (
                <Link
                  key={f.label}
                  to="/restaurant/$id"
                  params={{ id: restaurant.id }}
                  search={f.id ? { diet: f.id } : {}}
                  replace
                  resetScroll={false}
                  aria-current={selected ? "true" : undefined}
                  className={cn(
                    "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors",
                    selected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-foreground hover:border-primary/50",
                  )}
                >
                  {f.id && (
                    <span
                      aria-hidden
                      className={cn(
                        "size-2 rounded-full",
                        selected ? "bg-primary-foreground" : f.id === "veg" ? "bg-veg" : "bg-nonveg",
                      )}
                    />
                  )}
                  {f.label}
                </Link>
              );
            })}
          </div>
        </div>

        {items.length === 0 ? (
          <p className="mt-6 rounded-2xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
            No {active === "veg" ? "veg" : "non-veg"} dishes on this menu.
          </p>
        ) : (
          <ul className="mt-2 divide-y divide-border">
            {items.map((item) => (
              <li key={item.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <VegMark veg={item.veg} />
                    {item.bestseller && (
                      <span className="rounded-md bg-primary-soft px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-secondary-foreground">
                        Bestseller
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1.5 text-[15px] font-bold leading-snug">{item.name}</h3>
                  <p className="mt-0.5 text-sm font-bold">{formatRupees(item.price)}</p>
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{item.description}</p>
                </div>
                <div className="shrink-0">
                  <QuantityButton restaurantId={restaurant.id} itemId={item.id} name={item.name} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
