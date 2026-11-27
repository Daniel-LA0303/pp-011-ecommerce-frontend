"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Search, User, ShoppingBag, Palette, X, Check, Star,
  Heart, Minus, Plus, ChevronDown,
} from "lucide-react";
import { useAppTheme } from "@/features/contexts/theme/hook/useAppTheme";
import FooterPublicLayout from "@/shared/ui/layouts/footer-public-layout";

/* ============================================================
   TYPES
   Mirror of GetProductByIdPublicDTO (Java -> TypeScript)
   UUID -> string | BigDecimal -> number | LocalDateTime -> ISO string
   Map<String, Object> -> Record<string, unknown>
   ============================================================ */

// ASSUMED shapes: send me the real records (CategoryPublicDTO, InventoryPublicDTO,
// ImagePublicDTO) and I adjust these three interfaces.
interface CategoryPublic {
  categoryId: string;
  name: string;
}
interface InventoryPublic {
  quantity: number; // available stock
}
interface ImagePublic {
  imageId: string;
  url: string;
  isPrimary: boolean;
}

interface Product {
  productId: string;
  name: string;
  description: string;
  price: number;
  discountedPrice: number;
  averageRating: number;
  totalReviews: number;
  isPromo: boolean;
  discountPercentage: number;
  image: string | null;
  sku: string;
  inventoryStatus: boolean; // true = in stock
  createdAt: string;
  promoEndsAt: string | null;
  status: string;
  isNew: boolean;
  specifications: Record<string, unknown> | null;
  categories: CategoryPublic[];
  inventory: InventoryPublic | null;
  images: ImagePublic[];
}

// "You may also like" comes from a list endpoint (ProductFilterResponseDTO),
// both DTOs share these fields, so we only pick what the card needs
type RelatedProduct = Pick<
  Product,
  "productId" | "name" | "description" | "price" | "isPromo" | "discountedPrice" | "image"
>;

/* ============================================================
   FAKE BACKEND
   Replace with real fetches later (features/products/api):
   GET /products/{id}  and  GET /products?category=...
   Ids 1-6 match the ones used in the Products page, so the links work.
   ============================================================ */

// Small builder so the fake list stays short; override any field with `extra`
const mk = (
  n: number,
  name: string,
  description: string,
  price: number,
  category: string,
  extra: Partial<Product> = {}
): Product => ({
  productId: `a1f0c6de-${String(n).padStart(4, "0")}-4b1a-9a10-000000000000`,
  name,
  description,
  price,
  discountedPrice: price,
  averageRating: 4.6,
  totalReviews: 20,
  isPromo: false,
  discountPercentage: 0,
  image: `/products/${n}.jpg`,
  sku: `SKU-${n}`,
  inventoryStatus: true,
  createdAt: "2026-01-01T10:00:00",
  promoEndsAt: null,
  status: "ACTIVE",
  isNew: false,
  specifications: { material: "Brushed stainless steel", weight_g: 92, warranty: "2 years" },
  categories: [{ categoryId: `cat-${category}`, name: category }],
  inventory: { quantity: 20 },
  images: [
    { imageId: `${n}-a`, url: `/products/${n}.jpg`, isPrimary: true },
    { imageId: `${n}-b`, url: `/products/${n}-2.jpg`, isPrimary: false },
    { imageId: `${n}-c`, url: `/products/${n}-3.jpg`, isPrimary: false },
    { imageId: `${n}-d`, url: `/products/${n}-4.jpg`, isPrimary: false },
  ],
  ...extra,
});

const FAKE_DB: Product[] = [
  mk(1, "Field Chrono 38", "Machined from 316L brushed stainless steel with a bead-blasted matte black dial, anti-reflective sapphire crystal, and quick-release Italian calfskin strap.", 280, "Watches", {
    isNew: true, totalReviews: 18,
    specifications: { case_diameter: "38 mm", profile: "9.2 mm", water_resistance: "5 ATM", movement: "Swiss Ronda 515", battery_reserve: "45 months" },
    inventory: { quantity: 24 },
  }),
  mk(2, "Monolith Desk Speaker", "Anodized aluminum with warm acoustics.", 400, "Audio", {
    isPromo: true, discountPercentage: 15, discountedPrice: 340, promoEndsAt: "2026-12-01T23:59:00", totalReviews: 132, averageRating: 4.8,
    specifications: { drivers: "2 x 40 mm", connectivity: "Bluetooth 5.3, USB-C", battery: "12 h" },
  }),
  mk(3, "Canvas Weekender Tote", "Heavyweight sand canvas with bridle trim.", 215, "Bags", {
    totalReviews: 9, inventory: { quantity: 3 },
    specifications: { material: "Waxed canvas", capacity: "32 L", closure: "Brass zip" },
  }),
  mk(4, "Opal Table Lamp", "Spun aluminum with diffused opal glass.", 195, "Home", { isNew: true, totalReviews: 61 }),
  mk(5, "Gooseneck Kettle", "Matte off-white steel with walnut handle.", 145, "Home", {
    inventoryStatus: false, inventory: { quantity: 0 }, totalReviews: 74,
  }),
  mk(6, "Travertine Catchall", "Carved natural stone desk organizer.", 80, "Accessories", {
    isPromo: true, discountPercentage: 15, discountedPrice: 68, promoEndsAt: "2026-11-30T23:59:00", totalReviews: 7,
  }),
];

// Simulates GET /products/{id}. Resolves null when the id does not exist (404)
const fakeFetchProduct = (id: string) =>
  new Promise<Product | null>((resolve) =>
    setTimeout(
      () =>
        resolve(
          FAKE_DB.find(
            (p) => p.productId === id || p.productId === `a1f0c6de-${id.padStart(4, "0")}-4b1a-9a10-000000000000`
          ) ?? null
        ),
      400
    )
  );

// Simulates GET /products?category=...&size=4 (same category first, excluding itself)
const fakeFetchRelated = (excludeId: string, category?: string) =>
  new Promise<RelatedProduct[]>((resolve) =>
    setTimeout(() => {
      const others = FAKE_DB.filter((p) => p.productId !== excludeId);
      const sameCategory = others.filter((p) => p.categories.some((c) => c.name === category));
      const rest = others.filter((p) => !sameCategory.includes(p));
      resolve([...sameCategory, ...rest].slice(0, 4));
    }, 300)
  );

/* ============================================================
   HELPERS
   (formatPrice, formatDate and PriceTag repeat from Home / Products,
   so they are good candidates for shared/helpers and shared/ui)
   ============================================================ */
const navLinks = [
  { label: "Home", href: "/" },
  { label: "Products", href: "/products" },
  { label: "New In", href: "/products" },
  { label: "Stories", href: "/" },
];

// Change the currency here once the backend defines it
const formatPrice = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);

// "2026-12-01T23:59:00" -> "Dec 1"
const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });

// "case_diameter" -> "Case diameter"
const formatKey = (key: string) => {
  const text = key.replace(/_/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
};

// Here the stock comes from inventory.quantity, so it is passed in separately
const getBadge = (p: Product, stock: number) => {
  if (!p.inventoryStatus) return { label: "Sold out", style: "bg-disabled text-muted" };
  if (p.isPromo) return { label: `-${Math.round(p.discountPercentage)}%`, style: "bg-ter text-primary" };
  if (p.isNew) return { label: "New", style: "bg-badge-new text-on-badge-new" };
  if (stock <= 5) return { label: "Limited", style: "bg-badge-limited text-on-badge-limited" };
  if (p.totalReviews >= 50) return { label: "Popular", style: "bg-badge-popular text-on-badge-popular" };
  return null;
};

// Could be a component (shared/ui/PriceTag): regular or discounted price
function PriceTag({ p, large = false }: { p: Pick<Product, "isPromo" | "price" | "discountedPrice">; large?: boolean }) {
  const main = large ? "text-title-lg" : "text-label-lg";
  if (!p.isPromo) {
    return <span className={`${main} tabular-nums`}>{formatPrice(p.price)}</span>;
  }
  return (
    <span className="flex items-baseline gap-2 tabular-nums">
      <span className={main}>{formatPrice(p.discountedPrice)}</span>
      <span className="text-label-sm text-muted line-through">{formatPrice(p.price)}</span>
    </span>
  );
}

/* ============================================================
   PRODUCT DETAIL CONTENT
   The whole page body. It is wrapped in <Suspense> at the bottom of the
   file because useParams() reads request-time data (the id).
   ============================================================ */
function ProductDetailContent() {
  // The [id] folder name becomes the "id" param of the URL
  const { id } = useParams<{ id: string }>();

  // --- Theme (comes from your ThemeContext) ---
  const { theme, setTheme, themes, mounted } = useAppTheme();

  // --- Product state ---
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<RelatedProduct[]>([]);
  const [loading, setLoading] = useState(true);

  // --- Purchase UI state ---
  const [selectedImage, setSelectedImage] = useState(0);
  const [qty, setQty] = useState(1);
  const [saved, setSaved] = useState(false);

  // --- Other UI state ---
  // Replace cartCount with your CartContext later
  const [cartCount, setCartCount] = useState(0);
  const [themeOpen, setThemeOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");

  // Load the product every time the id in the URL changes
  useEffect(() => {
    let ignore = false; // avoids using an old response if the id changed meanwhile
    setLoading(true);
    setSelectedImage(0);
    setQty(1);
    setSaved(false);

    fakeFetchProduct(id).then((res) => {
      if (ignore) return;
      setProduct(res);
      setLoading(false);
    });

    return () => {
      ignore = true;
    };
  }, [id]);

  // Load "You may also like" once we know the product and its category
  useEffect(() => {
    if (!product) return;
    let ignore = false;

    fakeFetchRelated(product.productId, product.categories[0]?.name).then((res) => {
      if (!ignore) setRelated(res);
    });

    return () => {
      ignore = true;
    };
  }, [product]);

  // Derived values (computed on each render, no extra state needed)
  const stock = product?.inventory?.quantity ?? 0;
  const canBuy = !!product && product.inventoryStatus && stock > 0;
  const badge = product ? getBadge(product, stock) : null;
  const specs = Object.entries(product?.specifications ?? {});

  // Gallery: use the images list, or fall back to the main image
  const gallery = product
    ? product.images.length > 0
      ? product.images.map((i) => i.url)
      : product.image
        ? [product.image]
        : []
    : [];

  // --- Functions ---
  // Stepper: keeps the quantity between 1 and the available stock
  const changeQty = (delta: number) => {
    setQty((prev) => Math.min(Math.max(1, prev + delta), Math.max(1, stock)));
  };

  // Adds the chosen quantity to the cart
  const addToCart = () => setCartCount((prev) => prev + qty);

  const isSignIn = authMode === "signin";

  return (
    <div className="flex min-h-screen flex-col bg-primary text-ter">

      <main className="flex-1">
        {/* Loading state */}
        {loading && <p className="py-32 text-center text-body-md text-muted">Loading...</p>}

        {/* Not found state (the backend returned 404 / null for this id) */}
        {!loading && !product && (
          <div className="flex flex-col items-center gap-4 py-32 text-center">
            <h1 className="text-headline-md">Product not found</h1>
            <p className="text-body-md text-muted">This product does not exist or is no longer available.</p>
            <Link href="/products" className="rounded-full bg-ter px-7 py-3 text-label-lg text-primary transition-colors duration-200 hover:bg-ter/90">
              Back to products
            </Link>
          </div>
        )}

        {!loading && product && (
          <>
            {/* ======================= BREADCRUMB ======================= */}
            <div className="bg-sub py-4">
              <div className="mx-auto max-w-7xl px-6 lg:px-8">
                <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-body-md text-muted">
                  <Link href="/products" className="transition-colors duration-200 hover:text-ter">Products</Link>
                  {product.categories[0] && (
                    <>
                      <span aria-hidden="true">/</span>
                      <Link href="/products" className="transition-colors duration-200 hover:text-ter">
                        {product.categories[0].name}
                      </Link>
                    </>
                  )}
                  <span aria-hidden="true">/</span>
                  <span className="text-ter">{product.name}</span>
                </nav>
              </div>
            </div>

            {/* ======================= PRODUCT DETAIL ======================= */}
            <section className="bg-primary py-12 lg:py-16">
              <div className="mx-auto max-w-7xl px-6 lg:px-8">
                <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-2">
                  {/* ---- LEFT: gallery ----
                      Could be a component: <ProductGallery images={gallery} /> */}
                  <div className="flex flex-col gap-3">
                    <div className="aspect-square w-full overflow-hidden rounded-2xl border border-border bg-sub">
                      {gallery[selectedImage] && (
                        <img src={gallery[selectedImage]} alt={product.name} className="h-full w-full object-cover" />
                      )}
                    </div>

                    {/* Thumbnails: the selected one gets a dark border */}
                    {gallery.length > 1 && (
                      <div className="grid grid-cols-4 gap-3">
                        {gallery.slice(0, 4).map((url, i) => (
                          <button
                            key={url}
                            onClick={() => setSelectedImage(i)}
                            aria-label={`Show image ${i + 1}`}
                            className={`aspect-square overflow-hidden rounded-2xl bg-sub transition-colors duration-200 ${
                              selectedImage === i ? "border-2 border-ter" : "border border-border hover:border-selected"
                            }`}
                          >
                            <img src={url} alt="" className="h-full w-full object-cover" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* ---- RIGHT: info and actions ---- */}
                  <div className="flex flex-col gap-6">
                    <div className="flex flex-col gap-3">
                      {badge && (
                        <div>
                          <span className={`rounded-full px-2.5 py-0.5 text-label-sm ${badge.style}`}>{badge.label}</span>
                        </div>
                      )}

                      <h1 className="text-headline-md">{product.name}</h1>

                      {/* Rating + SKU */}
                      <div className="flex items-center gap-3 text-label-sm text-muted">
                        {product.totalReviews > 0 && (
                          <span className="flex items-center gap-1 tabular-nums">
                            <Star size={12} className="fill-current" />
                            {product.averageRating.toFixed(1)} ({product.totalReviews} reviews)
                          </span>
                        )}
                        <span>SKU {product.sku}</span>
                      </div>

                      <PriceTag p={product} large />
                      {product.isPromo && product.promoEndsAt && (
                        <p className="text-label-sm text-muted">Sale ends {formatDate(product.promoEndsAt)}</p>
                      )}

                      <p className="max-w-prose text-body-md leading-relaxed text-muted">{product.description}</p>

                      {/* Stock hint: only when it is running low */}
                      {canBuy && stock <= 5 && (
                        <p className="text-label-sm text-muted">Only {stock} left in stock</p>
                      )}
                    </div>

                    {/* Quantity + actions */}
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
                          {canBuy ? "Add to cart" : "Sold out"}
                        </button>
                      </div>

                      {/* Save toggle (local state for now, later a wishlist endpoint) */}
                      <button
                        onClick={() => setSaved((v) => !v)}
                        aria-pressed={saved}
                        className="flex w-full items-center justify-center gap-2 rounded-full bg-sub px-6 py-3 text-label-lg transition-colors duration-200 hover:bg-hover"
                      >
                        <Heart size={16} className={saved ? "fill-current" : ""} />
                        {saved ? "Saved" : "Save"}
                      </button>
                    </div>

                    {/* ---- Collapsible sections ----
                        Native <details>: opens and closes without any state.
                        Could be a component: <Accordion /> */}
                    <div className="pt-4">
                      <details open className="group border-t border-border py-4">
                        <summary className="flex cursor-pointer list-none items-center justify-between text-title-md">
                          Details
                          <ChevronDown size={20} className="text-muted transition-transform duration-200 group-open:rotate-180" />
                        </summary>
                        {/* specifications comes from the backend as a free key/value map */}
                        {specs.length > 0 ? (
                          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-body-md">
                            {specs.map(([key, value]) => (
                              <div key={key} className="contents">
                                <dt className="text-muted">{formatKey(key)}</dt>
                                <dd>{String(value)}</dd>
                              </div>
                            ))}
                          </dl>
                        ) : (
                          <p className="mt-3 text-body-md text-muted">No additional details for this product.</p>
                        )}
                      </details>

                      {/* Shipping and returns are store-wide copy, not part of the DTO */}
                      <details className="group border-t border-border py-4">
                        <summary className="flex cursor-pointer list-none items-center justify-between text-title-md">
                          Shipping
                          <ChevronDown size={20} className="text-muted transition-transform duration-200 group-open:rotate-180" />
                        </summary>
                        <p className="mt-3 text-body-md leading-relaxed text-muted">
                          Complimentary carbon-neutral courier delivery on orders over $150. Dispatches from our studio within 24 hours.
                        </p>
                      </details>

                      <details className="group border-y border-border py-4">
                        <summary className="flex cursor-pointer list-none items-center justify-between text-title-md">
                          Returns
                          <ChevronDown size={20} className="text-muted transition-transform duration-200 group-open:rotate-180" />
                        </summary>
                        <p className="mt-3 text-body-md leading-relaxed text-muted">
                          Unworn items may be returned in their original presentation box within 30 days for a full refund or exchange.
                        </p>
                      </details>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* ======================= YOU MAY ALSO LIKE =======================
                Could be a component: <RelatedProducts products={related} /> */}
            {related.length > 0 && (
              <section className="border-t border-border bg-primary py-16">
                <div className="mx-auto max-w-7xl px-6 lg:px-8">
                  <h2 className="mb-8 text-headline-md">You may also like</h2>
                  <div className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {related.map((r) => (
                      <Link
                        key={r.productId}
                        href={`/products/${r.productId}`}
                        className="flex flex-col overflow-hidden rounded-2xl border border-border bg-primary transition-colors duration-200 hover:border-selected"
                      >
                        <div className="aspect-square overflow-hidden bg-sub">
                          {r.image && <img src={r.image} alt={r.name} className="h-full w-full object-cover" />}
                        </div>
                        <div className="flex flex-col gap-1.5 p-5">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-title-md">{r.name}</h3>
                            <PriceTag p={r} />
                          </div>
                          <p className="line-clamp-1 text-body-md text-muted">{r.description}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </section>
            )}
          </>
        )}
      </main>

      {/* ======================= FOOTER =======================
          Could be a component: <Footer /> */}
      <FooterPublicLayout />
    </div>
  );
}

/* ============================================================
   PAGE EXPORT
   Suspense lets Next prerender the shell and wait for the request-time
   data (the id) before rendering ProductDetailContent.
   ============================================================ */
export default function ProductDetailPage() {
  return (
    <Suspense fallback={<p className="p-8 text-body-md text-muted">Loading...</p>}>
      <ProductDetailContent />
    </Suspense>
  );
}