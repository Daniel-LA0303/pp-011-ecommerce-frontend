

// Change the currency here once the backend defines it
export const formatPrice = (value: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);

// "2026-12-01T23:59:00" -> "Dec 1"
export const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });




/* ============================================================
   SEARCH SERVICE  (types + url/api params + fetchers)
   Ubicación sugerida: features/search/service/search.service.ts
   ============================================================ */

export type InventoryStatus = "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";

export interface ProductFilterItem {
  productId: string;
  name: string;
  description: string;
  price: number;
  averageRating: number;
  totalReviews: number;
  isPromo: boolean;
  discountPercentage: number | null;
  discountedPrice: number | null;
  promoEndsAt: string | null;
  isNew: boolean;
  image: string | null;
  sku: string;
  inventoryStatus: InventoryStatus;
  createdAt: string | null;
  quantity: number;
  categories: string[];
}

export interface PagedProducts {
  content: ProductFilterItem[];
  page: number; // 0-based (como lo regresa Spring)
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface Category {
  categoryId: string;
  name: string;
  description: string;
}

/* ---------- Filtros (1:1 con @RequestParam del endpoint) ---------- */
export interface SearchFilters {
  query?: string;
  categories: string[]; // List<UUID>
  minPrice?: string;
  maxPrice?: string;
  minRating?: string;
  promo?: boolean;
  filterType?: string;
  startDate?: string; // yyyy-MM-dd
  endDate?: string; // yyyy-MM-dd
  sort?: string;
  page: number; // 0-based internamente
  size: number;
}

export const DEFAULT_PAGE_SIZE = 12;

// TODO: ajustar a los valores reales que acepta `sort` en el backend.
export const SORT_OPTIONS: { value: string; label: string }[] = [
  { value: "", label: "Relevance" },
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
];

/* ---------- URL  <->  filtros ----------
   En la URL `page` es 1-based (?page=2) y se omiten los valores por defecto.
   En el API `page` es 0-based, como espera Spring. */
export function parseFilters(sp: URLSearchParams): SearchFilters {
  const pageNum = parseInt(sp.get("page") ?? "1", 10);
  const sizeNum = parseInt(sp.get("size") ?? "", 10);

  return {
    query: sp.get("query") ?? undefined,
    // soporta ?categories=a&categories=b  y  ?categories=a,b
    categories: sp.getAll("categories").flatMap((c) => c.split(",")).filter(Boolean),
    minPrice: sp.get("minPrice") ?? undefined,
    maxPrice: sp.get("maxPrice") ?? undefined,
    minRating: sp.get("minRating") ?? undefined,
    promo: sp.get("promo") === "true" ? true : undefined,
    filterType: sp.get("filterType") ?? undefined,
    startDate: sp.get("startDate") ?? undefined,
    endDate: sp.get("endDate") ?? undefined,
    sort: sp.get("sort") ?? undefined,
    page: Number.isFinite(pageNum) && pageNum > 0 ? pageNum - 1 : 0,
    size: Number.isFinite(sizeNum) && sizeNum > 0 ? sizeNum : DEFAULT_PAGE_SIZE,
  };
}

export function toSearchParams(f: SearchFilters, target: "url" | "api"): URLSearchParams {
  const sp = new URLSearchParams();
  const set = (k: string, v?: string) => v && v.trim() !== "" && sp.set(k, v.trim());

  set("query", f.query);
  f.categories.forEach((c) => sp.append("categories", c));
  set("minPrice", f.minPrice);
  set("maxPrice", f.maxPrice);
  set("minRating", f.minRating);
  if (f.promo) sp.set("promo", "true");
  set("filterType", f.filterType);
  set("startDate", f.startDate);
  set("endDate", f.endDate);
  set("sort", f.sort);

  if (target === "api") {
    sp.set("page", String(f.page));
    sp.set("size", String(f.size));
  } else {
    if (f.page > 0) sp.set("page", String(f.page + 1));
    if (f.size !== DEFAULT_PAGE_SIZE) sp.set("size", String(f.size));
  }
  return sp;
}

/* ---------- Rutas ----------
   Las consultas las hace useApi (en la página). Aquí solo armamos las rutas.
   El query string se arma a mano para que `categories` salga repetido
   (?categories=a&categories=b), sin depender de cómo serialice `params` useApi. */
// TODO: confirmar el prefijo real (el controller es "/products",
// la de categorías es "/api/ecommerce/product/category")
export const PRODUCTS_PATH = "/product/products";
export const CATEGORIES_PATH = "/product/category";

export const productsUrl = (f: SearchFilters) =>
  `${PRODUCTS_PATH}?${toSearchParams(f, "api").toString()}`;


