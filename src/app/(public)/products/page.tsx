"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Search, SlidersHorizontal, X } from "lucide-react";
import FooterPublicLayout from "@/shared/ui/layouts/footer-public-layout";
import { useApi } from "@/shared/hooks/useRequest";
import {   CATEGORIES_PATH,
  SORT_OPTIONS,
  parseFilters,
  productsUrl,
  toSearchParams,
  type Category,
  type PagedProducts,
  type SearchFilters, } from "@/features/products/utils";
import ProductCard2 from "@/features/products/components/ProductCard2";
import Pagination from "@/features/products/components/Pagination";

// TODO: ajustar ruta (y ApiError si lo ocupas)

/* useSearchParams necesita Suspense en el App Router */
export default function SearchPage() {
  return (
    <Suspense fallback={null}>
      <SearchContent />
    </Suspense>
  );
}

function SearchContent() {
  // Endpoints públicos: no mandamos token
  const api = useApi({ getToken: () => null });
  // guardamos api en un ref para que su identidad no dispare los effects
  const apiRef = useRef(api);
  apiRef.current = api;

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // La URL es la única fuente de verdad de los filtros
  const filters = useMemo(() => parseFilters(new URLSearchParams(searchParams.toString())), [searchParams]);

  const [categories, setCategories] = useState<Category[]>([]);
  const [data, setData] = useState<PagedProducts | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  /* ---------- Actualizar filtros = actualizar la URL ---------- */
  const update = (patch: Partial<SearchFilters>) => {
    // cualquier cambio que no sea de página regresa a la primera
    const next: SearchFilters = { ...filters, page: 0, ...patch };
    const qs = toSearchParams(next, "url").toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  /* ---------- Categorías (una sola vez) ---------- */
  useEffect(() => {
    let ignore = false;
    apiRef.current
      .get<Category[]>(CATEGORIES_PATH)
      .then((res) => !ignore && setCategories(res))
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, []);

  /* ---------- Productos: se recarga cuando cambia la URL ---------- */
  const apiKey = toSearchParams(filters, "api").toString();
  useEffect(() => {
    let ignore = false; // si llega un filtro nuevo, descartamos la respuesta vieja
    setLoading(true);
    setError(null);

    apiRef.current
      .get<PagedProducts>(productsUrl(filters))
      .then((res) => {
        if (ignore) return;
        setData(res);
        setLoading(false);
      })
      .catch(() => {
        if (ignore) return;
        // e instanceof ApiError -> e.status / e.message si quieres mostrar detalle
        setError("We couldn't load the products. Try again.");
        setLoading(false);
      });

    return () => {
      ignore = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiKey]);

  /* ---------- Inputs con debounce (texto y precios) ---------- */
  const [queryInput, setQueryInput] = useState(filters.query ?? "");
  const [minInput, setMinInput] = useState(filters.minPrice ?? "");
  const [maxInput, setMaxInput] = useState(filters.maxPrice ?? "");

  // si la URL cambia desde afuera (back/forward, "Clear all") sincronizamos los inputs
  useEffect(() => {
    setQueryInput(filters.query ?? "");
    setMinInput(filters.minPrice ?? "");
    setMaxInput(filters.maxPrice ?? "");
  }, [filters.query, filters.minPrice, filters.maxPrice]);

  useEffect(() => {
    const changed =
      queryInput !== (filters.query ?? "") ||
      minInput !== (filters.minPrice ?? "") ||
      maxInput !== (filters.maxPrice ?? "");
    if (!changed) return;

    const t = setTimeout(
      () => update({ query: queryInput, minPrice: minInput, maxPrice: maxInput }),
      450
    );
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryInput, minInput, maxInput]);

  /* ---------- Helpers ---------- */
  const toggleCategory = (id: string) =>
    update({
      categories: filters.categories.includes(id)
        ? filters.categories.filter((c) => c !== id)
        : [...filters.categories, id],
    });

  const activeExtra =
    Number(!!filters.promo) +
    Number(!!filters.minPrice || !!filters.maxPrice) +
    Number(!!filters.startDate || !!filters.endDate);
  const hasAnyFilter = activeExtra > 0 || filters.categories.length > 0 || !!filters.query || !!filters.sort;

  const clearAll = () => router.replace(pathname, { scroll: false });

  // al cambiar de página, subimos al inicio del catálogo
  const topRef = useRef<HTMLDivElement>(null);
  const goToPage = (p: number) => {
    update({ page: p });
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const inputCls =
    "rounded-full border border-border bg-primary px-4 py-2 text-body-md focus:border-ter focus:outline-none";

  return (
    <div className="flex min-h-screen flex-col bg-primary text-ter">
      <main className="flex-1">
        {/* ======================= HEADER + BÚSQUEDA + CATEGORÍAS ======================= */}
        <section className="bg-sub py-12 lg:py-16">
          <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 lg:px-8">
            <h1 className="text-headline-lg-mobile md:text-headline-lg">Search</h1>

            <div className="relative max-w-xl">
              <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                placeholder="Search products"
                aria-label="Search products"
                className={`${inputCls} w-full py-3 pl-11`}
              />
            </div>

            {/* Categorías del backend (multi-selección) */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {categories.length === 0 && (
                <span className="h-9 w-48 animate-pulse rounded-full bg-hover" aria-hidden />
              )}
              {categories.map((c) => {
                const on = filters.categories.includes(c.categoryId);
                return (
                  <button
                    key={c.categoryId}
                    aria-pressed={on}
                    title={c.description}
                    onClick={() => toggleCategory(c.categoryId)}
                    className={`shrink-0 rounded-full px-4 py-2 text-body-md transition-colors duration-200 ${
                      on ? "bg-ter text-primary" : "bg-primary hover:bg-hover"
                    }`}
                  >
                    {c.name}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* ======================= CATÁLOGO ======================= */}
        <section className="bg-primary py-12 lg:py-16">
          <div ref={topRef} className="mx-auto max-w-7xl scroll-mt-6 px-6 lg:px-8">
            {/* ---- Barra de filtros ---- */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <p className="flex items-center gap-2 text-body-md text-muted tabular-nums" aria-live="polite">
                {data ? `${data.totalElements} results` : "Searching…"}
                {loading && data && <Loader2 size={14} className="animate-spin" />}
              </p>

              <div className="flex flex-wrap items-center gap-3">
                {hasAnyFilter && (
                  <button
                    onClick={clearAll}
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-label-lg text-muted transition-colors duration-200 hover:text-ter"
                  >
                    <X size={14} /> Clear all
                  </button>
                )}

                <label className="sr-only" htmlFor="sort-select">Sort by</label>
                <select
                  id="sort-select"
                  value={filters.sort ?? ""}
                  onChange={(e) => update({ sort: e.target.value || undefined })}
                  className={inputCls}
                >
                  {SORT_OPTIONS.map((s) => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </select>

                <button
                  onClick={() => setFiltersOpen((v) => !v)}
                  aria-expanded={filtersOpen}
                  className="inline-flex items-center gap-2 rounded-full bg-sub px-4 py-2 text-label-lg transition-colors duration-200 hover:bg-hover"
                >
                  <SlidersHorizontal size={16} />
                  Filters{activeExtra > 0 && ` · ${activeExtra}`}
                </button>
              </div>
            </div>

            {/* ---- Filtros extra (se despliegan con animación) ---- */}
            <AnimatePresence initial={false}>
              {filtersOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden"
                >
                  <div className="mb-8 flex flex-wrap items-end gap-x-6 gap-y-4 rounded-2xl border border-border bg-sub p-5">
                    <button
                      aria-pressed={!!filters.promo}
                      onClick={() => update({ promo: filters.promo ? undefined : true })}
                      className={`rounded-full border border-border px-4 py-2 text-body-md transition-colors duration-200 ${
                        filters.promo ? "bg-selected" : "bg-primary hover:bg-hover"
                      }`}
                    >
                      On sale
                    </button>

                    <fieldset className="flex items-center gap-2">
                      <legend className="sr-only">Price range</legend>
                      <input
                        type="number" min={0} inputMode="decimal" placeholder="Min price"
                        value={minInput} onChange={(e) => setMinInput(e.target.value)}
                        className={`${inputCls} w-32`}
                      />
                      <span className="text-muted">–</span>
                      <input
                        type="number" min={0} inputMode="decimal" placeholder="Max price"
                        value={maxInput} onChange={(e) => setMaxInput(e.target.value)}
                        className={`${inputCls} w-32`}
                      />
                    </fieldset>

                    <fieldset className="flex items-center gap-2">
                      <legend className="sr-only">Date range</legend>
                      <input
                        type="date" aria-label="From date" value={filters.startDate ?? ""}
                        onChange={(e) => update({ startDate: e.target.value || undefined })}
                        className={inputCls}
                      />
                      <span className="text-muted">–</span>
                      <input
                        type="date" aria-label="To date" value={filters.endDate ?? ""}
                        onChange={(e) => update({ endDate: e.target.value || undefined })}
                        className={inputCls}
                      />
                    </fieldset>

                    {/* ---- RATING (pendiente: aún no hay reviews) ----
                    <select
                      aria-label="Minimum rating"
                      value={filters.minRating ?? ""}
                      onChange={(e) => update({ minRating: e.target.value || undefined })}
                      className={inputCls}
                    >
                      <option value="">Any rating</option>
                      <option value="4">4★ & up</option>
                      <option value="3">3★ & up</option>
                    </select>
                    */}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* ---- Grid ---- */}
            <div className="relative min-h-[24rem]">
              {error ? (
                <div className="flex flex-col items-center gap-4 py-24 text-center">
                  <p className="text-body-md text-muted">{error}</p>
                  <button
                    onClick={() => update({ page: filters.page })}
                    className="rounded-full bg-sub px-6 py-2.5 text-label-lg transition-colors duration-200 hover:bg-hover"
                  >
                    Retry
                  </button>
                </div>
              ) : !data ? (
                /* primera carga: skeletons */
                <SkeletonGrid count={filters.size} />
              ) : data.content.length === 0 && !loading ? (
                <div className="flex flex-col items-center gap-4 py-24 text-center">
                  <p className="text-body-md text-muted">No products match these filters.</p>
                  {hasAnyFilter && (
                    <button
                      onClick={clearAll}
                      className="rounded-full bg-sub px-6 py-2.5 text-label-lg transition-colors duration-200 hover:bg-hover"
                    >
                      Clear all filters
                    </button>
                  )}
                </div>
              ) : (
                <>
                  {/* mantenemos el contenido anterior atenuado mientras carga lo nuevo */}
                  <motion.div
                    key={apiKey}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: loading ? 0.35 : 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className={`grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-4 ${
                      loading ? "pointer-events-none" : ""
                    }`}
                    aria-busy={loading}
                  >
                    {data.content.map((p) => (
                      <ProductCard2 key={p.productId} product={p} />
                    ))}
                  </motion.div>

                  {/* spinner centrado mientras carga */}
                  <AnimatePresence>
                    {loading && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 flex items-start justify-center pt-32"
                        role="status"
                      >
                        <Loader2 size={36} className="animate-spin text-ter" />
                        <span className="sr-only">Loading</span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </>
              )}
            </div>

            {/* ---- Paginación numérica ---- */}
            {data && (
              <Pagination
                page={filters.page}
                totalPages={data.totalPages}
                disabled={loading}
                onChange={goToPage}
              />
            )}
          </div>
        </section>
      </main>

      <FooterPublicLayout />
    </div>
  );
}

function SkeletonGrid({ count }: { count: number }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4" aria-hidden>
      {Array.from({ length: Math.min(count, 8) }).map((_, i) => (
        <div key={i} className="overflow-hidden rounded-3xl border border-border">
          <div className="aspect-square animate-pulse bg-sub" />
          <div className="space-y-3 p-5">
            <div className="h-3 w-1/3 animate-pulse rounded bg-sub" />
            <div className="h-5 w-4/5 animate-pulse rounded bg-sub" />
            <div className="h-3 w-full animate-pulse rounded bg-sub" />
          </div>
        </div>
      ))}
    </div>
  );
}
