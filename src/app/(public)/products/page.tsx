"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Search, User, ShoppingBag, Palette, X, Check, Star, SlidersHorizontal,
} from "lucide-react";
import { useAppTheme } from "@/features/contexts/theme/hook/useAppTheme";
import FooterPublicLayout from "@/shared/ui/layouts/footer-public-layout";

/* ============================================================
   TYPES
   Mirror of ProductFilterResponseDTO (Java -> TypeScript)
   UUID -> string | BigDecimal -> number | LocalDateTime -> ISO string
   ============================================================ */
interface Product {
  productId: string;
  name: string;
  description: string;
  price: number;
  averageRating: number;
  totalReviews: number;
  isPromo: boolean;
  discountPercentage: number;
  discountedPrice: number;
  promoEndsAt: string | null;
  isNew: boolean;
  image: string | null;
  sku: string;
  inventoryStatus: boolean; // true = in stock
  createdAt: string;
  quantity: number; // available stock
  categories: string[];
}

type SortOption = "newest" | "price-asc" | "price-desc";

interface ProductQuery {
  category: string; // "All" = no category filter
  sort: SortOption;
  onlyInStock: boolean;
  onlyPromo: boolean;
  page: number; // zero-based
}

interface ProductPage {
  items: Product[];
  total: number; // total matches (not just this page)
}

/* ============================================================
   FAKE BACKEND
   Replace fakeFetchProducts with a real fetch later (features/products/api).
   The real backend should do the filtering, sorting and paging.
   ============================================================ */
const PAGE_SIZE = 12;

// Small builder so the fake list stays short; override any field with `extra`
const mk = (
  n: number,
  name: string,
  description: string,
  price: number,
  categories: string[],
  extra: Partial<Product> = {}
): Product => ({
  productId: `a1f0c6de-${String(n).padStart(4, "0")}-4b1a-9a10-000000000000`,
  name,
  description,
  price,
  averageRating: 4.5,
  totalReviews: 20,
  isPromo: false,
  discountPercentage: 0,
  discountedPrice: price,
  promoEndsAt: null,
  isNew: false,
  image: `/products/${n}.jpg`,
  sku: `SKU-${n}`,
  inventoryStatus: true,
  createdAt: "2026-01-01T10:00:00",
  quantity: 20,
  categories,
  ...extra,
});

const FAKE_DB: Product[] = [
  mk(1, "Field Chrono 38", "Brushed steel case with matte dial.", 280, ["Watches"], { isNew: true, createdAt: "2026-11-20T10:00:00", averageRating: 4.6, totalReviews: 18 }),
  mk(2, "Monolith Desk Speaker", "Anodized aluminum with warm acoustics.", 400, ["Audio", "Home"], { isPromo: true, discountPercentage: 15, discountedPrice: 340, promoEndsAt: "2026-12-01T23:59:00", totalReviews: 132, averageRating: 4.8, createdAt: "2026-06-02T10:00:00" }),
  mk(3, "Canvas Weekender Tote", "Heavyweight sand canvas with bridle trim.", 215, ["Bags"], { quantity: 3, totalReviews: 9, createdAt: "2026-03-14T10:00:00" }),
  mk(4, "Opal Table Lamp", "Spun aluminum with diffused opal glass.", 195, ["Home"], { isNew: true, createdAt: "2026-11-18T10:00:00", totalReviews: 61, averageRating: 4.7 }),
  mk(5, "Gooseneck Kettle", "Matte off-white steel with walnut handle.", 145, ["Home"], { inventoryStatus: false, quantity: 0, createdAt: "2025-11-10T10:00:00", totalReviews: 74 }),
  mk(6, "Travertine Catchall", "Carved natural stone desk organizer.", 80, ["Accessories", "Home"], { isPromo: true, discountPercentage: 15, discountedPrice: 68, promoEndsAt: "2026-11-30T23:59:00", createdAt: "2026-02-10T10:00:00", totalReviews: 7, averageRating: 4.2 }),
  mk(7, "Studio Over-Ear", "Brushed silver with memory foam cushions.", 390, ["Audio"], { isNew: true, createdAt: "2026-11-22T10:00:00", totalReviews: 5, averageRating: 4.9 }),
  mk(8, "Oat Stoneware Vase", "Hand-thrown matte stoneware vessel.", 92, ["Home"], { quantity: 4, createdAt: "2026-04-01T10:00:00" }),
  mk(9, "Pebble Cardholder", "Vegetable-tanned leather in warm taupe.", 85, ["Accessories"], { totalReviews: 88, averageRating: 4.7, createdAt: "2026-05-01T10:00:00" }),
  mk(10, "Silent Desk Clock", "Sweep-second movement in milled aluminum.", 130, ["Watches", "Home"], { createdAt: "2026-07-12T10:00:00" }),
  mk(11, "Smoked Glass Carafe", "Hand-blown borosilicate with nesting cup.", 74, ["Home"], { isNew: true, createdAt: "2026-11-15T10:00:00" }),
  mk(12, "Chrono Travel Case", "Suede-lined single watch travel box.", 110, ["Accessories", "Watches"], { quantity: 2, createdAt: "2026-08-20T10:00:00" }),
  mk(13, "Linen Day Backpack", "Washed linen blend with leather straps.", 260, ["Bags"], { createdAt: "2026-09-05T10:00:00", totalReviews: 53 }),
  mk(14, "Minimal Dress Watch", "Ultra-thin case with sapphire crystal.", 520, ["Watches"], { isPromo: true, discountPercentage: 10, discountedPrice: 468, promoEndsAt: "2026-12-05T23:59:00", createdAt: "2026-10-01T10:00:00", totalReviews: 40 }),
  mk(15, "Pocket Speaker", "Pocket-size speaker in soft-touch finish.", 120, ["Audio", "Accessories"], { createdAt: "2026-10-12T10:00:00", totalReviews: 66 }),
  mk(16, "Leather Key Tray", "Stitched leather valet tray.", 58, ["Accessories"], { createdAt: "2026-02-28T10:00:00" }),
];

// Simulates GET /products?category=&sort=&page=... (filter + sort + paginate)
const fakeFetchProducts = (q: ProductQuery) =>
  new Promise<ProductPage>((resolve) =>
    setTimeout(() => {
      let list = FAKE_DB.filter(
        (p) =>
          (q.category === "All" || p.categories.includes(q.category)) &&
          (!q.onlyInStock || p.inventoryStatus) &&
          (!q.onlyPromo || p.isPromo)
      );

      // Sort by the price the customer actually pays
      const finalPrice = (p: Product) => (p.isPromo ? p.discountedPrice : p.price);
      list = [...list].sort((a, b) => {
        if (q.sort === "price-asc") return finalPrice(a) - finalPrice(b);
        if (q.sort === "price-desc") return finalPrice(b) - finalPrice(a);
        return b.createdAt.localeCompare(a.createdAt); // newest first
      });

      resolve({
        items: list.slice(q.page * PAGE_SIZE, (q.page + 1) * PAGE_SIZE),
        total: list.length,
      });
    }, 400)
  );

/* ============================================================
   HELPERS
   (formatPrice, formatDate, getBadge and PriceTag are the same as in Home,
   so they are good candidates for shared/helpers and shared/ui)
   ============================================================ */
const navLinks = [
  { label: "Home", href: "/" },
  { label: "Products", href: "/products" },
  { label: "New In", href: "/products" },
  { label: "Stories", href: "/" },
];

// Would come from a categories endpoint
const CATEGORIES = ["All", "Watches", "Audio", "Bags", "Home", "Accessories"];

const SORT_LABELS: Record<SortOption, string> = {
  newest: "Sort by: Newest",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
};

// Change the currency here once the backend defines it
const formatPrice = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);

// The backend sends flags; the frontend decides which badge to show (first match wins)
const getBadge = (p: Product) => {
  if (!p.inventoryStatus) return { label: "Sold out", style: "bg-disabled text-muted" };
  if (p.isPromo) return { label: `-${Math.round(p.discountPercentage)}%`, style: "bg-ter text-primary" };
  if (p.isNew) return { label: "New", style: "bg-badge-new text-on-badge-new" };
  if (p.quantity <= 5) return { label: "Limited", style: "bg-badge-limited text-on-badge-limited" };
  if (p.totalReviews >= 50) return { label: "Popular", style: "bg-badge-popular text-on-badge-popular" };
  return null;
};

// Could be a component (shared/ui/PriceTag): regular or discounted price
function PriceTag({ p }: { p: Product }) {
  if (!p.isPromo) {
    return <span className="text-label-lg tabular-nums">{formatPrice(p.price)}</span>;
  }
  return (
    <span className="flex items-baseline gap-2 tabular-nums">
      <span className="text-label-lg">{formatPrice(p.discountedPrice)}</span>
      <span className="text-label-sm text-muted line-through">{formatPrice(p.price)}</span>
    </span>
  );
}

/* ============================================================
   PRODUCTS PAGE
   ============================================================ */
export default function ProductsPage() {

  // --- Catalog state ---
  const [items, setItems] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  // --- Filters (these are what we send to the backend) ---
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState<SortOption>("newest");
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [onlyPromo, setOnlyPromo] = useState(false);
  const [page, setPage] = useState(0);
  const [filtersOpen, setFiltersOpen] = useState(false);



  // Fetch whenever a filter or the page changes.
  // Page 0 replaces the list, next pages are appended ("Load more").
  useEffect(() => {
    let ignore = false; // avoids using an old response if filters changed meanwhile
    setLoading(true);

    fakeFetchProducts({ category, sort, onlyInStock, onlyPromo, page }).then((res) => {
      if (ignore) return;
      setItems((prev) => (page === 0 ? res.items : [...prev, ...res.items]));
      setTotal(res.total);
      setLoading(false);
    });

    return () => {
      ignore = true;
    };
  }, [category, sort, onlyInStock, onlyPromo, page]);

  // --- Functions ---
  // Any filter change goes back to the first page
  const changeCategory = (value: string) => {
    setCategory(value);
    setPage(0);
  };
  const changeSort = (value: SortOption) => {
    setSort(value);
    setPage(0);
  };
  const toggleStock = () => {
    setOnlyInStock((v) => !v);
    setPage(0);
  };
  const togglePromo = () => {
    setOnlyPromo((v) => !v);
    setPage(0);
  };

  const hasMore = items.length < total;
  const activeFilters = Number(onlyInStock) + Number(onlyPromo);

  return (
    <div className="flex min-h-screen flex-col bg-primary text-ter">
     

      <main className="flex-1">
        {/* ======================= PAGE HEADER + CHIPS =======================
            Could be a component: <CategoryChips /> */}
        <section className="bg-sub py-12 lg:py-16">
          <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 lg:px-8">
            <div>
              <h1 className="text-headline-lg-mobile md:text-headline-lg">Products</h1>
              <p className="mt-2 max-w-xl text-body-md text-muted">
                Quiet essentials across timepieces, audio, carry, and home.
              </p>
            </div>

            {/* Category chips: the selected one is filled */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  aria-pressed={category === c}
                  onClick={() => changeCategory(c)}
                  className={`shrink-0 rounded-full px-4 py-2 text-body-md transition-colors duration-200 ${
                    category === c ? "bg-ter text-primary" : "bg-primary hover:bg-hover"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* ======================= CATALOG ======================= */}
        <section className="bg-primary py-12 lg:py-16">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            {/* ---- Compact filter bar ----
                Could be a component: <FilterBar /> */}
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <p className="text-body-md text-muted tabular-nums">{total} objects</p>

              <div className="flex flex-wrap items-center gap-3">
                <label className="sr-only" htmlFor="sort-select">Sort by</label>
                <select
                  id="sort-select"
                  value={sort}
                  onChange={(e) => changeSort(e.target.value as SortOption)}
                  className="rounded-full border border-border bg-primary px-4 py-2 text-body-md focus:border-ter focus:outline-none"
                >
                  {(Object.keys(SORT_LABELS) as SortOption[]).map((s) => (
                    <option key={s} value={s}>{SORT_LABELS[s]}</option>
                  ))}
                </select>

                <label className="sr-only" htmlFor="category-select">Category</label>
                <select
                  id="category-select"
                  value={category}
                  onChange={(e) => changeCategory(e.target.value)}
                  className="rounded-full border border-border bg-primary px-4 py-2 text-body-md focus:border-ter focus:outline-none"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c === "All" ? "Category: All" : c}</option>
                  ))}
                </select>

                <button
                  onClick={() => setFiltersOpen((v) => !v)}
                  aria-expanded={filtersOpen}
                  className="inline-flex items-center gap-2 rounded-full bg-sub px-4 py-2 text-label-lg transition-colors duration-200 hover:bg-hover"
                >
                  <SlidersHorizontal size={16} />
                  Filters{activeFilters > 0 && ` · ${activeFilters}`}
                </button>
              </div>
            </div>

            {/* Extra filters (collapsed by default so the page stays light) */}
            {filtersOpen && (
              <div className="mb-8 flex flex-wrap items-center gap-2">
                <button
                  aria-pressed={onlyInStock}
                  onClick={toggleStock}
                  className={`rounded-full border border-border px-4 py-2 text-body-md transition-colors duration-200 ${
                    onlyInStock ? "bg-selected" : "hover:bg-hover"
                  }`}
                >
                  In stock only
                </button>
                <button
                  aria-pressed={onlyPromo}
                  onClick={togglePromo}
                  className={`rounded-full border border-border px-4 py-2 text-body-md transition-colors duration-200 ${
                    onlyPromo ? "bg-selected" : "hover:bg-hover"
                  }`}
                >
                  On sale
                </button>
              </div>
            )}

            {/* ---- Product grid ---- */}
            {/* First load / filter change: show a simple message instead of the grid */}
            {loading && page === 0 ? (
              <p className="py-24 text-center text-body-md text-muted">Loading...</p>
            ) : items.length === 0 ? (
              <p className="py-24 text-center text-body-md text-muted">No products match these filters.</p>
            ) : (
              <div className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {items.map((p) => {
                  const badge = getBadge(p);
                  return (
                    // ProductCard (same card as Home, shared/ui/ProductCard)
                    <article key={p.productId} className="flex flex-col overflow-hidden rounded-2xl border border-border bg-primary transition-colors duration-200 hover:border-selected">
                      <Link href={`/products/${p.productId}`} className="block aspect-square overflow-hidden bg-sub">
                        {/* image can be null from the backend */}
                        {p.image && <img src={p.image} alt={p.name} className="h-full w-full object-cover" />}
                      </Link>

                      <div className="flex flex-1 flex-col gap-3 p-5">
                        {/* Derived badge + price */}
                        <div className="flex items-center justify-between gap-2">
                          {badge && (
                            <span className={`rounded-full px-2.5 py-0.5 text-label-sm ${badge.style}`}>
                              {badge.label}
                            </span>
                          )}
                          <span className="ml-auto">
                            <PriceTag p={p} />
                          </span>
                        </div>

                        <div className="flex flex-col gap-1.5">
                          {/* First category + rating */}
                          <div className="flex items-center justify-between text-label-sm text-muted">
                            <span>{p.categories[0]}</span>
                            {p.totalReviews > 0 && (
                              <span className="flex items-center gap-1 tabular-nums">
                                <Star size={12} className="fill-current" />
                                {p.averageRating.toFixed(1)} ({p.totalReviews})
                              </span>
                            )}
                          </div>
                          <Link href={`/products/${p.productId}`} className="text-title-md transition-colors duration-200 hover:text-muted">
                            {p.name}
                          </Link>
                          <p className="line-clamp-1 text-body-md text-muted">{p.description}</p>
                        </div>

                        <div className="mt-auto pt-2">
                          <button
                            
                            disabled={!p.inventoryStatus}
                            className="w-full rounded-full bg-ter px-4 py-2 text-label-lg text-primary transition-colors duration-200 hover:bg-ter/90 disabled:bg-disabled disabled:text-muted"
                          >
                            {p.inventoryStatus ? "Add to cart" : "Sold out"}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* ---- Load more ---- */}
            {hasMore && (
              <div className="mt-12 flex justify-center">
                <button
                  onClick={() => setPage((prev) => prev + 1)}
                  disabled={loading}
                  className="rounded-full bg-sub px-7 py-3 text-label-lg transition-colors duration-200 hover:bg-hover disabled:text-muted"
                >
                  {loading ? "Loading..." : "Load more"}
                </button>
              </div>
            )}
          </div>
        </section>
      </main>

      <FooterPublicLayout/>

    </div>
  );
}