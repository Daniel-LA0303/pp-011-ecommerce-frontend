"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Heart, ImageOff, Star } from "lucide-react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import Spinner from "@/shared/components/Spinner";
import { useAuth } from "@/features/contexts/auth/hook/useAuth";
import { useApi } from "@/shared/hooks/useRequest";
import { ApiError } from "next/dist/server/api-utils";
import { InventoryStatusEnum, ProductStatusEnum, WishListItemResponse } from "@/features/wishlist/wishlist.interfaces";

/* ---------- Tipos (muévelos a tu archivo de interfaces) ---------- */

interface WishListData {
  content: WishListItemResponse[];
  last: boolean;
  totalElements: number;
}

const PAGE_SIZE = 10;

const SORT_OPTIONS = [
  { value: "createdAt,desc", label: "Newest" },
  { value: "createdAt,asc", label: "Oldest" },
  { value: "name,asc", label: "A → Z" },
  { value: "name,desc", label: "Z → A" },
];

const formatPrice = (value: number) =>
  `$${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

/* ---------- Página ---------- */
export default function WishlistPage() {
  const { session } = useAuth();

  if (!session?.id) return <Spinner />;

  return <Wishlist key={session.id} userId={session.id} />;
}

function Wishlist({ userId }: { userId: string }) {
  const api = useApi({ getToken: () => localStorage.getItem("token") });

  const [sort, setSort] = useState(SORT_OPTIONS[0].value);
  const [page, setPage] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [items, setItems] = useState<WishListItemResponse[]>([]);
  const [total, setTotal] = useState(0);
  const [last, setLast] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;

    const fetchWishlist = async () => {
      try {
        const data = await api.get<WishListData>("/engagement/wishlist", {
          auth: true,
          params: { userId, page, size: PAGE_SIZE, sort },
        });
        if (cancelled) return;

        setItems((prev) => (page === 0 ? data.content : [...prev, ...data.content]));
        setTotal(data.totalElements);
        setLast(data.last);
      } catch (e) {
        if (cancelled) return;
        setError(e instanceof ApiError ? e.message : "Could not load your wishlist");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchWishlist();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, page, sort, attempt]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || loading || last || error) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        setLoading(true);
        setPage((p) => p + 1);
      },
      { rootMargin: "300px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [loading, last, error]);

  const handleSort = (value: string) => {
    if (value === sort) return;
    setSort(value);
    setPage(0);
    setItems([]);
    setTotal(0);
    setLast(false);
    setError(null);
    setLoading(true);
  };

  const handleRetry = () => {
    setError(null);
    setLoading(true);
    setAttempt((a) => a + 1);
  };

  // TODO: llamar al endpoint de borrado; por ahora solo quita el producto de la vista
  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((i) => i.productId !== id));
    setTotal((t) => Math.max(0, t - 1));
  };

  const isEmpty = !loading && !error && last && items.length === 0;

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex w-full min-w-0 flex-col gap-6">
        {/* Filtro */}
        <div className="flex w-full flex-col gap-3 rounded-2xl border border-border bg-sub p-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="px-2 text-label-lg tabular-nums text-ter">
            {total} {total === 1 ? "item" : "items"}
          </p>

          <div
            role="group"
            aria-label="Sort wishlist"
            className="grid grid-cols-4 gap-1 rounded-full border border-border bg-primary p-1"
          >
            {SORT_OPTIONS.map((option) => {
              const active = option.value === sort;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleSort(option.value)}
                  className={`relative whitespace-nowrap rounded-full px-3 py-1.5 text-label-lg transition-colors sm:px-4 ${
                    active ? "text-primary" : "text-ter hover:bg-hover"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="wishlist-sort-pill"
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-ter"
                    />
                  )}
                  <span className="relative">{option.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {items.map((product, index) => (
              <motion.div
                key={product.productId}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  transition: { delay: (index % PAGE_SIZE) * 0.04 },
                }}
                exit={{ opacity: 0, scale: 0.9 }}
                whileHover={{ y: -4 }}
                className="min-w-0"
              >
                <WishlistCard product={product} onRemove={removeItem} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {loading && (
          <div className="flex justify-center py-8">
            <Spinner />
          </div>
        )}

        {error && (
          <div role="alert" className="text-center text-body-md text-ter">
            {error}{" "}
            <button type="button" onClick={handleRetry} className="underline">
              Retry
            </button>
          </div>
        )}

        {isEmpty && (
          <div className="flex flex-col items-center gap-5 py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-sub text-ter">
              <Heart size={28} />
            </div>
            <div className="flex flex-col gap-2">
              <h2 className="text-headline-md text-ter">No saved items yet</h2>
              <p className="text-body-md text-muted">
                Tap the heart on any product to keep it here.
              </p>
            </div>
            <Link
              href="/products"
              className="rounded-full bg-ter px-7 py-3 text-label-lg text-primary hover:bg-ter/90"
            >
              Explore products
            </Link>
          </div>
        )}

        <div ref={sentinelRef} className="h-px" />
      </div>
    </MotionConfig>
  );
}

/* ---------- Card ---------- */
function WishlistCard({
  product: p,
  onRemove,
}: {
  product: WishListItemResponse;
  onRemove: (id: string) => void;
}) {
  const [imageState, setImageState] = useState<"loading" | "loaded" | "error">(
    p.image ? "loading" : "error"
  );

  const soldOut = p.inventoryStatus === InventoryStatusEnum.OUT_OF_STOCK;
  const unavailable = soldOut || p.status !== ProductStatusEnum.ACTIVE;
  const discount = p.discountPercentage ?? 0;
  const hasPromo =
    p.isPromo &&
    discount > 0 &&
    (!p.promoEndsAt || new Date(p.promoEndsAt) > new Date());
  const finalPrice = hasPromo ? p.price * (1 - discount / 100) : p.price;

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
                src={p.image}
                alt={p.name}
                loading="lazy"
                onLoad={() => setImageState("loaded")}
                onError={() => setImageState("error")}
                className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${
                  imageState === "loaded" ? "opacity-100" : "opacity-0"
                } ${unavailable ? "grayscale" : ""}`}
              />
            </>
          )}
        </Link>

        <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {unavailable ? (
            <span className="rounded-full bg-ter px-2.5 py-1 text-label-sm text-primary">
              {soldOut ? "Sold out" : "Unavailable"}
            </span>
          ) : (
            <>
              {hasPromo && (
                <span className="rounded-full bg-badge-popular px-2.5 py-1 text-label-sm text-on-badge-popular">
                  -{discount}%
                </span>
              )}
              {p.inventoryStatus === InventoryStatusEnum.LOW_STOCK && (
                <span className="rounded-full bg-badge-limited px-2.5 py-1 text-label-sm text-on-badge-limited">
                  Low stock
                </span>
              )}
            </>
          )}
        </div>

        <motion.button
          type="button"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.85 }}
          onClick={() => onRemove(p.productId)}
          aria-label={`Remove ${p.name} from saved items`}
          className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full border border-border bg-primary text-ter shadow-md hover:bg-hover"
        >
          <Heart size={18} fill="currentColor" />
        </motion.button>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-5">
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

        <Link
          href={`/products/${p.productId}`}
          className="line-clamp-2 text-title-md text-ter hover:underline"
        >
          {p.name}
        </Link>
        <p className="line-clamp-2 text-body-md text-muted">{p.description}</p>

        <div className="mt-auto flex flex-wrap items-baseline gap-2 border-t border-border pt-3 tabular-nums">
          <span className={`text-title-lg ${unavailable ? "text-muted" : "text-ter"}`}>
            {formatPrice(finalPrice)}
          </span>
          {hasPromo && (
            <span className="text-label-sm text-muted line-through">
              {formatPrice(p.price)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}