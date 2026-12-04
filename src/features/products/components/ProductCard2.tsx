"use client";

import { useState } from "react";
import Link from "next/link";
import { ImageOff /*, Star */ } from "lucide-react";
import { ProductFilterItem } from "../utils";


const formatPrice = (n: number) =>
  new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(n);

/* ============================================================
   PRODUCT CARD (para Search)
   - Sin wishlist (se maneja en otro lado)
   - Reviews: dejado comentado hasta que existan
   ============================================================ */
export default function ProductCard2({ product: p }: { product: ProductFilterItem }) {
  const [imageState, setImageState] = useState<"loading" | "loaded" | "error">(
    p.image ? "loading" : "error"
  );

  const soldOut = p.inventoryStatus === "OUT_OF_STOCK";
  const lowStock = p.inventoryStatus === "LOW_STOCK";

  const discount = p.discountPercentage ?? 0;
  const hasPromo =
    p.isPromo && discount > 0 && (!p.promoEndsAt || new Date(p.promoEndsAt) > new Date());
  // Preferimos el precio calculado por el backend; si no viene, lo derivamos.
  const finalPrice = hasPromo ? p.discountedPrice ?? p.price * (1 - discount / 100) : p.price;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-primary transition-[border-color,box-shadow] duration-300 hover:border-selected hover:shadow-xl">
      <div className="relative aspect-square overflow-hidden bg-sub">
        <Link href={`/products/${p.productId}`} className="block h-full w-full">
          {imageState === "error" ? (
            <span className="flex h-full w-full flex-col items-center justify-center gap-2 text-muted">
              <ImageOff size={32} strokeWidth={1.5} />
              <span className="text-label-sm">No image</span>
            </span>
          ) : (
            <>
              {imageState === "loading" && (
                <span className="absolute inset-0 animate-pulse bg-hover" />
              )}
              <img
                src={p.image ?? ""}
                alt={p.name}
                loading="lazy"
                onLoad={() => setImageState("loaded")}
                onError={() => setImageState("error")}
                className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${
                  imageState === "loaded" ? "opacity-100" : "opacity-0"
                } ${soldOut ? "grayscale" : ""}`}
              />
            </>
          )}
        </Link>

        {/* Badges: agotado > promo / poco stock / nuevo */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {soldOut ? (
            <span className="rounded-full bg-ter px-2.5 py-1 text-label-sm text-primary">
              Sold out
            </span>
          ) : (
            <>
              {hasPromo && (
                <span className="rounded-full bg-badge-popular px-2.5 py-1 text-label-sm text-on-badge-popular">
                  -{discount}%
                </span>
              )}
              {lowStock && (
                <span className="rounded-full bg-badge-limited px-2.5 py-1 text-label-sm text-on-badge-limited">
                  Low stock
                </span>
              )}
              {p.isNew && (
                <span className="rounded-full bg-ter px-2.5 py-1 text-label-sm text-primary">
                  New
                </span>
              )}
            </>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-5">
        {/* Categorías (la primera + contador del resto) */}
        <div className="flex items-center justify-between text-label-sm text-muted">
          <span className="truncate">{p.categories[0]}</span>
          {p.categories.length > 1 && <span>+{p.categories.length - 1}</span>}
        </div>

        {/* ---- REVIEWS (pendiente) ----
            Cuando existan las reviews, descomentar:

        <div className="flex items-center gap-1.5 text-label-sm text-muted">
          <Star size={14} className="text-ter" fill={p.totalReviews ? "currentColor" : "none"} />
          {p.totalReviews ? (
            <span>
              <span className="text-ter">{p.averageRating.toFixed(1)}</span> ({p.totalReviews})
            </span>
          ) : (
            <span>No reviews yet</span>
          )}
        </div>
        */}

        <Link
          href={`/products/${p.productId}`}
          className="line-clamp-2 text-title-md text-ter hover:underline"
        >
          {p.name}
        </Link>
        <p className="line-clamp-2 text-body-md text-muted">{p.description}</p>

        <div className="mt-auto flex flex-wrap items-baseline gap-2 border-t border-border pt-3 tabular-nums">
          <span className={`text-title-lg ${soldOut ? "text-muted" : "text-ter"}`}>
            {formatPrice(finalPrice)}
          </span>
          {hasPromo && (
            <span className="text-label-sm text-muted line-through">{formatPrice(p.price)}</span>
          )}
        </div>

        <button
          disabled={soldOut}
          className="mt-2 w-full rounded-full bg-ter px-4 py-2 text-label-lg text-primary transition-colors duration-200 hover:bg-ter/90 disabled:bg-disabled disabled:text-muted"
        >
          {soldOut ? "Sold out" : "Add to cart"}
        </button>
      </div>
    </article>
  );
}
