import { Link, createFileRoute } from "@tanstack/react-router";
import { Clock, MapPin, Search, Star, X } from "lucide-react";
import { useState } from "react";

import { useCart } from "@/components/cart-context";
import { Logo } from "@/components/logo";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CATEGORIES, LOCATIONS, filterRestaurants, formatRupees } from "@/lib/data";
import { cn } from "@/lib/utils";

type HomeSearch = { q?: string; cat?: string };

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): HomeSearch => {
    const out: HomeSearch = {};
    const q = search["q"];
    const cat = search["cat"];
    if (typeof q === "string" && q) out.q = q.slice(0, 60);
    if (typeof cat === "string" && cat) out.cat = cat;
    return out;
  },
  head: () => ({
    meta: [
      { title: "BMBR ONE — Food delivery from restaurants near you" },
      {
        name: "description",
        content:
          "Order biryani, pizza, burgers, thalis, Chinese and desserts from popular restaurants near you. Pay cash on delivery.",
      },
      { property: "og:title", content: "BMBR ONE — Food delivery from restaurants near you" },
      {
        property: "og:description",
        content: "Order from popular restaurants near you and pay cash on delivery.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function Home() {
  const { q, cat } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { location, setLocation, count, ready } = useCart();
  const [query, setQuery] = useState(q ?? "");

  const activeCat = CATEGORIES.some((c) => c.id === cat) ? cat : undefined;
  const restaurants = filterRestaurants(query, activeCat);

  const update = (nextQuery: string, nextCat: string | undefined) => {
    const search: HomeSearch = {};
    if (nextQuery.trim()) search.q = nextQuery;
    if (nextCat) search.cat = nextCat;
    void navigate({ to: ".", search, replace: true });
  };

  const activeCatName = CATEGORIES.find((c) => c.id === activeCat)?.name;

  return (
    <div
      data-ready={ready ? "true" : undefined}
      className={cn("mx-auto min-h-screen max-w-xl bg-background", count > 0 ? "pb-28" : "pb-10")}
    >
      <header className="sticky top-0 z-30 border-b border-border bg-card/95 px-4 pb-3 pt-3 backdrop-blur-md">
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
          <Link to="/" aria-label="BMBR ONE home">
            <Logo />
          </Link>
          <div className="flex min-w-0 justify-end">
            <Select value={location} onValueChange={setLocation}>
              <SelectTrigger
                aria-label="Delivery location"
                className="h-auto w-auto max-w-full gap-1.5 rounded-full border-0 bg-primary-soft px-3 py-1.5 text-left shadow-none"
              >
                <MapPin className="size-4 shrink-0 text-primary" />
                <span className="min-w-0 leading-tight">
                  <span className="block text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Deliver to
                  </span>
                  <span className="block truncate text-xs font-bold text-foreground">
                    <SelectValue />
                  </span>
                </span>
              </SelectTrigger>
              <SelectContent align="end">
                {LOCATIONS.map((loc) => (
                  <SelectItem key={loc} value={loc}>
                    {loc}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="relative mt-3">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-primary" />
          <input
            type="search"
            value={query}
            maxLength={60}
            onChange={(e) => {
              setQuery(e.target.value);
              update(e.target.value, activeCat);
            }}
            placeholder="Search for food or restaurants"
            aria-label="Search for food or restaurants"
            className="h-12 w-full rounded-2xl border border-input bg-card pl-10 pr-10 text-sm font-medium shadow-card outline-hidden placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-ring/25 [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setQuery("");
                update("", activeCat);
              }}
              className="absolute right-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
      </header>

      <main>
        <section aria-labelledby="categories-heading" className="pt-5">
          <h2 id="categories-heading" className="px-4 text-base font-extrabold">
            What's on your mind?
          </h2>
          <div className="no-scrollbar mt-3 flex gap-4 overflow-x-auto px-4 pb-2">
            {CATEGORIES.map((c, i) => {
              const active = c.id === activeCat;
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => update(query, active ? undefined : c.id)}
                  className="group flex w-[72px] shrink-0 flex-col items-center gap-1.5"
                >
                  <span
                    className={cn(
                      "block size-[72px] overflow-hidden rounded-full border-2 bg-card transition-all",
                      active
                        ? "border-primary ring-3 ring-primary/25"
                        : "border-transparent group-hover:border-primary/40",
                    )}
                  >
                    <img
                      src={c.image}
                      alt=""
                      width={144}
                      height={144}
                      loading={i < 5 ? "eager" : "lazy"}
                      className="size-full scale-110 object-cover"
                    />
                  </span>
                  <span
                    className={cn(
                      "text-xs font-semibold",
                      active ? "text-primary" : "text-foreground",
                    )}
                  >
                    {c.name}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="restaurants-heading" className="px-4 pt-5">
          <div className="flex items-baseline justify-between gap-3">
            <h1 id="restaurants-heading" className="text-lg font-extrabold">
              {activeCatName ? `${activeCatName} near you` : "Popular restaurants"}
            </h1>
            <span className="shrink-0 text-xs font-medium text-muted-foreground">
              {restaurants.length} {restaurants.length === 1 ? "place" : "places"}
            </span>
          </div>

          {restaurants.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-border bg-card p-8 text-center">
              <p className="font-bold">Nothing found</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Try another dish or restaurant name.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  update("", undefined);
                }}
                className="mt-4 rounded-xl bg-primary px-4 py-2 text-sm font-bold text-primary-foreground"
              >
                Show all restaurants
              </button>
            </div>
          ) : (
            <ul className="mt-3 grid gap-4">
              {restaurants.map((r, i) => (
                <li key={r.id}>
                  <Link
                    to="/restaurant/$id"
                    params={{ id: r.id }}
                    className="block overflow-hidden rounded-2xl border border-border bg-card shadow-card transition-transform active:scale-[0.99]"
                  >
                    <div className="relative aspect-[16/9] bg-muted">
                      <img
                        src={r.image}
                        alt={`Food from ${r.name}`}
                        width={1080}
                        height={720}
                        loading={i === 0 ? "eager" : "lazy"}
                        fetchPriority={i === 0 ? "high" : "auto"}
                        className="size-full object-cover"
                      />
                      {r.offer && (
                        <span className="absolute bottom-3 left-0 rounded-r-lg bg-gradient-primary px-3 py-1 text-xs font-bold text-primary-foreground">
                          {r.offer}
                        </span>
                      )}
                      <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-card/95 px-2.5 py-1 text-xs font-bold text-foreground">
                        <Clock className="size-3.5 text-primary" />
                        {r.deliveryMins} min
                      </span>
                    </div>
                    <div className="p-3.5">
                      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                        <h3 className="truncate text-base font-extrabold">{r.name}</h3>
                        <span
                          aria-label={`Rated ${r.rating} out of 5`}
                          className="flex shrink-0 items-center gap-1 rounded-lg bg-rating px-2 py-0.5 text-xs font-bold text-primary-foreground"
                        >
                          {r.rating.toFixed(1)}
                          <Star className="size-3 fill-current" />
                        </span>
                      </div>
                      <div className="mt-1 grid grid-cols-[minmax(0,1fr)_auto] gap-3 text-sm text-muted-foreground">
                        <span className="truncate">{r.cuisines}</span>
                        <span className="shrink-0 font-medium">
                          {formatRupees(r.priceForTwo)} for two
                        </span>
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <p className="px-4 pt-8 text-center text-xs text-muted-foreground">
          Restaurant owner?{" "}
          <Link to="/orders" className="font-bold text-primary underline-offset-2 hover:underline">
            View orders
          </Link>
        </p>
      </main>
    </div>
  );
}
