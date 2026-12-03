"use client";

import { memo, useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Eye, MoreHorizontal, Pencil, Trash2, Plus, X, ImagePlus, Lock, Check } from "lucide-react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";

import Spinner from "@/shared/components/Spinner";
import { useAuth } from "@/features/contexts/auth/hook/useAuth";
import { useApi } from "@/shared/hooks/useRequest";
import TablePagination from "@/features/customer-sellers/components/table-pagination";
import {
  SellerProductResponse,
  SellerProductsPageResponse,
  InventoryStatus,
} from "@/features/products/products-interfaces";

type SortOption = "createdAt,desc" | "createdAt,asc" | "name,asc" | "name,desc";

interface ProductForm {
  name: string;
  sku: string;
  price: string;
  description: string;
  image: string;
  quantity: string;
  location: string;
  inventoryStatus: boolean;
}

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "createdAt,desc", label: "Newest" },
  { value: "createdAt,asc", label: "Oldest" },
  { value: "name,asc", label: "A → Z" },
  { value: "name,desc", label: "Z → A" },
];

const PAGE_SIZE_OPTIONS = [20, 50, 100];

const initialForm: ProductForm = {
  name: "",
  sku: "",
  price: "",
  description: "",
  image: "",
  quantity: "0",
  location: "",
  inventoryStatus: true,
};

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

// Se crea una sola vez, no en cada fila de cada render.
const dateFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
});

const INVENTORY_BADGES: Record<InventoryStatus, { label: string; classes: string }> = {
  IN_STOCK: { label: "In stock", classes: "bg-badge-popular text-on-badge-popular" },
  LOW_STOCK: { label: "Low stock", classes: "bg-badge-limited text-on-badge-limited" },
  OUT_OF_STOCK: { label: "Out of stock", classes: "bg-sub text-muted" },
};

const inputClasses =
  "w-full rounded-lg border border-border bg-sub px-3.5 py-2.5 text-body-md text-ter placeholder:text-muted focus:border-ter focus:outline-none";

export default function InventoryPage() {
  const { session } = useAuth();

  if (!session?.orgId) return <Spinner />;

  return <Inventory key={session.orgId} orgId={session.orgId} />;
}

/* ------------------------------------------------------------------ */
/* Datos                                                              */
/* ------------------------------------------------------------------ */

function useSellerProducts(orgId: string, page: number, size: number, sort: SortOption) {
  const api = useApi({
    getToken: () => localStorage.getItem("token"),
  });

  // `api` puede ser un objeto nuevo en cada render; la ref evita refetches en bucle.
  const apiRef = useRef(api);
  useEffect(() => {
    apiRef.current = api;
  });

  const [attempt, setAttempt] = useState(0);
  const requestKey = `${orgId}|${page}|${size}|${sort}|${attempt}`;

  const [result, setResult] = useState<{
    key: string;
    data: SellerProductsPageResponse | null;
    error: string | null;
  }>({ key: "", data: null, error: null });

  useEffect(() => {
    let cancelled = false;

    apiRef.current
      .get<SellerProductsPageResponse>(`/product/seller/${orgId}`, {
        auth: true,
        params: { page: page - 1, size, sort }, // Spring usa páginas desde 0
      })
      .then((data) => {
        if (!cancelled) setResult({ key: requestKey, data, error: null });
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        const message = e instanceof Error ? e.message : "Could not load your products.";
        // Conserva los datos anteriores para no perder el total ni la paginación.
        setResult((prev) => ({ key: requestKey, data: prev.data, error: message }));
      });

    return () => {
      cancelled = true;
    };
  }, [orgId, page, size, sort, requestKey]);

  const loading = result.key !== requestKey;
  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  return {
    products: result.data?.content ?? [],
    total: result.data?.totalElements ?? 0,
    totalPages: result.data?.totalPages ?? 0,
    loading,
    error: loading ? null : result.error,
    retry,
  };
}

/* ------------------------------------------------------------------ */
/* Página                                                             */
/* ------------------------------------------------------------------ */

function Inventory({ orgId }: { orgId: string }) {
  const router = useRouter();

  // UI uses one-based pages. Spring Data uses zero-based pages.
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [customPageSize, setCustomPageSize] = useState("20");
  const [isCustomSize, setIsCustomSize] = useState(false);
  const [sort, setSort] = useState<SortOption>("createdAt,desc");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const { products, total, totalPages, loading, error, retry } = useSellerProducts(
    orgId,
    currentPage,
    pageSize,
    sort
  );

  // Callbacks estables para que memo(ProductRow) funcione.
  const openProduct = useCallback(
    (productId: string) => router.push(`/seller/inventory/${productId}`),
    [router]
  );

  const toggleMenu = useCallback((productId: string) => {
    setOpenMenuId((current) => (current === productId ? null : productId));
  }, []);

  const deleteProduct = useCallback((productId: string) => {
    console.log("Delete product:", productId);
    setOpenMenuId(null);
  }, []);

  const closeModal = useCallback(() => setIsModalOpen(false), []);

  function handleSort(value: SortOption) {
    if (value === sort) return;

    setSort(value);
    setCurrentPage(1);
    setOpenMenuId(null);
  }

  function handlePageSize(value: string) {
    if (value === "custom") {
      setIsCustomSize(true);
      return;
    }

    setIsCustomSize(false);
    setCustomPageSize(value);
    setPageSize(Number(value));
    setCurrentPage(1);
  }

  function applyCustomPageSize() {
    const size = Number(customPageSize);

    if (!Number.isInteger(size) || size < 1 || size > 500) return;

    setPageSize(size);
    setCurrentPage(1);
  }

  return (
    <MotionConfig reducedMotion="user">
      <main className="min-w-0 flex-1 bg-sub p-6 lg:p-8">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-6">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-baseline gap-3">
              <h1 className="text-headline-lg-mobile text-ter md:text-headline-lg">Inventory</h1>
              <span className="text-body-md tabular-nums text-muted">{total} products</span>
            </div>

            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-ter px-5 py-2.5 text-label-lg font-medium text-primary transition-colors hover:opacity-90"
            >
              <Plus size={17} />
              Add product
            </button>
          </div>

          {/* Filters */}
          <div className="flex w-full flex-col gap-3 rounded-2xl border border-border bg-sub p-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="px-2 text-label-lg tabular-nums text-ter">
              {total} {total === 1 ? "product" : "products"}
            </p>

            <div
              role="group"
              aria-label="Sort products"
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
                        layoutId="inventory-sort-pill"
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

          {/* Table */}
          <div className="relative">
            <div
              aria-busy={loading}
              className="overflow-x-auto rounded-2xl border border-border bg-primary"
            >
              <table className="w-full min-w-[850px] border-collapse text-left">
                <thead>
                  <tr className="text-label-sm text-muted">
                    <th className="px-5 py-4 font-medium">Product</th>
                    <th className="px-4 py-4 text-right font-medium">Price</th>
                    <th className="px-4 py-4 font-medium">Inventory</th>
                    <th className="px-4 py-4 font-medium">Created</th>
                    <th className="py-4 pl-3 pr-5 text-right font-medium">Actions</th>
                  </tr>
                </thead>

                <tbody
                  className={`text-body-md transition-opacity ${
                    loading ? "pointer-events-none opacity-50" : ""
                  }`}
                >
                  {!error &&
                    products.map((product) => (
                      <ProductRow
                        key={product.productId}
                        product={product}
                        isMenuOpen={openMenuId === product.productId}
                        onOpen={openProduct}
                        onToggleMenu={toggleMenu}
                        onDelete={deleteProduct}
                      />
                    ))}

                  {/* Primera carga */}
                  {loading && products.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center">
                        <Spinner />
                      </td>
                    </tr>
                  )}

                  {/* Empty state */}
                  {!loading && !error && products.length === 0 && (
                    <tr className="border-t border-border">
                      <td colSpan={5} className="px-6 py-14 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-sub text-muted">
                            <ImagePlus size={25} />
                          </div>
                          <p className="text-body-md font-medium text-ter">No products found</p>
                          <p className="text-body-md text-muted">Your inventory is currently empty.</p>
                        </div>
                      </td>
                    </tr>
                  )}

                  {/* Error */}
                  {error && (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center">
                        <div role="alert" className="flex flex-col items-center gap-2">
                          <p className="text-body-md text-ter">{error}</p>
                          <button
                            type="button"
                            onClick={retry}
                            className="text-label-lg text-muted underline hover:text-ter"
                          >
                            Retry
                          </button>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Recarga: spinner visible arriba, sin bajar hasta el final de la tabla */}
            {loading && products.length > 0 && (
              <div className="pointer-events-none absolute inset-x-0 top-20 flex justify-center">
                <Spinner />
              </div>
            )}
          </div>

          {/* Table controls */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-label-sm text-muted">Rows per page</span>

              <select
                aria-label="Rows per page"
                value={isCustomSize ? "custom" : String(pageSize)}
                onChange={(event) => handlePageSize(event.target.value)}
                className="rounded-lg border border-border bg-primary px-3 py-2 text-body-md text-ter focus:outline-none"
              >
                {PAGE_SIZE_OPTIONS.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
                <option value="custom">Custom</option>
              </select>

              {isCustomSize && (
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={customPageSize}
                    onChange={(event) => setCustomPageSize(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") applyCustomPageSize();
                    }}
                    aria-label="Custom page size"
                    className="w-20 rounded-lg border border-border bg-primary px-3 py-2 text-body-md tabular-nums text-ter focus:outline-none"
                  />
                  <button
                    type="button"
                    title="Apply page size"
                    onClick={applyCustomPageSize}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-ter text-primary transition-opacity hover:opacity-90"
                  >
                    <Check size={16} />
                  </button>
                </div>
              )}
            </div>

            <TablePagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={total}
              pageSize={pageSize}
              itemLabel="products"
              onPageChange={(page) => {
                setCurrentPage(page);
                setOpenMenuId(null);
              }}
            />
          </div>
        </div>

        <AnimatePresence>
          {isModalOpen && (
            <CreateProductModal key="create-product" orgId={orgId} onClose={closeModal} />
          )}
        </AnimatePresence>
      </main>
    </MotionConfig>
  );
}

/* ------------------------------------------------------------------ */
/* Fila                                                               */
/* ------------------------------------------------------------------ */

interface ProductRowProps {
  product: SellerProductResponse;
  isMenuOpen: boolean;
  onOpen: (productId: string) => void;
  onToggleMenu: (productId: string) => void;
  onDelete: (productId: string) => void;
}

const ProductRow = memo(function ProductRow({
  product,
  isMenuOpen,
  onOpen,
  onToggleMenu,
  onDelete,
}: ProductRowProps) {
  const badge = INVENTORY_BADGES[product.inventoryStatus];

  return (
    <tr className="border-t border-border transition-colors hover:bg-sub">
      <td className="px-5 py-3.5">
        <div className="flex min-w-0 items-center gap-3">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="h-11 w-11 shrink-0 rounded-lg border border-border bg-sub object-cover"
          />
          <div className="min-w-0">
            <p className="line-clamp-1 font-medium text-ter">{product.name}</p>
            <p className="text-label-sm tabular-nums text-muted">SKU: {product.sku}</p>
          </div>
        </div>
      </td>

      <td className="px-4 py-3.5 text-right tabular-nums text-ter">
        {currencyFormatter.format(product.price)}
      </td>

      <td className="px-4 py-3.5">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-label-sm ${badge.classes}`}
        >
          {product.inventoryStatus === "OUT_OF_STOCK" && <Lock size={12} />}
          {badge.label}
        </span>
      </td>

      <td className="whitespace-nowrap px-4 py-3.5 text-body-md tabular-nums text-muted">
        {dateFormatter.format(new Date(product.createdAt))}
      </td>

      <td className="py-3.5 pl-3 pr-5 text-right">
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            title="View product"
            aria-label={`View ${product.name}`}
            onClick={() => onOpen(product.productId)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted transition-colors hover:bg-hover hover:text-ter"
          >
            <Eye size={18} />
          </button>

          <div className="relative">
            <button
              type="button"
              title="More actions"
              aria-label={`More actions for ${product.name}`}
              aria-expanded={isMenuOpen}
              onClick={() => onToggleMenu(product.productId)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted transition-colors hover:bg-hover hover:text-ter"
            >
              <MoreHorizontal size={19} />
            </button>

            <AnimatePresence>
              {isMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -5 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -5 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-full z-30 mt-2 w-44 overflow-hidden rounded-xl border border-border bg-primary p-1 shadow-xl"
                >
                  <button
                    type="button"
                    onClick={() => onOpen(product.productId)}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-label-lg text-ter transition-colors hover:bg-hover"
                  >
                    <Pencil size={15} />
                    Edit product
                  </button>

                  <div className="my-1 border-t border-border" />

                  <button
                    type="button"
                    onClick={() => onDelete(product.productId)}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-label-lg text-muted transition-colors hover:bg-hover hover:text-ter"
                  >
                    <Trash2 size={15} />
                    Delete product
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </td>
    </tr>
  );
});

/* ------------------------------------------------------------------ */
/* Modal (con su propio estado: escribir ya no re-renderiza la tabla) */
/* ------------------------------------------------------------------ */

function CreateProductModal({ orgId, onClose }: { orgId: string; onClose: () => void }) {
  const [form, setForm] = useState<ProductForm>(initialForm);
  const [formError, setFormError] = useState("");

  const updateForm = <K extends keyof ProductForm>(key: K, value: ProductForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  function handleCreateProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.name.trim() || !form.sku.trim()) {
      setFormError("Complete the required fields.");
      return;
    }

    const productPayload = {
      ...form,
      price: Number(form.price),
      quantity: Number(form.quantity),
      orgId,
    };

    // TODO: enviar al backend y recargar la tabla. Por ahora solo se registra.
    console.log("Product created:", productPayload);
    onClose();
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
    >
      <motion.section
        initial={{ opacity: 0, scale: 0.97, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 12 }}
        transition={{ duration: 0.2 }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-product-title"
        onClick={(event) => event.stopPropagation()}
        className="my-auto flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-border bg-primary shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div>
            <h2 id="create-product-title" className="text-title-lg text-ter">
              Add product
            </h2>
            <p className="mt-1 text-body-md text-muted">Add a new product to your inventory</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-muted transition-colors hover:bg-hover hover:text-ter"
          >
            <X size={19} />
          </button>
        </div>

        <form onSubmit={handleCreateProduct} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-5 overflow-y-auto p-6">
            <h3 className="text-label-lg font-medium text-ter">Basic information</h3>

            <div>
              <label htmlFor="product-name" className="mb-1.5 block text-label-sm text-ter">
                Product name
              </label>
              <input
                id="product-name"
                required
                maxLength={150}
                value={form.name}
                onChange={(event) => updateForm("name", event.target.value)}
                placeholder="e.g. Minimalist Watch"
                className={inputClasses}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="product-sku" className="mb-1.5 block text-label-sm text-ter">
                  SKU
                </label>
                <input
                  id="product-sku"
                  required
                  maxLength={80}
                  value={form.sku}
                  onChange={(event) => updateForm("sku", event.target.value)}
                  placeholder="ST-WCH-001"
                  className={inputClasses}
                />
              </div>

              <div>
                <label htmlFor="product-price" className="mb-1.5 block text-label-sm text-ter">
                  Price
                </label>
                <input
                  id="product-price"
                  type="number"
                  required
                  min="0.01"
                  step="0.01"
                  value={form.price}
                  onChange={(event) => updateForm("price", event.target.value)}
                  placeholder="0.00"
                  className={inputClasses}
                />
              </div>
            </div>

            <div>
              <label htmlFor="product-description" className="mb-1.5 block text-label-sm text-ter">
                Description
              </label>
              <textarea
                id="product-description"
                required
                rows={3}
                maxLength={2000}
                value={form.description}
                onChange={(event) => updateForm("description", event.target.value)}
                placeholder="Describe your product..."
                className={`resize-y ${inputClasses}`}
              />
            </div>

            <div>
              <label htmlFor="product-image" className="mb-1.5 block text-label-sm text-ter">
                Image URL
              </label>
              <div className="flex items-center gap-2">
                <ImagePlus size={19} className="shrink-0 text-muted" />
                <input
                  id="product-image"
                  type="url"
                  required
                  value={form.image}
                  onChange={(event) => updateForm("image", event.target.value)}
                  placeholder="https://example.com/product.jpg"
                  className={inputClasses}
                />
              </div>
            </div>

            <div className="border-t border-border" />

            <h3 className="text-label-lg font-medium text-ter">Inventory information</h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="product-quantity" className="mb-1.5 block text-label-sm text-ter">
                  Initial quantity
                </label>
                <input
                  id="product-quantity"
                  type="number"
                  required
                  min="0"
                  step="1"
                  value={form.quantity}
                  onChange={(event) => updateForm("quantity", event.target.value)}
                  className={inputClasses}
                />
              </div>

              <div>
                <label htmlFor="product-location" className="mb-1.5 block text-label-sm text-ter">
                  Storage location
                </label>
                <input
                  id="product-location"
                  required
                  value={form.location}
                  onChange={(event) => updateForm("location", event.target.value)}
                  placeholder="e.g. Warehouse A"
                  className={inputClasses}
                />
              </div>
            </div>

            <label className="flex cursor-pointer items-center justify-between gap-4 rounded-lg border border-border bg-sub p-3.5">
              <div>
                <span className="block text-label-sm font-medium text-ter">Inventory enabled</span>
                <span className="mt-0.5 block text-body-md text-muted">
                  Allow this product to be available for sale
                </span>
              </div>
              <input
                type="checkbox"
                checked={form.inventoryStatus}
                onChange={(event) => updateForm("inventoryStatus", event.target.checked)}
                className="h-4 w-4 accent-current"
              />
            </label>

            {formError && (
              <p role="alert" className="text-body-md text-muted">
                {formError}
              </p>
            )}
          </div>

          <div className="flex flex-wrap justify-end gap-2 border-t border-border bg-sub px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-border bg-primary px-5 py-2.5 text-label-lg font-medium text-ter transition-colors hover:bg-hover"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-full bg-ter px-5 py-2.5 text-label-lg font-medium text-primary transition-colors hover:opacity-90"
            >
              Create product
            </button>
          </div>
        </form>
      </motion.section>
    </motion.div>
  );
}