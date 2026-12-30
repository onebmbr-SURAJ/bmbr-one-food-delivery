import { queryOptions, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { Link, createFileRoute, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { LogOut, MapPin, Phone, RefreshCw } from "lucide-react";

import { Logo } from "@/components/logo";
import { VegMark } from "@/components/veg-mark";
import { supabase } from "@/integrations/supabase/client";
import { formatRupees } from "@/lib/data";
import { listOrders } from "@/lib/orders.functions";

const ordersQuery = queryOptions({
  queryKey: ["orders"],
  queryFn: () => listOrders(),
});

export const Route = createFileRoute("/_authenticated/orders")({
  loader: ({ context }) => context.queryClient.ensureQueryData(ordersQuery),
  head: () => ({
    meta: [
      { title: "Orders — BMBR ONE" },
      { name: "description", content: "Orders placed by BMBR ONE customers." },
      { property: "og:title", content: "Orders — BMBR ONE" },
      { property: "og:description", content: "Orders placed by BMBR ONE customers." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: OrdersPage,
  errorComponent: OrdersError,
  notFoundComponent: () => (
    <div className="mx-auto max-w-xl px-6 py-16 text-center text-sm text-muted-foreground">
      Page not found.
    </div>
  ),
});

function OrdersError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-6 text-center">
      <h1 className="text-xl font-extrabold">Orders didn't load</h1>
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

const dateFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
});

function OrdersPage() {
  const { data, refetch, isFetching } = useSuspenseQuery(ordersQuery);
  const { user } = Route.useRouteContext();
  const queryClient = useQueryClient();
  const navigate = Route.useNavigate();

  const signOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    void navigate({ to: "/auth", replace: true });
  };

  return (
    <div className="mx-auto min-h-screen max-w-xl bg-background pb-10">
      <header className="sticky top-0 z-30 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border bg-card/95 px-4 py-3 backdrop-blur-md">
        <Link to="/" aria-label="BMBR ONE home" className="min-w-0">
          <Logo />
        </Link>
        <button
          type="button"
          onClick={() => void signOut()}
          className="flex shrink-0 items-center gap-1.5 rounded-full bg-muted px-3 py-2 text-xs font-bold"
        >
          <LogOut className="size-3.5" /> Sign out
        </button>
      </header>

      <main className="px-4 pt-5">
        {!data.allowed ? (
          <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center">
            <h1 className="text-lg font-extrabold">No access to orders</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {user.email ?? "This account"} isn't the owner account for BMBR ONE.
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-end justify-between gap-3">
              <div>
                <h1 className="text-xl font-extrabold">Orders</h1>
                <p className="text-xs text-muted-foreground">
                  {data.totalCount === 0
                    ? "Newest first"
                    : data.totalCount > data.orders.length
                      ? `Showing the newest ${data.orders.length} of ${data.totalCount}`
                      : `${data.totalCount} ${data.totalCount === 1 ? "order" : "orders"}, newest first`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void refetch()}
                disabled={isFetching}
                className="flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-2 text-xs font-bold disabled:opacity-60"
              >
                <RefreshCw className={isFetching ? "size-3.5 animate-spin" : "size-3.5"} /> Refresh
              </button>
            </div>

            {data.orders.length === 0 ? (
              <p className="mt-6 rounded-2xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
                No orders yet. New orders will show up here.
              </p>
            ) : (
              <ul className="mt-4 grid gap-4">
                {data.orders.map((o) => (
                  <li key={o.id} className="rounded-2xl border border-border bg-card p-4 shadow-card">
                    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-extrabold">
                          #{o.orderNumber} · {o.customerName}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {o.restaurantName} · {dateFormat.format(new Date(o.createdAt))}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-base font-extrabold text-primary">{formatRupees(o.total)}</p>
                        <p className="text-[11px] font-medium text-muted-foreground">{o.paymentMethod}</p>
                      </div>
                    </div>
                    <ul className="mt-3 space-y-1.5 border-t border-dashed border-border pt-3 text-sm">
                      {o.items.map((item, i) => (
                        <li key={i} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2">
                          <VegMark veg={item.veg} />
                          <span className="min-w-0 truncate">
                            {item.qty} × {item.name}
                          </span>
                          <span className="font-medium">{formatRupees(item.price * item.qty)}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-3 space-y-1.5 border-t border-dashed border-border pt-3 text-sm">
                      <a href={`tel:+91${o.phone}`} className="flex items-center gap-2 font-semibold text-primary">
                        <Phone className="size-4 shrink-0" /> +91 {o.phone}
                      </a>
                      <p className="flex items-start gap-2">
                        <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                        <span className="min-w-0 break-words">
                          {o.address}
                          <span className="block text-xs text-muted-foreground">{o.deliveryArea}</span>
                        </span>
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </main>
    </div>
  );
}
