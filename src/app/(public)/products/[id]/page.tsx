"use client";

/* ============================================================
   PRODUCT DETAIL  (todo en un solo archivo)
   Ruta sugerida: app/products/[id]/page.tsx
   ============================================================ */

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  ChevronDown, ChevronLeft, ChevronRight, Heart, ImageOff, Minus, Plus, Star,
} from "lucide-react";
import FooterPublicLayout from "@/shared/ui/layouts/footer-public-layout";

import { useAuth } from "@/features/contexts/auth/hook/useAuth"; // TODO: ajustar ruta
import { useApi } from "@/shared/hooks/useRequest";
import { ApiError } from "@/shared/helpers/apierror";

/* ---------------------------- Types ---------------------------- */
type InventoryStatus = "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";

interface ProductDetail {
  productId: string;
  name: string;
  description: string;
  price: number;
  discountedPrice: number | null;
  averageRating: number;
  totalReviews: number;
  isPromo: boolean;
  discountPercentage: number | null;
  image: string | null;
  sku: string;
  inventoryStatus: InventoryStatus;
  createdAt: string | null;
  promoEndsAt: string | null;
  status: string; // "ACTIVE" | ...
  isNew: boolean;
  specifications: Record<string, unknown> | null; // mapa libre
  categories: { categoryId: string; name: string; description: string }[];
  inventory: { inventoryId: string; quantity: number; location: string } | null;
  images: { productImagesId: string; publicUrl: string }[];
}

// TODO: ajustar cuando exista el servicio de reviews
interface Review {
  reviewId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}
interface PagedReviews {
  content: Review[];
  page: number; // 0-based
  size: number;
  totalElements: number;
  totalPages: number;
}

interface RelatedProduct {
  productId: string;
  name: string;
  price: number;
  image: string | null;
  category?: string;
}

/* ---------------------------- Helpers ---------------------------- */
const formatPrice = (n: number) =>
  new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(n);

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });

// "warranty_months" -> "Warranty months"
const formatKey = (k: string) => {
  const s = k.replace(/[_-]+/g, " ").trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
};

// specifications es un mapa libre: los valores pueden ser string, number, boolean, etc.
const formatSpecValue = (v: unknown): string => {
  if (typeof v === "boolean") return v ? "Yes" : "No";
  if (v === null || v === undefined || v === "") return "—";
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
};

/* ---- Productos recomendados: ESTÁTICOS por ahora ----
   Después se reemplaza por una consulta (ej. por categoría). */
const RELATED_PLACEHOLDER: RelatedProduct[] = Array.from({ length: 8 }, (_, i) => ({
  productId: `placeholder-${i}`,
  name: `Related product ${i + 1}`,
  price: 499 + i * 150,
  image: null,
  category: "Category",
}));

const REVIEWS_PAGE_SIZE = 5;

/* ============================================================
   PAGE
   ============================================================ */
export default function ProductDetailPage() {
  return (
    <Suspense fallback={null}>
      <ProductDetailContent />
    </Suspense>
  );
}

function ProductDetailContent() {
  const { id } = useParams<{ id: string }>();

  // Endpoint público: sin token
  const api = useApi({ getToken: () => null });
  const apiRef = useRef(api);
  apiRef.current = api;

  // null = no autenticado
  const { session } = useAuth();

  /* ---- Product state ---- */
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<"ok" | "notFound" | "error">("ok");
  const [reloadKey, setReloadKey] = useState(0);

  /* ---- Purchase UI ---- */
  const [selectedImage, setSelectedImage] = useState(0);
  const [qty, setQty] = useState(1);
  const [saved, setSaved] = useState(false);

  /* ---- Reviews (paginadas; el servicio se agrega después) ---- */
  const [reviews, setReviews] = useState<PagedReviews | null>(null);
  const [reviewsPage, setReviewsPage] = useState(0);
  const [reviewsLoading, setReviewsLoading] = useState(false);

  /* ---- Cargar producto cada vez que cambia el id ---- */
  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setStatus("ok");
    setSelectedImage(0);
    setQty(1);
    setSaved(false);
    setReviewsPage(0);

    // useApi ya antepone /api/ecommerce
    apiRef.current
      .get<ProductDetail>(`/product/get-product-public/${id}`)
      .then((res) => {
        if (ignore) return;
        setProduct(res);
        setLoading(false);
      })
      .catch((e) => {
        if (ignore) return;
        setProduct(null);
        setStatus(e instanceof ApiError && e.status === 404 ? "notFound" : "error");
        setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [id, reloadKey]);

  /* ---- Cargar reviews (cuando exista el servicio) ----
     Descomentar y ajustar la ruta/DTO:

  useEffect(() => {
    if (!product) return;
    let ignore = false;
    setReviewsLoading(true);

    apiRef.current
      .get<PagedReviews>(`/review/product/${product.productId}`, {
        params: { page: reviewsPage, size: REVIEWS_PAGE_SIZE },
      })
      .then((res) => !ignore && setReviews(res))
      .catch(() => {})
      .finally(() => !ignore && setReviewsLoading(false));

    return () => { ignore = true; };
  }, [product, reviewsPage]);
  */

  /* ---- Derivados ---- */
  const stock = product?.inventory?.quantity ?? 0;
  const soldOut = !product || product.inventoryStatus === "OUT_OF_STOCK" || stock <= 0;
  const unavailable = !product || product.status !== "ACTIVE";
  const canBuy = !soldOut && !unavailable;

  const discount = product?.discountPercentage ?? 0;
  const hasPromo =
    !!product?.isPromo &&
    discount > 0 &&
    (!product.promoEndsAt || new Date(product.promoEndsAt) > new Date());
  const finalPrice = product
    ? hasPromo
      ? product.discountedPrice ?? product.price * (1 - discount / 100)
      : product.price
    : 0;

  // Galería: primero `image`, luego el resto de `images` sin repetir
  const gallery = product
    ? Array.from(
        new Set([product.image, ...product.images.map((i) => i.publicUrl)].filter(Boolean) as string[])
      )
    : [];

  const specs = Object.entries(product?.specifications ?? {});

  /* ---- Acciones (estáticas: solo log) ---- */
  const changeQty = (delta: number) =>
    setQty((prev) => Math.min(Math.max(1, prev + delta), Math.max(1, stock)));

  const addToCart = () => {
    if (!product) return;
    console.log("[add to cart]", {
      productId: product.productId,
      name: product.name,
      sku: product.sku,
      quantity: qty,
      unitPrice: finalPrice,
      total: finalPrice * qty,
    });
  };

  const toggleSave = () => {
    if (!product) return;
    const next = !saved;
    setSaved(next);
    console.log(next ? "[save]" : "[unsave]", { productId: product.productId, name: product.name });
  };

  const submitReview = useCallback(
    (data: { rating: number; comment: string }) => {
      if (!product) return;
      // TODO: POST al servicio de reviews (auth: true)
      console.log("[review]", { productId: product.productId, ...data });
    },
    [product]
  );

  /* ============================================================ */
  return (
    <div className="flex min-h-screen flex-col bg-primary text-ter">
      <main className="flex-1">
        {loading && <DetailSkeleton />}

        {!loading && status === "notFound" && (
          <Message
            title="Product not found"
            text="This product does not exist or is no longer available."
            action={<Link href="/search" className="rounded-full bg-ter px-7 py-3 text-label-lg text-primary transition-colors duration-200 hover:bg-ter/90">Back to search</Link>}
          />
        )}

        {!loading && status === "error" && (
          <Message
            title="Something went wrong"
            text="We couldn't load this product. Try again."
            action={
              <button
                onClick={() => setReloadKey((k) => k + 1)}
                className="rounded-full bg-ter px-7 py-3 text-label-lg text-primary transition-colors duration-200 hover:bg-ter/90"
              >
                Retry
              </button>
            }
          />
        )}

        {!loading && product && (
          <>
            {/* ======================= BREADCRUMB ======================= */}
            <div className="bg-sub py-4">
              <div className="mx-auto max-w-7xl px-6 lg:px-8">
                <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-body-md text-muted">
                  <Link href="/search" className="transition-colors duration-200 hover:text-ter">Products</Link>
                  {product.categories[0] && (
                    <>
                      <span aria-hidden="true">/</span>
                      <Link
                        href={`/search?categories=${product.categories[0].categoryId}`}
                        className="transition-colors duration-200 hover:text-ter"
                      >
                        {product.categories[0].name}
                      </Link>
                    </>
                  )}
                  <span aria-hidden="true">/</span>
                  <span className="text-ter">{product.name}</span>
                </nav>
              </div>
            </div>

            {/* ======================= DETAIL ======================= */}
            <section className="bg-primary py-12 lg:py-16">
              <div className="mx-auto max-w-7xl px-6 lg:px-8">
                <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-2">
                  {/* ---- Galería ---- */}
                  <div className="flex flex-col gap-3">
                    <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-border bg-sub">
                      {gallery[selectedImage] ? (
                        <motion.img
                          key={gallery[selectedImage]}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ duration: 0.3 }}
                          src={gallery[selectedImage]}
                          alt={product.name}
                          className={`h-full w-full object-cover ${!canBuy ? "grayscale" : ""}`}
                        />
                      ) : (
                        <span className="flex h-full w-full flex-col items-center justify-center gap-2 text-muted">
                          <ImageOff size={40} strokeWidth={1.5} />
                          <span className="text-label-sm">No image</span>
                        </span>
                      )}
                    </div>

                    {gallery.length > 1 && (
                      <div className="flex gap-3 overflow-x-auto pb-1">
                        {gallery.map((url, i) => (
                          <button
                            key={url}
                            onClick={() => setSelectedImage(i)}
                            aria-label={`Show image ${i + 1}`}
                            aria-current={selectedImage === i}
                            className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-sub transition-colors duration-200 sm:h-24 sm:w-24 ${
                              selectedImage === i ? "border-2 border-ter" : "border border-border hover:border-selected"
                            }`}
                          >
                            <img src={url} alt="" className="h-full w-full object-cover" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* ---- Info y acciones ---- */}
                  <div className="flex flex-col gap-6">
                    <div className="flex flex-col gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        {!canBuy ? (
                          <span className="rounded-full bg-ter px-2.5 py-0.5 text-label-sm text-primary">
                            {soldOut ? "Sold out" : "Unavailable"}
                          </span>
                        ) : (
                          <>
                            {hasPromo && (
                              <span className="rounded-full bg-badge-popular px-2.5 py-0.5 text-label-sm text-on-badge-popular">
                                -{discount}%
                              </span>
                            )}
                            {product.inventoryStatus === "LOW_STOCK" && (
                              <span className="rounded-full bg-badge-limited px-2.5 py-0.5 text-label-sm text-on-badge-limited">
                                Low stock
                              </span>
                            )}
                            {product.isNew && (
                              <span className="rounded-full bg-ter px-2.5 py-0.5 text-label-sm text-primary">New</span>
                            )}
                          </>
                        )}
                      </div>

                      <h1 className="text-headline-md">{product.name}</h1>

                      <div className="flex flex-wrap items-center gap-3 text-label-sm text-muted">
                        {product.totalReviews > 0 && (
                          <span className="flex items-center gap-1 tabular-nums">
                            <Star size={12} className="fill-current" />
                            {product.averageRating.toFixed(1)} ({product.totalReviews} reviews)
                          </span>
                        )}
                        <span>SKU {product.sku}</span>
                      </div>

                      <div className="flex flex-wrap items-baseline gap-3 tabular-nums">
                        <span className={`text-headline-md ${canBuy ? "text-ter" : "text-muted"}`}>
                          {formatPrice(finalPrice)}
                        </span>
                        {hasPromo && (
                          <span className="text-body-md text-muted line-through">{formatPrice(product.price)}</span>
                        )}
                      </div>
                      {hasPromo && product.promoEndsAt && (
                        <p className="text-label-sm text-muted">Sale ends {formatDate(product.promoEndsAt)}</p>
                      )}

                      <p className="max-w-prose text-body-md leading-relaxed text-muted">{product.description}</p>

                      {canBuy && stock <= 5 && (
                        <p className="text-label-sm text-muted">Only {stock} left in stock</p>
                      )}
                    </div>

                    {/* Cantidad + acciones */}
                    <div className="flex flex-col gap-3 pt-2">
                      <div className="flex items-center gap-3">
                        <div className="inline-flex items-center rounded-full border border-border bg-primary px-2 py-1">
                          <button
                            onClick={() => changeQty(-1)}
                            disabled={!canBuy || qty <= 1}
                            aria-label="Decrease quantity"
                            className="flex h-8 w-8 items-center justify-center rounded-full transition-colors duration-200 hover:bg-hover disabled:text-muted disabled:hover:bg-transparent"
                          >
                            <Minus size={18} />
                          </button>
                          <span className="w-10 text-center text-body-md tabular-nums">{qty}</span>
                          <button
                            onClick={() => changeQty(1)}
                            disabled={!canBuy || qty >= stock}
                            aria-label="Increase quantity"
                            className="flex h-8 w-8 items-center justify-center rounded-full transition-colors duration-200 hover:bg-hover disabled:text-muted disabled:hover:bg-transparent"
                          >
                            <Plus size={18} />
                          </button>
                        </div>

                        <button
                          onClick={addToCart}
                          disabled={!canBuy}
                          className="flex-1 rounded-full bg-ter px-6 py-3 text-label-lg text-primary transition-colors duration-200 hover:bg-ter/90 disabled:bg-disabled disabled:text-muted"
                        >
                          {canBuy ? "Add to cart" : soldOut ? "Sold out" : "Unavailable"}
                        </button>
                      </div>

                      <button
                        onClick={toggleSave}
                        aria-pressed={saved}
                        className="flex w-full items-center justify-center gap-2 rounded-full bg-sub px-6 py-3 text-label-lg transition-colors duration-200 hover:bg-hover"
                      >
                        <Heart size={16} className={saved ? "fill-current" : ""} />
                        {saved ? "Saved" : "Save"}
                      </button>
                    </div>

                    {/* ---- Detalles (specifications = mapa libre) ---- */}
                    <div className="pt-4">
                      <details open className="group border-y border-border py-4">
                        <summary className="flex cursor-pointer list-none items-center justify-between text-title-md">
                          Details
                          <ChevronDown size={20} className="text-muted transition-transform duration-200 group-open:rotate-180" />
                        </summary>
                        {specs.length > 0 || product.inventory?.location ? (
                          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-body-md">
                            {specs.map(([key, value]) => (
                              <div key={key} className="contents">
                                <dt className="text-muted">{formatKey(key)}</dt>
                                <dd>{formatSpecValue(value)}</dd>
                              </div>
                            ))}
                            {product.inventory?.location && (
                              <div className="contents">
                                <dt className="text-muted">Warehouse</dt>
                                <dd>{product.inventory.location}</dd>
                              </div>
                            )}
                          </dl>
                        ) : (
                          <p className="mt-3 text-body-md text-muted">No additional details for this product.</p>
                        )}
                      </details>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* ======================= REVIEWS ======================= */}
            <section className="border-t border-border bg-primary py-16" aria-labelledby="reviews-title">
              <div className="mx-auto max-w-4xl px-6 lg:px-8">
                <div className="mb-8 flex flex-wrap items-baseline justify-between gap-2">
                  <h2 id="reviews-title" className="text-headline-md">Reviews</h2>
                  {product.totalReviews > 0 && (
                    <p className="flex items-center gap-1.5 text-body-md text-muted tabular-nums">
                      <Star size={14} className="fill-current text-ter" />
                      {product.averageRating.toFixed(1)} · {product.totalReviews} reviews
                    </p>
                  )}
                </div>

                {/* Dejar review: solo con sesión */}
                {session ? (
                  <ReviewForm onSubmit={submitReview} />
                ) : (
                  <p className="mb-8 rounded-2xl bg-sub p-5 text-body-md text-muted">
                    <Link href="/login" className="text-ter underline">Sign in</Link> to leave a review.
                  </p>
                )}

                {/* Lista paginada */}
                {!reviews || reviews.content.length === 0 ? (
                  <p className="py-10 text-center text-body-md text-muted">
                    {reviewsLoading ? "Loading reviews…" : "No reviews yet."}
                  </p>
                ) : (
                  <>
                    <ul className="divide-y divide-border" aria-busy={reviewsLoading}>
                      {reviews.content.map((r) => (
                        <li key={r.reviewId} className="flex flex-col gap-2 py-5">
                          <div className="flex items-center justify-between gap-3">
                            <span className="text-title-md">{r.userName}</span>
                            <span className="text-label-sm text-muted">{formatDate(r.createdAt)}</span>
                          </div>
                          <Stars value={r.rating} />
                          <p className="text-body-md text-muted">{r.comment}</p>
                        </li>
                      ))}
                    </ul>

                    {reviews.totalPages > 1 && (
                      <div className="mt-8 flex items-center justify-center gap-4">
                        <button
                          onClick={() => setReviewsPage((p) => p - 1)}
                          disabled={reviewsPage === 0 || reviewsLoading}
                          aria-label="Previous reviews"
                          className="flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-200 hover:bg-hover disabled:text-muted disabled:hover:bg-transparent"
                        >
                          <ChevronLeft size={18} />
                        </button>
                        <span className="text-body-md tabular-nums text-muted">
                          {reviewsPage + 1} / {reviews.totalPages}
                        </span>
                        <button
                          onClick={() => setReviewsPage((p) => p + 1)}
                          disabled={reviewsPage >= reviews.totalPages - 1 || reviewsLoading}
                          aria-label="Next reviews"
                          className="flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-200 hover:bg-hover disabled:text-muted disabled:hover:bg-transparent"
                        >
                          <ChevronRight size={18} />
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </section>

            {/* ======================= YOU MAY ALSO LIKE (slider) ======================= */}
            <RelatedSlider products={RELATED_PLACEHOLDER} />
          </>
        )}
      </main>

      <FooterPublicLayout />
    </div>
  );
}

/* ============================================================
   Sub-componentes (viven en este mismo archivo)
   ============================================================ */

function Message({ title, text, action }: { title: string; text: string; action: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-4 py-32 text-center">
      <h1 className="text-headline-md">{title}</h1>
      <p className="text-body-md text-muted">{text}</p>
      {action}
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8 lg:py-16" aria-hidden>
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
        <div className="aspect-square animate-pulse rounded-2xl bg-sub" />
        <div className="flex flex-col gap-4">
          <div className="h-6 w-24 animate-pulse rounded-full bg-sub" />
          <div className="h-9 w-4/5 animate-pulse rounded bg-sub" />
          <div className="h-4 w-1/3 animate-pulse rounded bg-sub" />
          <div className="h-8 w-40 animate-pulse rounded bg-sub" />
          <div className="h-20 w-full animate-pulse rounded bg-sub" />
          <div className="h-12 w-full animate-pulse rounded-full bg-sub" />
        </div>
      </div>
    </div>
  );
}

/* Estrellas de solo lectura */
function Stars({ value }: { value: number }) {
  return (
    <span className="flex items-center gap-0.5 text-ter" aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={14} fill={n <= Math.round(value) ? "currentColor" : "none"} />
      ))}
    </span>
  );
}

/* Formulario de review (solo se muestra con sesión) */
function ReviewForm({ onSubmit }: { onSubmit: (d: { rating: number; comment: string }) => void }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  const send = () => {
    if (rating === 0) return;
    onSubmit({ rating, comment: comment.trim() });
    setRating(0);
    setComment("");
  };

  return (
    <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-border bg-sub p-5">
      <p className="text-title-md">Write a review</p>

      <div className="flex items-center gap-1" role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={rating === n}
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
            onClick={() => setRating(n)}
            className="rounded-full p-1 text-ter transition-transform duration-150 hover:scale-110"
          >
            <Star size={22} fill={n <= rating ? "currentColor" : "none"} />
          </button>
        ))}
      </div>

      <label className="sr-only" htmlFor="review-comment">Your review</label>
      <textarea
        id="review-comment"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        rows={4}
        placeholder="What did you think of this product?"
        className="w-full resize-y rounded-2xl border border-border bg-primary px-4 py-3 text-body-md focus:border-ter focus:outline-none"
      />

      <div>
        <button
          onClick={send}
          disabled={rating === 0}
          className="rounded-full bg-ter px-6 py-2.5 text-label-lg text-primary transition-colors duration-200 hover:bg-ter/90 disabled:bg-disabled disabled:text-muted"
        >
          Submit review
        </button>
      </div>
    </div>
  );
}

/* Slider horizontal con scroll-snap y flechas (sin librerías) */
function RelatedSlider({ products }: { products: RelatedProduct[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const sync = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    sync();
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, [sync, products.length]);

  const scrollByPage = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.9, behavior: "smooth" });
  };

  if (products.length === 0) return null;

  const arrowCls =
    "flex h-10 w-10 items-center justify-center rounded-full border border-border bg-primary transition-colors duration-200 hover:bg-hover disabled:text-muted disabled:hover:bg-primary";

  return (
    <section className="border-t border-border bg-primary py-16" aria-labelledby="related-title">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mb-8 flex items-center justify-between gap-4">
          <h2 id="related-title" className="text-headline-md">You may also like</h2>
          <div className="flex gap-2">
            <button onClick={() => scrollByPage(-1)} disabled={!canPrev} aria-label="Previous products" className={arrowCls}>
              <ChevronLeft size={18} />
            </button>
            <button onClick={() => scrollByPage(1)} disabled={!canNext} aria-label="Next products" className={arrowCls}>
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          onScroll={sync}
          className="-mx-1 flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth px-1 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {products.map((r) => (
            <Link
              key={r.productId}
              href={`/products/${r.productId}`}
              className="flex w-64 shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-border bg-primary transition-colors duration-200 hover:border-selected sm:w-72"
            >
              <div className="aspect-square overflow-hidden bg-sub">
                {r.image ? (
                  <img src={r.image} alt={r.name} className="h-full w-full object-cover" />
                ) : (
                  <span className="flex h-full w-full items-center justify-center text-muted">
                    <ImageOff size={28} strokeWidth={1.5} />
                  </span>
                )}
              </div>
              <div className="flex flex-col gap-1 p-5">
                {r.category && <span className="text-label-sm text-muted">{r.category}</span>}
                <h3 className="line-clamp-1 text-title-md">{r.name}</h3>
                <span className="text-body-md tabular-nums">{formatPrice(r.price)}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}