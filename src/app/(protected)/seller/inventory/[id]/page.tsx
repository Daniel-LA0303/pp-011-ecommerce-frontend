"use client";

import { useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Plus, X, Upload, Trash2, Eye, Tag, Star, ImageOff, Heart } from "lucide-react";

import Spinner from "@/shared/components/Spinner";
import { useApi, type UseApi } from "@/shared/hooks/useRequest";

/* ---------- API ---------- */

const MAX_IMAGES = 4;

interface Category {
  categoryId: string;
  name: string;
  description: string;
}

interface ProductImage {
  productImagesId: string;
  publicUrl: string;
}

interface SellerProductDetail {
  productId: string;
  name: string;
  price: number;
  description: string;
  image: string | null;
  sku: string;
  inventoryStatus: "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";
  status: string;
  averageRating: number;
  totalReviews: number;
  isPromo: boolean;
  discountPercentage: number | null;
  promoEndsAt: string | null;
  specifications: Record<string, unknown> | null;
  inventory: { quantity: number; location: string } | null;
  images: ProductImage[] | null;
  categories: Category[] | null;
}

interface UpdateProductBody {
  name: string;
  price: number;
  description: string;
  sku: string;
  quantity: number;
  location: string;
  image: string | null;
  isPromo: boolean;
  discountPercentage: number;
  promoEndsAt: string | null;
  status: string;
  specifications: Record<string, unknown>;
}

const auth = { auth: true } as const;

function createProductService(api: () => UseApi) {
  return {
    get: (productId: string) =>
      api().get<SellerProductDetail>(`/product/get-product-seller/${productId}`, auth),

    // "prodcut" está escrito así en tu backend.
    update: (productId: string, body: UpdateProductBody) =>
      api().put<string>(`/product/update-prodcut-seller/${productId}`, body, auth),

    categories: () => api().get<Category[]>("/product/category", auth),

    toggleCategory: (productId: string, categoryId: string) =>
      api().post<Category & { added: boolean }>(
        `/product/category/category-toggle?${new URLSearchParams({ productId, categoryId })}`,
        undefined,
        auth
      ),

    uploadImage: (productId: string, file: File) => {
      const form = new FormData();
      form.append("filePath", "products/");
      form.append("productId", productId);
      form.append("file", file);
      return api().post<ProductImage>("/product/upload-product-image", form, auth);
    },

    deleteImage: (productImageId: string) =>
      api().delete<string>(
        `/product/delete-image?${new URLSearchParams({ productImageId })}`,
        auth
      ),
  };
}

// useApi devuelve un objeto nuevo cuando cambia `pending`; la ref mantiene
// estable el servicio para poder usarlo como dependencia de un efecto.
function useProductService() {
  const api = useApi();
  const apiRef = useRef(api);
  useEffect(() => {
    apiRef.current = api;
  });

  return useMemo(() => createProductService(() => apiRef.current), []);
}

/* ---------- UI ---------- */

const sectionClasses = "flex flex-col gap-4 rounded-2xl border border-border bg-primary p-4 sm:p-6";
const labelClasses = "text-label-sm text-ter";
const inputClasses =
  "w-full min-w-0 rounded-lg border border-border bg-primary px-3.5 py-2.5 text-body-md text-ter placeholder:text-muted focus:border-ter focus:outline-none";
const secondaryButton =
  "rounded-full border border-border bg-primary px-5 py-2.5 text-label-lg font-medium text-ter transition-colors hover:bg-hover disabled:opacity-50";
const primaryButton =
  "rounded-full bg-ter px-6 py-2.5 text-label-lg font-medium text-primary transition-opacity hover:opacity-90 disabled:opacity-50";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

interface Specification {
  id: string;
  key: string;
  value: string;
  isJson?: boolean; // el valor original era número, lista, etc.
}

interface ProductForm {
  name: string;
  description: string;
  sku: string;
  price: string;
  quantity: string;
  location: string;
  image: string | null;
  isPromo: boolean;
  discount: string;
  promoEndsAt: string; // YYYY-MM-DD
  specifications: Specification[];
}

function toForm(p: SellerProductDetail): ProductForm {
  return {
    name: p.name ?? "",
    description: p.description ?? "",
    sku: p.sku ?? "",
    price: String(p.price ?? ""),
    quantity: String(p.inventory?.quantity ?? 0),
    location: p.inventory?.location ?? "",
    image: p.image,
    isPromo: p.isPromo,
    discount: String(p.discountPercentage ?? 0),
    promoEndsAt: p.promoEndsAt?.slice(0, 10) ?? "",
    specifications: Object.entries(p.specifications ?? {}).map(([key, value]) => ({
      id: crypto.randomUUID(),
      key,
      value: typeof value === "string" ? value : JSON.stringify(value),
      isJson: typeof value !== "string",
    })),
  };
}

// Cuerpo del update a partir de lo que ya está guardado (sin cambios pendientes del form).
function savedBody(p: SellerProductDetail): UpdateProductBody {
  return {
    name: p.name,
    price: p.price,
    description: p.description,
    sku: p.sku,
    quantity: p.inventory?.quantity ?? 0,
    location: p.inventory?.location ?? "",
    image: p.image,
    isPromo: p.isPromo,
    discountPercentage: p.discountPercentage ?? 0,
    promoEndsAt: p.promoEndsAt,
    status: p.status,
    specifications: p.specifications ?? {},
  };
}

// Devuelve números, listas, etc. con su tipo original.
function specValue({ value, isJson }: Specification): unknown {
  if (!isJson) return value.trim();
  try {
    return JSON.parse(value);
  } catch {
    return value.trim();
  }
}

function errorMessage(e: unknown) {
  return e instanceof Error ? e.message : "Something went wrong.";
}

export default function InventoryProductPage() {
  const { id } = useParams<{ id: string }>();
  return <ProductEditor key={id} productId={id} />;
}

function ProductEditor({ productId }: { productId: string }) {
  const router = useRouter();
  const productService = useProductService();

  const [saved, setSaved] = useState<SellerProductDetail | null>(null);
  const [form, setForm] = useState<ProductForm | null>(null);
  const [images, setImages] = useState<ProductImage[]>([]);
  const [selected, setSelected] = useState<Category[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [loadError, setLoadError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    let cancelled = false;

    Promise.all([productService.get(productId), productService.categories()])
      .then(([product, allCategories]) => {
        if (cancelled) return;
        setSaved(product);
        setForm(toForm(product));
        setImages(product.images ?? []);
        setSelected(product.categories ?? []);
        setCategories(allCategories);
      })
      .catch((e) => {
        if (!cancelled) setLoadError(errorMessage(e));
      });

    return () => {
      cancelled = true;
    };
  }, [productService, productId, attempt]);

  const goBack = () => router.push("/seller/inventory");

  if (loadError) {
    return (
      <main className="flex flex-1 flex-col items-center gap-3 bg-sub p-8">
        <p role="alert" className="text-body-md text-ter">{loadError}</p>
        <button
          type="button"
          className={secondaryButton}
          onClick={() => {
            setLoadError("");
            setAttempt((n) => n + 1);
          }}
        >
          Retry
        </button>
        <button type="button" className={secondaryButton} onClick={goBack}>Back to inventory</button>
      </main>
    );
  }

  if (!saved || !form) return <Spinner />;

  const price = Math.max(0, Number(form.price) || 0);
  const discount = Math.min(100, Math.max(0, Number(form.discount) || 0));

  function update<K extends keyof ProductForm>(field: K, value: ProductForm[K]) {
    setForm((current) => current && { ...current, [field]: value });
    setMessage("");
  }

  function updateSpec(id: string, field: "key" | "value", value: string) {
    update(
      "specifications",
      form!.specifications.map((s) => (s.id === id ? { ...s, [field]: value } : s))
    );
  }

  // Una sola operación contra el servidor a la vez.
  async function run(action: () => Promise<void>) {
    setBusy(true);
    setMessage("");
    try {
      await action();
    } catch (e) {
      setMessage(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  /* ---------- Categorías (se guardan al momento) ---------- */

  function toggleCategory(categoryId: string) {
    run(async () => {
      const result = await productService.toggleCategory(productId, categoryId);
      setSelected((current) => {
        const others = current.filter((c) => c.categoryId !== result.categoryId);
        return result.added ? [...others, result] : others;
      });
    });
  }

  /* ---------- Imágenes ---------- */

  function uploadFiles(list: FileList | null) {
    if (!list || busy) return;

    const files = Array.from(list)
      .filter((f) => f.type.startsWith("image/"))
      .slice(0, Math.max(0, MAX_IMAGES - images.length));

    if (files.length === 0) return;

    run(async () => {
      for (const file of files) {
        const image = await productService.uploadImage(productId, file);
        setImages((current) => [...current, image]);
        setForm((current) => current && { ...current, image: current.image || image.publicUrl });
      }
      setMessage("Images uploaded. Publish to save the primary image.");
    });
  }

  function removeImage(image: ProductImage) {
    const remaining = images.filter((i) => i.productImagesId !== image.productImagesId);
    const isSavedPrimary = saved!.image === image.publicUrl;
    const isSelectedPrimary = form!.image === image.publicUrl;

    if ((isSavedPrimary || isSelectedPrimary) && remaining.length === 0) {
      setMessage("Upload another image before deleting the primary one.");
      return;
    }

    run(async () => {
      // Si es la principal ya guardada, primero se guarda el reemplazo
      // para que el producto nunca apunte a un archivo borrado.
      if (isSavedPrimary) {
        const replacement =
          form!.image && form!.image !== image.publicUrl ? form!.image : remaining[0].publicUrl;
        await productService.update(productId, { ...savedBody(saved!), image: replacement });
        setSaved({ ...saved!, image: replacement });
        setForm((current) => current && { ...current, image: replacement });
      } else if (isSelectedPrimary) {
        setForm((current) => current && { ...current, image: remaining[0].publicUrl });
      }

      await productService.deleteImage(image.productImagesId);
      setImages(remaining);
    });
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    uploadFiles(event.target.files);
    event.target.value = "";
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setIsDragging(false);
    uploadFiles(event.dataTransfer.files);
  }

  /* ---------- Publish ---------- */

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    const specs = form!.specifications
      .filter((s) => s.key.trim() && s.value.trim())
      .map((s) => [s.key.trim(), specValue(s)] as const);

    if (new Set(specs.map(([key]) => key)).size !== specs.length) {
      setMessage("Specification names must be unique.");
      return;
    }

    // Conserva la hora original si la fecha no cambió.
    const endsAt = !form!.promoEndsAt
      ? null
      : saved!.promoEndsAt?.startsWith(form!.promoEndsAt)
        ? saved!.promoEndsAt
        : `${form!.promoEndsAt}T23:59:59`;

    const body: UpdateProductBody = {
      name: form!.name.trim(),
      description: form!.description.trim(),
      sku: form!.sku.trim(),
      price,
      quantity: Number(form!.quantity),
      location: form!.location.trim(),
      image: form!.image,
      isPromo: form!.isPromo,
      discountPercentage: form!.isPromo ? discount : 0,
      promoEndsAt: form!.isPromo ? endsAt : null,
      status: "ACTIVE",
      specifications: Object.fromEntries(specs),
    };

    run(async () => {
      await productService.update(productId, body);
      // Recarga para reflejar lo que calcula el backend (inventoryStatus, etc.).
      const fresh = await productService.get(productId);
      setSaved(fresh);
      setForm(toForm(fresh));
      setImages(fresh.images ?? []);
      setSelected(fresh.categories ?? []);
      setMessage("Product published successfully.");
    });
  }

  const available = categories.filter(
    (c) => !selected.some((s) => s.categoryId === c.categoryId)
  );
  const primaryInGallery = images.some((i) => i.publicUrl === form.image);

  return (
    <main className="min-w-0 flex-1 bg-sub p-4 sm:p-6 lg:p-8">
      <form onSubmit={handleSubmit} className="mx-auto flex max-w-[1200px] flex-col gap-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button type="button" onClick={goBack} aria-label="Back to inventory" className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-primary text-ter hover:bg-hover">
              <ArrowLeft size={18} />
            </button>
            <h1 className="text-headline-lg-mobile text-ter md:text-headline-lg">Edit product</h1>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={goBack} className={secondaryButton}>Cancel</button>
            <button type="submit" disabled={busy} className={primaryButton}>{busy ? "Working..." : "Publish"}</button>
          </div>
        </div>

        {message && (
          <p role="status" className="rounded-lg border border-border bg-primary p-3 text-body-md text-ter">{message}</p>
        )}

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="order-2 flex min-w-0 flex-col gap-6 lg:order-1 lg:col-span-8">
            {/* Basic information */}
            <section className={sectionClasses}>
              <h2 className="text-title-lg text-ter">Basic information</h2>
              <label className="flex flex-col gap-1.5">
                <span className={labelClasses}>Product name</span>
                <input required maxLength={150} value={form.name} onChange={(e) => update("name", e.target.value)} className={inputClasses} />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className={labelClasses}>Description</span>
                <textarea rows={4} required maxLength={2000} value={form.description} onChange={(e) => update("description", e.target.value)} className={`${inputClasses} resize-y`} />
              </label>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="flex flex-col gap-1.5">
                  <span className={labelClasses}>SKU</span>
                  <input required maxLength={80} value={form.sku} onChange={(e) => update("sku", e.target.value)} className={inputClasses} />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className={labelClasses}>Price (USD)</span>
                  <input type="number" required min="0.01" step="0.01" value={form.price} onChange={(e) => update("price", e.target.value)} className={inputClasses} />
                </label>
              </div>
            </section>

            {/* Promotion */}
            <section className={sectionClasses}>
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-title-lg text-ter">Promotion</h2>
                <label className="inline-flex items-center gap-2 text-label-sm text-ter">
                  On sale
                  <input type="checkbox" checked={form.isPromo} onChange={(e) => update("isPromo", e.target.checked)} className="h-4 w-4 accent-current" />
                </label>
              </div>
              {form.isPromo && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <label className="flex flex-col gap-1.5">
                    <span className={labelClasses}>Discount (%)</span>
                    <input type="number" required min="0.01" max="100" step="0.01" value={form.discount} onChange={(e) => update("discount", e.target.value)} className={inputClasses} />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className={labelClasses}>Discounted price</span>
                    <input readOnly value={currency.format(price * (1 - discount / 100))} className={`${inputClasses} text-muted`} />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className={labelClasses}>Ends on</span>
                    <input type="date" value={form.promoEndsAt} onChange={(e) => update("promoEndsAt", e.target.value)} className={inputClasses} />
                  </label>
                </div>
              )}
            </section>

            {/* Categories */}
            <section className={sectionClasses}>
              <div className="flex items-center justify-between">
                <h2 className="text-title-lg text-ter">Categories</h2>
                <Tag size={18} className="text-muted" />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {selected.map((c) => (
                  <span key={c.categoryId} className="inline-flex items-center gap-1.5 rounded-full bg-sub px-3.5 py-1.5 text-body-md text-ter">
                    {c.name}
                    <button type="button" disabled={busy} aria-label={`Remove ${c.name}`} onClick={() => toggleCategory(c.categoryId)} className="text-muted hover:text-ter">
                      <X size={15} />
                    </button>
                  </span>
                ))}
                <select aria-label="Add category" value="" disabled={busy} onChange={(e) => e.target.value && toggleCategory(e.target.value)} className="rounded-full border border-border bg-primary px-4 py-1.5 text-body-md text-muted">
                  <option value="">Add category...</option>
                  {available.map((c) => (
                    <option key={c.categoryId} value={c.categoryId}>{c.name}</option>
                  ))}
                </select>
              </div>
              <p className="text-label-sm text-muted">Category changes are saved immediately.</p>
            </section>

            {/* Images */}
            <section className={sectionClasses}>
              <div className="flex items-center justify-between">
                <h2 className="text-title-lg text-ter">Images</h2>
                <span className="text-label-sm tabular-nums text-muted">{images.length}/{MAX_IMAGES}</span>
              </div>

              {images.length < MAX_IMAGES && (
                <label
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  className={`flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-dashed p-6 text-center ${isDragging ? "border-ter bg-sub" : "border-border hover:bg-sub"}`}
                >
                  <Upload size={22} className="text-muted" />
                  <span className="text-body-md text-ter">Drag images here or browse</span>
                  <input type="file" accept="image/png,image/jpeg,image/webp" multiple disabled={busy} onChange={handleFileChange} className="sr-only" />
                </label>
              )}

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {images.map((image, index) => (
                  <div key={image.productImagesId} className="relative aspect-square overflow-hidden rounded-lg border border-border bg-sub">
                    <img src={image.publicUrl} alt={`Product image ${index + 1}`} className="h-full w-full object-cover" />
                    {form.image === image.publicUrl ? (
                      <span className="absolute bottom-2 left-2 rounded-full bg-ter px-2 py-0.5 text-label-sm text-primary">Primary</span>
                    ) : (
                      <button type="button" disabled={busy} onClick={() => update("image", image.publicUrl)} className="absolute bottom-2 left-2 rounded-full border border-border bg-primary px-2 py-1 text-label-sm text-ter">
                        Set primary
                      </button>
                    )}
                    <button type="button" disabled={busy} aria-label="Delete image" onClick={() => removeImage(image)} className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full border border-border bg-primary text-ter hover:bg-hover">
                      <X size={15} />
                    </button>
                  </div>
                ))}
              </div>

              {form.image && !primaryInGallery && (
                <p className="text-label-sm text-muted">
                  The current primary image is not in this gallery. Choose “Set primary” to replace it.
                </p>
              )}
            </section>

            {/* Specifications */}
            <section className={sectionClasses}>
              <h2 className="text-title-lg text-ter">Specifications</h2>
              {form.specifications.map((spec) => (
                <div key={spec.id} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_36px] items-center gap-2">
                  <input aria-label="Specification name" placeholder="Property" value={spec.key} onChange={(e) => updateSpec(spec.id, "key", e.target.value)} className={inputClasses} />
                  <input aria-label="Specification value" placeholder="Value" value={spec.value} onChange={(e) => updateSpec(spec.id, "value", e.target.value)} className={inputClasses} />
                  <button type="button" aria-label="Remove specification" onClick={() => update("specifications", form.specifications.filter((s) => s.id !== spec.id))} className="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:bg-hover hover:text-ter">
                    <Trash2 size={17} />
                  </button>
                </div>
              ))}
              <button type="button" onClick={() => update("specifications", [...form.specifications, { id: crypto.randomUUID(), key: "", value: "" }])} className="inline-flex w-fit items-center gap-1.5 text-label-lg text-ter">
                <Plus size={18} /> Add specification
              </button>
            </section>

            {/* Inventory */}
            <section className={sectionClasses}>
              <h2 className="text-title-lg text-ter">Inventory</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="flex flex-col gap-1.5">
                  <span className={labelClasses}>Stock quantity</span>
                  <input type="number" required min="0" step="1" value={form.quantity} onChange={(e) => update("quantity", e.target.value)} className={inputClasses} />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className={labelClasses}>Storage location</span>
                  <input required value={form.location} onChange={(e) => update("location", e.target.value)} className={inputClasses} />
                </label>
              </div>
            </section>
          </div>

          <aside className="order-1 flex min-w-0 flex-col gap-3 lg:sticky lg:top-8 lg:order-2 lg:col-span-4">
            <span className="flex items-center gap-2 text-label-sm text-muted">
              <Eye size={17} /> Live preview
            </span>
            <PreviewCard
              key={form.image ?? "none"}
              form={form}
              price={price}
              discount={discount}
              product={saved}
            />
          </aside>
        </div>
      </form>
    </main>
  );
}

// Misma apariencia que WishlistCard, sin enlaces ni acciones.
function PreviewCard({
  form,
  price,
  discount,
  product,
}: {
  form: ProductForm;
  price: number;
  discount: number;
  product: SellerProductDetail;
}) {
  const [failed, setFailed] = useState(false);

  const quantity = Number(form.quantity) || 0;
  const soldOut = quantity <= 0;
  const lowStock = !soldOut && product.inventoryStatus === "LOW_STOCK";
  // Fecha local; la promo vale hasta el final del día elegido.
  const notExpired = !form.promoEndsAt || new Date(`${form.promoEndsAt}T23:59:59`) > new Date();
  const hasPromo = form.isPromo && discount > 0 && notExpired;
  const finalPrice = hasPromo ? price * (1 - discount / 100) : price;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-3xl border border-border bg-primary">
      <div className="relative aspect-square overflow-hidden bg-sub">
        {!form.image || failed ? (
          <span className="flex h-full w-full flex-col items-center justify-center gap-2 text-muted">
            <ImageOff size={32} strokeWidth={1.5} />
            <span className="text-label-sm">No image</span>
          </span>
        ) : (
          <img src={form.image} alt={form.name} onError={() => setFailed(true)} className={`h-full w-full object-cover ${soldOut ? "grayscale" : ""}`} />
        )}

        <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {soldOut ? (
            <span className="rounded-full bg-ter px-2.5 py-1 text-label-sm text-primary">Sold out</span>
          ) : (
            <>
              {hasPromo && <span className="rounded-full bg-badge-popular px-2.5 py-1 text-label-sm text-on-badge-popular">-{discount}%</span>}
              {lowStock && <span className="rounded-full bg-badge-limited px-2.5 py-1 text-label-sm text-on-badge-limited">Low stock</span>}
            </>
          )}
        </div>

        <span aria-hidden className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full border border-border bg-primary text-ter shadow-md">
          <Heart size={18} />
        </span>
      </div>

      <div className="flex flex-col gap-2 p-5">
        <div className="flex items-center gap-1.5 text-label-sm text-muted">
          <Star size={14} className="text-ter" fill={product.totalReviews ? "currentColor" : "none"} />
          {product.totalReviews ? (
            <span><span className="text-ter">{product.averageRating.toFixed(1)}</span> ({product.totalReviews})</span>
          ) : (
            <span>No reviews yet</span>
          )}
        </div>
        <h3 className="line-clamp-2 text-title-md text-ter">{form.name || "Product name"}</h3>
        <p className="line-clamp-2 text-body-md text-muted">{form.description || "Product description"}</p>
        <div className="flex flex-wrap items-baseline gap-2 border-t border-border pt-3 tabular-nums">
          <span className={`text-title-lg ${soldOut ? "text-muted" : "text-ter"}`}>{currency.format(finalPrice)}</span>
          {hasPromo && <span className="text-label-sm text-muted line-through">{currency.format(price)}</span>}
        </div>
      </div>
    </article>
  );
}