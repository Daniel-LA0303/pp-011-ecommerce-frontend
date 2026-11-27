"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingBag } from "lucide-react";

// Move to products-interfaces.ts or a cart interfaces file later
interface CartItem {
  productId: string;
  name: string;
  description: string;
  sku: string;
  image: string | null;
  price: number;           // original unit price
  discountedPrice: number; // unit price after promo (equals price when no promo)
  isPromo: boolean;
  discountPercentage: number;
  stock: number;           // available units, used for the low stock note and the + limit
  qty: number;             // units of this product in the cart
}

/* ============================================================
   FAKE BACKEND
   Replace with a real fetch later (features/orders/api or cart context)
   ============================================================ */
const fakeFetchCart = () =>
  new Promise<CartItem[]>((resolve) =>
    setTimeout(
      () =>
        resolve([
          {
            productId: "a1f0c6de-0001-4b1a-9a10-111111111111",
            name: "Field Chrono 38",
            description: "Brushed steel case with matte black dial.",
            sku: "WCH-038", image: "/products/watch.jpg",
            price: 280, discountedPrice: 280, isPromo: false, discountPercentage: 0,
            stock: 2, qty: 1,
          },
          {
            productId: "a1f0c6de-0002-4b1a-9a10-222222222222",
            name: "Monolith Desk Speaker",
            description: "Anodized aluminum with warm acoustics.",
            sku: "AUD-210", image: "/products/speaker.jpg",
            price: 340, discountedPrice: 289, isPromo: true, discountPercentage: 15,
            stock: 40, qty: 1,
          },
          {
            productId: "a1f0c6de-0006-4b1a-9a10-666666666666",
            name: "Stone Catchall",
            description: "Hand-honed stone desk tray.",
            sku: "ACC-012", image: "/products/catchall.jpg",
            price: 68, discountedPrice: 68, isPromo: false, discountPercentage: 0,
            stock: 50, qty: 1,
          },
        ]),
      400
    )
  );

const money = (n: number) => `$${n.toFixed(2)}`;

/* ============================================================
   CART PAGE
   ============================================================ */
export default function CartPage() {
  // --- UI state ---
  const [items, setItems] = useState<CartItem[] | null>(null);

  // Initial data load (fake backend call)
  useEffect(() => {
    fakeFetchCart().then(setItems);
  }, []);

  if (!items) {
    return <p className="p-8 text-body-md text-muted">Loading...</p>;
  }

  // Changes the quantity of one item, clamped between 1 and its stock
  const changeQty = (id: string, delta: number) =>
    setItems(items.map((i) =>
      i.productId === id ? { ...i, qty: Math.min(i.stock, Math.max(1, i.qty + delta)) } : i
    ));

  const removeItem = (id: string) => setItems(items.filter((i) => i.productId !== id));

  // --- Derived totals ---
  const count = items.reduce((s, i) => s + i.qty, 0);
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const total = items.reduce((s, i) => s + i.discountedPrice * i.qty, 0);
  const discounts = subtotal - total;

  /* ======================= EMPTY STATE ======================= */
  if (items.length === 0) {
    return (
      <main className="flex flex-1 items-center justify-center bg-primary px-6 py-24">
        <div className="flex w-full max-w-md flex-col items-center gap-5 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-sub text-ter">
            <ShoppingBag size={28} />
          </div>
          <div className="flex flex-col gap-2">
            <h1 className="text-headline-md">Your cart is empty</h1>
            <p className="text-body-md text-muted">Objects you add to your bag will appear here.</p>
          </div>
          <Link href="/products" className="mt-2 inline-flex items-center justify-center rounded-full bg-ter px-7 py-3 text-label-lg text-primary transition-colors duration-200 hover:bg-ter/90">
            Explore products
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1">
      {/* ======================= PAGE HEADER BAND ======================= */}
      <section className="bg-sub py-12">
        <div className="mx-auto flex max-w-7xl items-baseline gap-4 px-6 lg:px-8">
          <h1 className="text-headline-lg-mobile text-ter md:text-headline-lg">Your cart</h1>
          <span className="text-body-md tabular-nums text-muted">
            {count} {count === 1 ? "item" : "items"}
          </span>
        </div>
      </section>

      {/* ======================= TWO-COLUMN CART LAYOUT ======================= */}
      <section className="bg-primary py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">

            {/* LEFT: CART ITEMS
                The row could be a component: <CartItemRow /> */}
            <div className="overflow-hidden rounded-2xl border border-border bg-primary lg:col-span-8">
              {items.map((p, idx) => (
                <div
                  key={p.productId}
                  className={`flex flex-col items-start gap-6 p-6 sm:flex-row sm:items-center ${idx > 0 ? "border-t border-border" : ""}`}
                >
                  <Link href={`/products/${p.productId}`} className="block h-24 w-24 shrink-0 overflow-hidden rounded-lg border border-border bg-sub">
                    {p.image && <img src={p.image} alt={p.name} className="h-full w-full object-cover" />}
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <Link href={`/products/${p.productId}`} className="text-title-md transition-colors duration-200 hover:text-muted">
                        {p.name}
                      </Link>
                      {/* Badge: low stock first, then promo (first match wins) */}
                      {p.stock <= 5 ? (
                        <span className="rounded-full bg-badge-limited px-2.5 py-0.5 text-label-sm text-on-badge-limited">
                          Only {p.stock} left
                        </span>
                      ) : p.isPromo ? (
                        <span className="rounded-full bg-ter px-2.5 py-0.5 text-label-sm tabular-nums text-primary">
                          -{Math.round(p.discountPercentage)}%
                        </span>
                      ) : null}
                    </div>
                    <p className="line-clamp-1 text-body-md text-muted">{p.description}</p>
                    <span className="text-label-sm text-muted">SKU: {p.sku}</span>
                  </div>

                  <div className="flex items-center justify-between gap-6 self-stretch sm:justify-end sm:self-center">
                    {/* Quantity stepper */}
                    <div className="inline-flex items-center rounded-full border border-border bg-primary px-1.5 py-1">
                      <button
                        type="button"
                        onClick={() => changeQty(p.productId, -1)}
                        disabled={p.qty <= 1}
                        aria-label="Decrease quantity"
                        className="flex h-7 w-7 items-center justify-center rounded-full transition-colors duration-200 hover:bg-hover disabled:opacity-40"
                      >
                        <Minus size={16} />
                      </button>
                      <span className="w-8 text-center text-body-md tabular-nums">{p.qty}</span>
                      <button
                        type="button"
                        onClick={() => changeQty(p.productId, 1)}
                        disabled={p.qty >= p.stock}
                        aria-label="Increase quantity"
                        className="flex h-7 w-7 items-center justify-center rounded-full transition-colors duration-200 hover:bg-hover disabled:opacity-40"
                      >
                        <Plus size={16} />
                      </button>
                    </div>

                    {/* Line total */}
                    <div className=" text-right">
                      <p className="text-title-md tabular-nums">{money(p.discountedPrice * p.qty)}</p>
                      {p.isPromo && (
                        <p className="text-label-sm tabular-nums text-muted line-through">{money(p.price * p.qty)}</p>
                      )}
                      <button
                        type="button"
                        onClick={() => removeItem(p.productId)}
                        className="mt-1 text-label-sm text-muted transition-colors duration-200 hover:text-ter"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* RIGHT: STICKY ORDER SUMMARY
                Could be a component: <OrderSummary /> */}
            <aside className="flex flex-col gap-6 rounded-2xl border border-border bg-primary p-6 lg:sticky lg:top-8 lg:col-span-4">
              <h2 className="text-title-lg">Order summary</h2>

              <div className="flex flex-col gap-3 text-body-md">
                <div className="flex items-center justify-between">
                  <span className="text-muted">Subtotal</span>
                  <span className="tabular-nums">{money(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted">Discounts</span>
                  <span className="tabular-nums">-{money(discounts)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted">Estimated shipping</span>
                  <span>Free</span>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-border pt-4">
                <span className="text-title-md">Total</span>
                <span className="text-title-lg tabular-nums">{money(total)}</span>
              </div>

              {/* Promo code (static for now) */}
              <form className="flex items-center gap-2" onSubmit={(e) => e.preventDefault()}>
                <label htmlFor="promo-code" className="sr-only">Promo code</label>
                <input
                  id="promo-code"
                  type="text"
                  placeholder="Promo code"
                  className="flex-1 rounded-lg border border-border bg-primary px-4 py-2 text-body-md placeholder:text-muted focus:border-ter focus:ring-0"
                />
                <button type="submit" className="rounded-full bg-sub px-4 py-2 text-label-lg transition-colors duration-200 hover:bg-hover">
                  Apply
                </button>
              </form>

              <div className="flex flex-col gap-3">
                <Link href="/checkout" className="inline-flex w-full items-center justify-center rounded-full bg-ter px-6 py-3 text-label-lg text-primary transition-colors duration-200 hover:bg-ter/90">
                  Proceed to checkout
                </Link>
                <Link href="/products" className="text-center text-body-md text-muted transition-colors duration-200 hover:text-ter">
                  Continue shopping
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </main>
  );
}