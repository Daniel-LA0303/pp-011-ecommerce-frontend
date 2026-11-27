"use client";

import Spinner from "@/shared/components/spinner";
import { useEffect, useState } from "react";


// Move to orders interfaces file later (features/orders)
const filters = ["All", "Processing", "Shipped", "Delivered", "Cancelled"] as const;
type OrderStatus = Exclude<(typeof filters)[number], "All">;

interface OrderItem {
  productId: string;
  name: string;
  image: string | null;
  price: number;
  qty: number;
}

interface Order {
  orderId: string;
  number: string;
  placedAt: string;
  total: number;
  status: OrderStatus;
  step: number; // timeline progress: 0 = Ordered ... 4 = Delivered (-1 = no timeline)
  carrier: string;
  tracking: string;
  estimatedDelivery: string;
  shippingAddress: string;
  paymentSummary: string;
  items: OrderItem[];
}

/* ============================================================
   FAKE BACKEND
   Replace with a real fetch later (features/orders/api).
   The backend would filter by status and paginate; here we fake both.
   ============================================================ */
const catalog = [
  { productId: "a1f0c6de-0001-4b1a-9a10-111111111111", name: "Field Chrono 38", image: "/products/watch.jpg", price: 280 },
  { productId: "a1f0c6de-0002-4b1a-9a10-222222222222", name: "Monolith Desk Speaker", image: "/products/speaker.jpg", price: 289 },
  { productId: "a1f0c6de-0006-4b1a-9a10-666666666666", name: "Stone Catchall", image: "/products/catchall.jpg", price: 68 },
  { productId: "a1f0c6de-0004-4b1a-9a10-444444444444", name: "Opal Table Lamp", image: "/products/lamp.jpg", price: 195 },
  { productId: "a1f0c6de-0003-4b1a-9a10-333333333333", name: "Canvas Weekender Tote", image: "/products/tote.jpg", price: 215 },
  { productId: "a1f0c6de-0005-4b1a-9a10-555555555555", name: "Gooseneck Kettle", image: "/products/kettle.jpg", price: 145 },
];

const statusCycle: OrderStatus[] = ["Processing", "Shipped", "Delivered", "Delivered", "Cancelled"];
const stepByStatus = { Processing: 1, Shipped: 2, Delivered: 4, Cancelled: -1 };

// 23 fake orders so pagination has several pages to load
const allOrders: Order[] = Array.from({ length: 23 }, (_, i) => {
  const status = statusCycle[i % statusCycle.length];
  const items = catalog.slice(0, (i % 6) + 1).map((p) => ({ ...p, qty: 1 }));
  return {
    orderId: `b2e1d4a0-${String(i + 1).padStart(4, "0")}-4c3a-8f10-aaaaaaaaaaaa`,
    number: `ST-${9042 - i * 37}`,
    placedAt: new Date(2026, 10, 25 - i * 2).toISOString(),
    total: items.reduce((s, it) => s + it.price * it.qty, 0),
    status,
    step: stepByStatus[status],
    carrier: "DHL Express",
    tracking: `1Z999AA1012345${6784 + i}`,
    estimatedDelivery: "Nov 28 – Dec 1",
    shippingAddress: "Claire Vance, 412 Mercer St, Apt 4B, New York, NY 10013",
    paymentSummary: "Visa ending 4242",
    items,
  };
});

const PAGE_SIZE = 4;

const fakeFetchOrders = (status: string, page: number) =>
  new Promise<{ orders: Order[]; hasMore: boolean }>((resolve) =>
    setTimeout(() => {
      const filtered = status === "All" ? allOrders : allOrders.filter((o) => o.status === status);
      resolve({
        orders: filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
        hasMore: page * PAGE_SIZE < filtered.length,
      });
    }, 600)
  );

// Badge style per status, same tokens used by the product badges
const statusStyle: Record<OrderStatus, string> = {
  Processing: "bg-badge-new text-on-badge-new",
  Shipped: "bg-badge-limited text-on-badge-limited",
  Delivered: "bg-badge-popular text-on-badge-popular",
  Cancelled: "bg-sub text-muted",
};

const timelineSteps = ["Ordered", "Packed", "Shipped", "Out for delivery", "Delivered"];

const money = (n: number) => `$${n.toFixed(2)}`;

/* ============================================================
   ORDERS PAGE
   The page header band and the account sidebar belong to the
   user layout, so this page only renders the content column.
   ============================================================ */
export default function OrdersPage() {
  // --- UI state ---
  const [status, setStatus] = useState<string>("All");
  const [orders, setOrders] = useState<Order[] | null>(null); // null = loading first page
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Reload from page 1 every time the filter changes (fake backend call)
  useEffect(() => {
    let ignore = false; // avoids stale responses when the filter changes fast
    setOrders(null);
    fakeFetchOrders(status, 1).then((res) => {
      if (ignore) return;
      setOrders(res.orders);
      setHasMore(res.hasMore);
      setPage(1);
    });
    return () => {
      ignore = true;
    };
  }, [status]);

  // Appends the next page to the current list
  const loadMore = async () => {
    setLoadingMore(true);
    const res = await fakeFetchOrders(status, page + 1);
    setOrders((prev) => [...(prev ?? []), ...res.orders]);
    setHasMore(res.hasMore);
    setPage(page + 1);
    setLoadingMore(false);
  };

  return (
    <div className="flex w-full min-w-0 flex-1 flex-col gap-8">

      {/* ======================= STATUS FILTER CHIPS ======================= */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {filters.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setStatus(f)}
            className={`shrink-0 rounded-full px-4 py-2 text-body-md transition-colors duration-200 ${
              status === f ? "bg-ter text-primary" : "bg-sub hover:bg-hover"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* ======================= LOADING / EMPTY / LIST ======================= */}
      {!orders ? (
        <div className="flex justify-center py-16">
          <Spinner size={28} />
        </div>
      ) : orders.length === 0 ? (
        <p className="py-16 text-center text-body-md text-muted">No orders found.</p>
      ) : (
        <>
          {/* ORDER CARDS
              The card could be a component: <OrderCard /> */}
          <div className="flex flex-col gap-6">
            {orders.map((o) => {
              const expanded = expandedId === o.orderId;
              return (
                <article key={o.orderId} className="flex flex-col gap-5 rounded-2xl border border-border bg-primary p-6">

                  {/* Header: number, date, total, status */}
                  <header className={`flex flex-wrap items-center justify-between gap-4 ${expanded ? "border-b border-border pb-5" : ""}`}>
                    <div className="flex flex-wrap items-center gap-6">
                      <div>
                        <p className="text-label-sm text-muted">Order</p>
                        <p className="text-title-md tabular-nums">#{o.number}</p>
                      </div>
                      <div>
                        <p className="text-label-sm text-muted">Placed</p>
                        <p className="text-body-md tabular-nums">
                          {new Date(o.placedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                        </p>
                      </div>
                      <div>
                        <p className="text-label-sm text-muted">Total</p>
                        <p className="text-title-md tabular-nums">{money(o.total)}</p>
                      </div>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-label-sm ${statusStyle[o.status]}`}>{o.status}</span>
                  </header>

                  {expanded ? (
                    <>
                      {/* Shipment tracking timeline (hidden for cancelled orders) */}
                      {o.step >= 0 && (
                        <div className="flex flex-col gap-4 border-b border-border pb-5">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-label-sm text-muted">
                            <span>
                              Carrier: {o.carrier} · Tracking <span className="tabular-nums text-ter">{o.tracking}</span>
                            </span>
                            <span className="tabular-nums">Est. delivery {o.estimatedDelivery}</span>
                          </div>

                          <div className="grid grid-cols-5 gap-2 pt-2">
                            {timelineSteps.map((label, idx) => (
                              <div key={label} className="flex flex-col items-start gap-2">
                                <div className="flex w-full items-center">
                                  <span className={`h-3 w-3 shrink-0 rounded-full ${idx <= o.step ? "bg-ter" : "border border-border bg-sub"}`} />
                                  {idx < timelineSteps.length - 1 && (
                                    <span className={`h-px flex-1 ${idx < o.step ? "bg-ter" : "bg-border"}`} />
                                  )}
                                </div>
                                <span className={`text-label-sm ${idx <= o.step ? "text-ter" : "text-muted"}`}>{label}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Items + address / payment */}
                      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                        <div className="flex flex-col gap-3 lg:col-span-7">
                          {o.items.map((it) => (
                            <div key={it.productId} className="flex items-center gap-3">
                              <img src={it.image ?? ""} alt={it.name} className="h-12 w-12 shrink-0 rounded-md border border-border bg-sub object-cover" />
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-body-md">{it.name}</p>
                                <p className="text-label-sm text-muted">Qty {it.qty}</p>
                              </div>
                              <span className="text-body-md tabular-nums">{money(it.price * it.qty)}</span>
                            </div>
                          ))}
                        </div>

                        <div className="flex flex-col gap-3 rounded-lg bg-sub p-4 text-body-md lg:col-span-5">
                          <div>
                            <p className="text-label-sm text-muted">Shipping address</p>
                            <p className="mt-0.5">{o.shippingAddress}</p>
                          </div>
                          <div>
                            <p className="text-label-sm text-muted">Payment summary</p>
                            <p className="mt-0.5">
                              {o.paymentSummary} · {o.status === "Cancelled" ? "Refunded" : "Paid"} {money(o.total)}
                            </p>
                          </div>
                        </div>
                      </div>
                    </>
                  ) : (
                    /* Collapsed: thumbnail strip (first 4 items + counter) */
                    <div className="flex items-center gap-3">
                      {o.items.slice(0, 4).map((it) => (
                        <img key={it.productId} src={it.image ?? ""} alt={it.name} className="h-14 w-14 rounded-lg border border-border bg-sub object-cover" />
                      ))}
                      {o.items.length > 4 && (
                        <span className="pl-1 text-label-sm text-muted">+{o.items.length - 4} more</span>
                      )}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => setExpandedId(expanded ? null : o.orderId)}
                      className="rounded-full bg-sub px-5 py-2 text-label-lg transition-colors duration-200 hover:bg-hover"
                    >
                      {expanded ? "Hide details" : "View details"}
                    </button>
                    <button type="button" className="text-label-lg transition-colors duration-200 hover:text-muted">
                      Buy again
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* ======================= LOAD MORE ======================= */}
          {hasMore && (
            <div className="flex justify-center pt-4">
              <button
                type="button"
                onClick={loadMore}
                disabled={loadingMore}
                className="inline-flex items-center gap-2 rounded-full bg-sub px-7 py-3 text-label-lg transition-colors duration-200 hover:bg-hover disabled:opacity-60"
              >
                {loadingMore && <Spinner size={16} />}
                {loadingMore ? "Loading..." : "Load more"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}