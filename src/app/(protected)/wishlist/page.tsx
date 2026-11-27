"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import Spinner from "@/shared/components/spinner";

// Move to products-interfaces.ts later
interface WishlistItem {
  productId: string;
  name: string;
  description: string;
  image: string | null;
  price: number;
  discountedPrice: number;
  isPromo: boolean;
  discountPercentage: number;
  isNew: boolean;
  inventoryStatus: boolean; // false = sold out
  quantity: number;
  totalReviews: number;
}

/* ============================================================
   FAKE BACKEND
   Replace with a real fetch later (features/products/api)
   ============================================================ */
const fakeFetchWishlist = () =>
  new Promise<WishlistItem[]>((resolve) =>
    setTimeout(
      () =>
        resolve([
          { productId: "a1f0c6de-0001-4b1a-9a10-111111111111", name: "Field Chrono 38", description: "Brushed steel case with matte dial.", image: "/products/watch.jpg", price: 280, discountedPrice: 280, isPromo: false, discountPercentage: 0, isNew: true, inventoryStatus: true, quantity: 24, totalReviews: 18 },
          { productId: "a1f0c6de-0002-4b1a-9a10-222222222222", name: "Monolith Desk Speaker", description: "Anodized aluminum with warm acoustics.", image: "/products/speaker.jpg", price: 340, discountedPrice: 289, isPromo: true, discountPercentage: 15, isNew: false, inventoryStatus: true, quantity: 40, totalReviews: 132 },
          { productId: "a1f0c6de-0007-4b1a-9a10-777777777777", name: "Oat Stoneware Vase", description: "Hand-thrown matte stoneware vessel.", image: "/products/vase.jpg", price: 92, discountedPrice: 92, isPromo: false, discountPercentage: 0, isNew: false, inventoryStatus: false, quantity: 0, totalReviews: 12 },
          { productId: "a1f0c6de-0004-4b1a-9a10-444444444444", name: "Opal Table Lamp", description: "Spun aluminum with diffused opal glass.", image: "/products/lamp.jpg", price: 195, discountedPrice: 195, isPromo: false, discountPercentage: 0, isNew: false, inventoryStatus: true, quantity: 30, totalReviews: 61 },
          { productId: "a1f0c6de-0005-4b1a-9a10-555555555555", name: "Gooseneck Kettle", description: "Matte off-white steel with walnut handle.", image: "/products/kettle.jpg", price: 145, discountedPrice: 145, isPromo: false, discountPercentage: 0, isNew: false, inventoryStatus: true, quantity: 20, totalReviews: 74 },
          { productId: "a1f0c6de-0008-4b1a-9a10-888888888888", name: "Smoked Glass Carafe", description: "Hand-blown borosilicate with nesting cup.", image: "/products/carafe.jpg", price: 74, discountedPrice: 74, isPromo: false, discountPercentage: 0, isNew: true, inventoryStatus: true, quantity: 15, totalReviews: 3 },
        ]),
      400
    )
  );

// Same rule as Home (first match wins). Move to features/products/utils.ts and share it.
const getBadge = (p: WishlistItem) => {
  if (!p.inventoryStatus) return { label: "Sold out", style: "bg-disabled text-muted" };
  if (p.isPromo) return { label: `-${Math.round(p.discountPercentage)}%`, style: "bg-ter text-primary" };
  if (p.isNew) return { label: "New", style: "bg-badge-new text-on-badge-new" };
  if (p.quantity <= 5) return { label: "Limited", style: "bg-badge-limited text-on-badge-limited" };
  if (p.totalReviews >= 50) return { label: "Popular", style: "bg-badge-popular text-on-badge-popular" };
  return null;
};

/* ============================================================
   WISHLIST PAGE
   The account sidebar belongs to the protected layout,
   so this page only renders the content column.
   ============================================================ */
export default function WishlistPage() {
  // --- UI state ---
  const [items, setItems] = useState<WishlistItem[] | null>(null); // null = loading

  // Initial data load (fake backend call)
  useEffect(() => {
    fakeFetchWishlist().then(setItems);
  }, []);

  // Removes an item from the list (later: call the wishlist API)
  const removeItem = (id: string) => setItems((prev) => (prev ?? []).filter((i) => i.productId !== id));

  if (!items) {
    return (
      <div className="flex justify-center py-16">
        <Spinner size={28} />
      </div>
    );
  }

  /* ======================= EMPTY STATE ======================= */
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-5 py-16 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-sub">
          <Heart size={28} />
        </div>
        <div className="flex flex-col gap-2">
          <h2 className="text-headline-md">No saved items yet</h2>
          <p className="text-body-md text-muted">Tap the heart on any product to keep it here.</p>
        </div>
        <Link href="/products" className="mt-2 inline-flex items-center justify-center rounded-full bg-ter px-7 py-3 text-label-lg text-primary transition-colors duration-200 hover:bg-ter/90">
          Explore products
        </Link>
      </div>
    );
  }

  return (
    <div className="flex w-full min-w-0 flex-col gap-6">
      <p className="text-body-md tabular-nums text-muted">
        {items.length} {items.length === 1 ? "item" : "items"}
      </p>

      {/* ======================= WISHLIST GRID
          The card could be a component: <WishlistCard /> ======================= */}
      <div className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((p) => {
          const badge = getBadge(p);
          const soldOut = !p.inventoryStatus;
          return (
            <article
              key={p.productId}
              className={`flex flex-col overflow-hidden rounded-2xl border border-border bg-primary ${soldOut ? "" : "transition-colors duration-200 hover:border-selected"}`}
            >
              {/* Image + remove (filled heart) */}
              <div className="relative aspect-square overflow-hidden bg-sub">
                <Link href={`/products/${p.productId}`} className="block h-full w-full">
                  {p.image && <img src={p.image} alt={p.name} className="h-full w-full object-cover" />}
                </Link>
                <button
                  type="button"
                  onClick={() => removeItem(p.productId)}
                  aria-label={`Remove ${p.name} from saved items`}
                  className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-border bg-primary transition-colors duration-200 hover:bg-hover"
                >
                  <Heart size={18} fill="currentColor" />
                </button>
              </div>

              <div className="flex flex-1 flex-col gap-3 p-5">
                <header className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    {badge ? (
                      <span className={`rounded-full px-2.5 py-0.5 text-label-sm ${badge.style}`}>{badge.label}</span>
                    ) : (
                      <span />
                    )}
                    <div className="flex items-center gap-1.5 tabular-nums">
                      {p.isPromo && !soldOut && (
                        <span className="text-label-sm text-muted line-through">${p.price}</span>
                      )}
                      <span className={`text-label-lg ${soldOut ? "text-muted" : ""}`}>${p.discountedPrice}</span>
                    </div>
                  </div>
                  <Link href={`/products/${p.productId}`} className="text-title-md transition-colors duration-200 hover:text-muted">
                    {p.name}
                  </Link>
                  <p className="line-clamp-1 text-body-md text-muted">{p.description}</p>
                </header>

                <footer className="mt-auto pt-2">
                  {soldOut ? (
                    <button type="button" disabled className="w-full cursor-not-allowed rounded-full bg-disabled px-4 py-2 text-label-lg text-muted">
                      Sold out
                    </button>
                  ) : (
                    // Later: add to cart context, then remove from wishlist
                    <button
                      type="button"
                      onClick={() => removeItem(p.productId)}
                      className="w-full rounded-full bg-ter px-4 py-2 text-label-lg text-primary transition-colors duration-200 hover:bg-ter/90"
                    >
                      Move to cart
                    </button>
                  )}
                </footer>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}