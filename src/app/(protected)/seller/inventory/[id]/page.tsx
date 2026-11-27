
"use client";

import { useEffect, useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Plus,
  X,
  Upload,
  ImagePlus,
  GripVertical,
  Trash2,
  Check,
  Eye,
  Tag,
} from "lucide-react";

type ProductStatus = "Active" | "Draft";

interface Category {
  id: string;
  name: string;
}

interface ProductImage {
  id: string;
  src: string;
  isPrimary: boolean;
  isLocal?: boolean;
}

interface Specification {
  id: string;
  key: string;
  value: string;
}

interface ProductForm {
  name: string;
  description: string;
  sku: string;
  price: string;
  promotionEnabled: boolean;
  discount: string;
  promoEndsAt: string;
  quantity: string;
  lowStockThreshold: string;
  status: ProductStatus;
}

const categories: Category[] = [
  { id: "1", name: "Watches" },
  { id: "2", name: "Audio" },
  { id: "3", name: "Bags" },
  { id: "4", name: "Home" },
  { id: "5", name: "Accessories" },
  { id: "6", name: "New In" },
];

const initialForm: ProductForm = {
  name: "Field Chrono 38",
  description:
    "Machined from 316L brushed stainless steel with a bead-blasted matte black dial and quick-release Italian calfskin strap.",
  sku: "ST-WCH-038",
  price: "280.00",
  promotionEnabled: true,
  discount: "15",
  promoEndsAt: "2026-12-15",
  quantity: "25",
  lowStockThreshold: "5",
  status: "Active",
};

const initialImages: ProductImage[] = [
  {
    id: "image-1",
    src: "https://lh3.googleusercontent.com/aida/ALJJyrC2YSZlYFkTS04QcuCThcb_w1xRRJWFu1qvJGZR568RkBhNsST_CrYCDdWdiFfBGw32OUHiYhhUOA8fUpN6C1CjqtGeO8CQ-2V4o-Rz_q7f1LQFCuXTXcC5HjHJzmEkd4dz3yHzPSn28u1UHqwJu9knkNJRLxmfNgKp_MYQlmYxTgRd7D4P1_XpTuRSwQylafQ7AMaC5JH4ALYTj8glWiXQ8HjY-bRgUIlh4hGkHrEQLUCIdss",
    isPrimary: true,
  },
  {
    id: "image-2",
    src: "https://lh3.googleusercontent.com/aida/ALJJyrBDUswTPc7Lg1Xu0e4E0hVaABtfFZuFb3u3fp2GUPJx5ZMcvwExebAznf9ZZrNjOwOOT5AlORXyImv66VA3vESUodLN5hOVbi3y1Tems9lAQSEjb7YnWauMcjqUQi0k56qMzVjAJNM-c73pCcUEFO_qOcjBhGBBzOvtl2QsxeCbPmR9cwVRyplnCg0HdyL3osaBP8UQqP4si2u6xFFFpOlNHF__fp3SbmS-2bt-ajrzZTcapC5bs3RgoA",
    isPrimary: false,
  },
  {
    id: "image-3",
    src: "https://lh3.googleusercontent.com/aida/ALJJyrBbAVzCKdzN7n-NiT9SHh6_0t6We-MYoaq1NQaWGhB8Su6-yNnkPbqIneaaFR82q-pXQfQSMNLD2H7KwKOCA486UAdylZiFxXVkTQDPdu5QFG5Gtdj-NK9Gw-CRynwkNuCp2hz8VZaczDVcVBKZzJJgTtYbi0gWMnT9HL789Fc9UunE5JPM2WDCuyEMvGoBJm85BxPXNouJbjMYOgAMo8hf_76yVIuNtFQ59BYway4h3fKIfgHt7iBD4rZU",
    isPrimary: false,
  },
  {
    id: "image-4",
    src: "https://lh3.googleusercontent.com/aida/ALJJyrCmb4qtj9fRHMW1WPwEM_BdRGT04xDcdVC-6WnPDn65tcHbCirWV1ZB2-zEdpfmJhHzSHAaCLDykQsGnB4TMi2hVNKuhKqnHoGkS2AeBadH-hqEDf5CTnl0Nxi-P8XmtTg9wR77NKgBvQ500iA89K8zRPd6PWsO23vCkb1HCQk5gneR-oG8AoCETNfqPxJ5kDg6ktYH1xD3DTuhce2w-G2t6mUGTtNmGRiYwtgPThYKgXTWaRkoOnynCg",
    isPrimary: false,
  },
];

const initialSpecifications: Specification[] = [
  { id: "spec-1", key: "Material", value: "316L Stainless steel" },
  { id: "spec-2", key: "Weight", value: "92 g" },
];

const inputClasses =
  "w-full min-w-0 rounded-lg border border-border bg-primary px-4 py-2.5 text-body-md text-ter placeholder:text-muted focus:border-ter focus:outline-none focus:ring-0";

const labelClasses = "text-label-sm text-muted";

const sectionClasses =
  "flex flex-col gap-4 rounded-lg border border-border bg-primary p-5 sm:p-6";

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export default function InventoryProductPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const localImageUrls = useRef<Set<string>>(new Set());

  const [form, setForm] = useState<ProductForm>(initialForm);
  const [images, setImages] = useState<ProductImage[]>(initialImages);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([
    "1",
    "6",
  ]);
  const [specifications, setSpecifications] =
    useState<Specification[]>(initialSpecifications);

  const [isDragging, setIsDragging] = useState(false);
  const [formMessage, setFormMessage] = useState("");

  useEffect(() => {
    return () => {
      localImageUrls.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const numericPrice = Math.max(0, Number(form.price) || 0);
  const numericDiscount = Math.min(
    100,
    Math.max(0, Number(form.discount) || 0)
  );

  const discountedPrice = form.promotionEnabled
    ? numericPrice * (1 - numericDiscount / 100)
    : numericPrice;

  const primaryImage = images.find((image) => image.isPrimary) ?? images[0];

  const selectedCategoryNames = categories.filter((category) =>
    selectedCategories.includes(category.id)
  );

  function updateForm<K extends keyof ProductForm>(
    field: K,
    value: ProductForm[K]
  ) {
    setForm((current) => ({ ...current, [field]: value }));
    setFormMessage("");
  }

  function toggleCategory(categoryId: string) {
    setSelectedCategories((current) =>
      current.includes(categoryId)
        ? current.filter((id) => id !== categoryId)
        : [...current, categoryId]
    );
  }

  function handleFiles(files: FileList | null) {
    if (!files) return;

    const validFiles = Array.from(files).filter((file) =>
      file.type.startsWith("image/")
    );

    const remainingSlots = Math.max(0, 8 - images.length);
    const filesToAdd = validFiles.slice(0, remainingSlots);

    const newImages = filesToAdd.map((file, index) => {
      const url = URL.createObjectURL(file);
      localImageUrls.current.add(url);

      return {
        id: crypto.randomUUID(),
        src: url,
        isPrimary: images.length === 0 && index === 0,
        isLocal: true,
      };
    });

    setImages((current) => [...current, ...newImages]);
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    handleFiles(event.target.files);
    event.target.value = "";
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(true);
  }

  function handleDragLeave(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    handleFiles(event.dataTransfer.files);
  }

  function removeImage(imageId: string) {
    const image = images.find((item) => item.id === imageId);

    if (image?.isLocal) {
      URL.revokeObjectURL(image.src);
      localImageUrls.current.delete(image.src);
    }

    setImages((current) => {
      const remaining = current.filter((item) => item.id !== imageId);

      if (image?.isPrimary && remaining.length > 0) {
        remaining[0] = { ...remaining[0], isPrimary: true };
      }

      return remaining;
    });
  }

  function setPrimaryImage(imageId: string) {
    setImages((current) =>
      current.map((image) => ({
        ...image,
        isPrimary: image.id === imageId,
      }))
    );
  }

  function addSpecification() {
    setSpecifications((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        key: "",
        value: "",
      },
    ]);
  }

  function updateSpecification(
    id: string,
    field: "key" | "value",
    value: string
  ) {
    setSpecifications((current) =>
      current.map((spec) =>
        spec.id === id ? { ...spec, [field]: value } : spec
      )
    );
  }

  function removeSpecification(id: string) {
    setSpecifications((current) =>
      current.filter((spec) => spec.id !== id)
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>, status: ProductStatus) {
    event.preventDefault();

    if (images.length === 0) {
      setFormMessage("Add at least one product image.");
      return;
    }

    if (selectedCategories.length === 0) {
      setFormMessage("Select at least one category.");
      return;
    }

    updateForm("status", status);

    // Keep the payload local until the product API is connected.
    const productDraft = {
      ...form,
      status,
      price: numericPrice,
      discount: numericDiscount,
      discountedPrice,
      categories: selectedCategoryNames,
      images,
      specifications: specifications.filter(
        (spec) => spec.key.trim() && spec.value.trim()
      ),
    };

    console.log("Product preview payload:", productDraft);
    setFormMessage(
      status === "Active"
        ? "Product published successfully (local preview)."
        : "Draft saved successfully (local preview)."
    );
  }

  return (
    <main className="min-w-0 flex-1 bg-sub p-4 sm:p-6 lg:p-8">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-6">

        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => router.push("/seller/inventory")}
              aria-label="Back to inventory"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-primary text-ter transition-colors hover:bg-hover"
            >
              <ArrowLeft size={18} />
            </button>

            <div className="min-w-0">
              <h1 className="text-headline-lg-mobile text-ter md:text-headline-lg">
                Edit product
              </h1>
              <p className="mt-0.5 text-label-sm text-muted">
                Manage your product details and presentation
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:justify-end">
            <button
              type="button"
              onClick={(event) => {
                const formElement = document.getElementById(
                  "product-form"
                ) as HTMLFormElement;
                formElement.requestSubmit(
                  event.currentTarget as HTMLButtonElement
                );
                setFormMessage("Draft saved locally.");
              }}
              className="rounded-full border border-border bg-primary px-5 py-2.5 text-label-lg font-medium text-ter transition-colors hover:bg-hover"
              form="product-form"
              formAction=""
            >
              Save draft
            </button>

            <button
              type="submit"
              form="product-form"
              className="rounded-full bg-ter px-6 py-2.5 text-label-lg font-medium text-primary transition-opacity hover:opacity-90"
            >
              Publish
            </button>
          </div>
        </div>

        <form
          id="product-form"
          onSubmit={(event) => handleSubmit(event, "Active")}
          className="flex flex-col gap-6"
        >
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">

            {/* Main form */}
            <div className="order-2 flex min-w-0 flex-col gap-6 lg:order-1 lg:col-span-8">

              {/* Basic information */}
              <section className={sectionClasses}>
                <h2 className="text-title-lg font-medium text-ter">
                  Basic information
                </h2>

                <label className="flex flex-col gap-1.5">
                  <span className={labelClasses}>Product name</span>
                  <input
                    type="text"
                    required
                    maxLength={150}
                    value={form.name}
                    onChange={(event) =>
                      updateForm("name", event.target.value)
                    }
                    placeholder="Product name"
                    className={inputClasses}
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className={labelClasses}>Description</span>
                  <textarea
                    rows={4}
                    required
                    maxLength={2000}
                    value={form.description}
                    onChange={(event) =>
                      updateForm("description", event.target.value)
                    }
                    placeholder="Describe your product..."
                    className={`${inputClasses} resize-y`}
                  />
                  <span className="text-right text-label-sm text-muted">
                    {form.description.length}/2000
                  </span>
                </label>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="flex min-w-0 flex-col gap-1.5">
                    <span className={labelClasses}>SKU</span>
                    <input
                      type="text"
                      required
                      maxLength={80}
                      value={form.sku}
                      onChange={(event) =>
                        updateForm("sku", event.target.value)
                      }
                      className={`${inputClasses} tabular-nums`}
                    />
                  </label>

                  <label className="flex min-w-0 flex-col gap-1.5">
                    <span className={labelClasses}>Price (USD)</span>
                    <input
                      type="number"
                      required
                      min="0.01"
                      step="0.01"
                      value={form.price}
                      onChange={(event) =>
                        updateForm("price", event.target.value)
                      }
                      className={`${inputClasses} tabular-nums`}
                    />
                  </label>
                </div>
              </section>

              {/* Promotion */}
              <section className={sectionClasses}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-title-lg font-medium text-ter">
                    Promotion
                  </h2>

                  <label className="inline-flex cursor-pointer items-center gap-2.5">
                    <span className="text-label-sm text-ter">On sale</span>
                    <input
                      type="checkbox"
                      checked={form.promotionEnabled}
                      onChange={(event) =>
                        updateForm(
                          "promotionEnabled",
                          event.target.checked
                        )
                      }
                      className="peer sr-only"
                    />
                    <span className="relative h-6 w-10 rounded-full bg-disabled transition-colors peer-checked:bg-ter peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ter">
                      <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-primary shadow-sm transition-transform peer-checked:translate-x-4" />
                    </span>
                  </label>
                </div>

                {form.promotionEnabled ? (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <label className="flex min-w-0 flex-col gap-1.5">
                      <span className={labelClasses}>Discount (%)</span>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="1"
                        value={form.discount}
                        onChange={(event) =>
                          updateForm("discount", event.target.value)
                        }
                        className={`${inputClasses} tabular-nums`}
                      />
                    </label>

                    <label className="flex min-w-0 flex-col gap-1.5">
                      <span className={labelClasses}>Discounted price</span>
                      <input
                        type="text"
                        readOnly
                        value={currencyFormatter.format(discountedPrice)}
                        className={`${inputClasses} bg-sub text-muted tabular-nums`}
                      />
                    </label>

                    <label className="flex min-w-0 flex-col gap-1.5">
                      <span className={labelClasses}>Ends on</span>
                      <input
                        type="date"
                        value={form.promoEndsAt}
                        onChange={(event) =>
                          updateForm("promoEndsAt", event.target.value)
                        }
                        className={`${inputClasses} tabular-nums`}
                      />
                    </label>
                  </div>
                ) : (
                  <p className="text-body-md text-muted">
                    Enable the promotion to configure a discount.
                  </p>
                )}
              </section>

              {/* Categories */}
              <section className={sectionClasses}>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-title-lg font-medium text-ter">
                    Categories
                  </h2>
                  <Tag size={18} className="text-muted" />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {selectedCategoryNames.map((category) => (
                    <span
                      key={category.id}
                      className="inline-flex items-center gap-1.5 rounded-full bg-sub px-3.5 py-1.5 text-body-md text-ter"
                    >
                      {category.name}
                      <button
                        type="button"
                        aria-label={`Remove ${category.name}`}
                        onClick={() => toggleCategory(category.id)}
                        className="text-muted transition-colors hover:text-ter"
                      >
                        <X size={15} />
                      </button>
                    </span>
                  ))}

                  <select
                    aria-label="Add category"
                    value=""
                    onChange={(event) => {
                      if (event.target.value) {
                        toggleCategory(event.target.value);
                      }
                    }}
                    className="max-w-full rounded-full border border-border bg-primary px-4 py-1.5 text-body-md text-muted focus:border-ter focus:outline-none"
                  >
                    <option value="">Add category...</option>
                    {categories
                      .filter(
                        (category) =>
                          !selectedCategories.includes(category.id)
                      )
                      .map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                  </select>
                </div>
              </section>

              {/* Images */}
              <section className={sectionClasses}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-title-lg font-medium text-ter">
                      Images
                    </h2>
                    <p className="mt-1 text-label-sm text-muted">
                      Add up to 8 product images
                    </p>
                  </div>

                  <span className="text-label-sm tabular-nums text-muted">
                    {images.length}/8
                  </span>
                </div>

                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`flex cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border border-dashed p-6 text-center transition-colors sm:p-8 ${
                    isDragging
                      ? "border-ter bg-sub"
                      : "border-border bg-sub/40 hover:bg-sub"
                  }`}
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-sub text-muted">
                    <Upload size={22} />
                  </div>

                  <div>
                    <p className="text-body-md text-ter">
                      Drag images here or{" "}
                      <span className="font-medium underline underline-offset-4">
                        browse
                      </span>
                    </p>
                    <p className="mt-1 text-label-sm text-muted">
                      PNG, JPG or WEBP · Square 1:1 images recommended
                    </p>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    multiple
                    hidden
                    onChange={handleFileChange}
                  />
                </div>

                {images.length > 0 ? (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {images.map((image, index) => (
                      <div
                        key={image.id}
                        className="group relative aspect-square min-w-0 overflow-hidden rounded-lg border border-border bg-sub"
                      >
                        <img
                          src={image.src}
                          alt={`Product image ${index + 1}`}
                          className="h-full w-full object-cover"
                        />

                        {image.isPrimary ? (
                          <span className="absolute bottom-2 left-2 rounded-full bg-ter px-2 py-0.5 text-label-sm font-medium text-primary">
                            Primary
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setPrimaryImage(image.id)}
                            className="absolute bottom-2 left-2 rounded-full border border-border bg-primary/90 px-2 py-1 text-label-sm text-ter opacity-100 transition-opacity hover:bg-primary sm:opacity-0 sm:group-hover:opacity-100"
                          >
                            Set primary
                          </button>
                        )}

                        <span className="absolute left-2 top-2 flex h-7 w-7 items-center justify-center rounded-full border border-border bg-primary/90 text-muted">
                          <GripVertical size={15} />
                        </span>

                        <button
                          type="button"
                          aria-label="Remove image"
                          onClick={() => removeImage(image.id)}
                          className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full border border-border bg-primary text-ter transition-colors hover:bg-hover"
                        >
                          <X size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2 py-4 text-center">
                    <ImagePlus size={24} className="text-muted" />
                    <p className="text-body-md text-muted">
                      No images added yet
                    </p>
                  </div>
                )}

                <p className="text-label-sm text-muted">
                  Select an image as the primary product photo. It will be used
                  in the product preview.
                </p>
              </section>

              {/* Specifications */}
              <section className={sectionClasses}>
                <h2 className="text-title-lg font-medium text-ter">
                  Specifications
                </h2>

                <div className="flex flex-col gap-3">
                  {specifications.map((specification) => (
                    <div
                      key={specification.id}
                      className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_36px] items-center gap-2 sm:gap-3"
                    >
                      <input
                        type="text"
                        aria-label="Specification key"
                        placeholder="Property"
                        value={specification.key}
                        onChange={(event) =>
                          updateSpecification(
                            specification.id,
                            "key",
                            event.target.value
                          )
                        }
                        className="min-w-0 rounded-lg border border-border bg-primary px-3 py-2 text-body-md text-ter focus:border-ter focus:outline-none"
                      />

                      <input
                        type="text"
                        aria-label="Specification value"
                        placeholder="Value"
                        value={specification.value}
                        onChange={(event) =>
                          updateSpecification(
                            specification.id,
                            "value",
                            event.target.value
                          )
                        }
                        className="min-w-0 rounded-lg border border-border bg-primary px-3 py-2 text-body-md text-ter focus:border-ter focus:outline-none"
                      />

                      <button
                        type="button"
                        aria-label="Remove specification"
                        onClick={() =>
                          removeSpecification(specification.id)
                        }
                        className="flex h-9 w-9 items-center justify-center rounded-full text-muted transition-colors hover:bg-hover hover:text-ter"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={addSpecification}
                  className="inline-flex w-fit items-center gap-1.5 text-label-lg font-medium text-ter transition-colors hover:text-muted"
                >
                  <Plus size={18} />
                  Add specification
                </button>
              </section>

              {/* Inventory */}
              <section className={sectionClasses}>
                <h2 className="text-title-lg font-medium text-ter">
                  Inventory
                </h2>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="flex min-w-0 flex-col gap-1.5">
                    <span className={labelClasses}>
                      Initial stock quantity
                    </span>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={form.quantity}
                      onChange={(event) =>
                        updateForm("quantity", event.target.value)
                      }
                      className={`${inputClasses} tabular-nums`}
                    />
                  </label>

                  <label className="flex min-w-0 flex-col gap-1.5">
                    <span className={labelClasses}>
                      Low-stock threshold
                    </span>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={form.lowStockThreshold}
                      onChange={(event) =>
                        updateForm("lowStockThreshold", event.target.value)
                      }
                      className={`${inputClasses} tabular-nums`}
                    />
                  </label>
                </div>

                <p className="text-label-sm text-muted">
                  Reserved units are held automatically during checkout.
                </p>
              </section>
            </div>

            {/* Live preview */}
            <aside className="order-1 flex min-w-0 flex-col gap-6 lg:order-2 lg:col-span-4 lg:sticky lg:top-8">
              <section className="flex flex-col gap-4 rounded-lg border border-border bg-primary p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Eye size={17} className="text-muted" />
                    <span className="text-label-sm font-medium text-muted">
                      Live preview
                    </span>
                  </div>

                  <select
                    aria-label="Product status"
                    value={form.status}
                    onChange={(event) =>
                      updateForm("status", event.target.value as ProductStatus)
                    }
                    className="max-w-full rounded-full border border-border bg-primary px-3 py-1.5 text-label-sm text-ter focus:border-ter focus:outline-none"
                  >
                    <option value="Active">Active</option>
                    <option value="Draft">Draft</option>
                  </select>
                </div>

                {/* Preview card */}
                <article className="overflow-hidden rounded-lg border border-border bg-primary">
                  <div className="relative aspect-square overflow-hidden bg-sub">
                    {primaryImage ? (
                      <img
                        src={primaryImage.src}
                        alt={form.name || "Product preview"}
                        className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center gap-2 text-muted">
                        <ImagePlus size={32} />
                        <span className="text-label-sm">
                          Product image
                        </span>
                      </div>
                    )}

                    {form.status === "Draft" && (
                      <span className="absolute left-3 top-3 rounded-full bg-primary/90 px-3 py-1 text-label-sm font-medium text-ter">
                        Draft
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col gap-3 p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {form.promotionEnabled && numericDiscount > 0 ? (
                        <span className="inline-flex items-center rounded-full bg-ter px-2.5 py-0.5 text-label-sm font-medium tabular-nums text-primary">
                          -{numericDiscount}%
                        </span>
                      ) : (
                        <span />
                      )}

                      <div className="flex flex-wrap items-center justify-end gap-1.5 tabular-nums">
                        {form.promotionEnabled && numericDiscount > 0 && (
                          <span className="text-label-sm text-muted line-through">
                            {currencyFormatter.format(numericPrice)}
                          </span>
                        )}
                        <span className="text-label-lg font-medium text-ter">
                          {currencyFormatter.format(discountedPrice)}
                        </span>
                      </div>
                    </div>

                    <div className="min-w-0">
                      <h3 className="break-words text-title-md font-medium text-ter">
                        {form.name || "Product name"}
                      </h3>
                      <p className="mt-1 line-clamp-2 break-words text-body-md text-muted">
                        {form.description || "Product description"}
                      </p>
                    </div>

                    {selectedCategoryNames.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {selectedCategoryNames.map((category) => (
                          <span
                            key={category.id}
                            className="rounded-full bg-sub px-2.5 py-1 text-label-sm text-muted"
                          >
                            {category.name}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="border-t border-border pt-3">
                      <div className="flex items-center justify-between gap-2 text-label-sm">
                        <span className="text-muted">SKU</span>
                        <span className="break-all text-right tabular-nums text-ter">
                          {form.sku || "—"}
                        </span>
                      </div>

                      <div className="mt-2 flex items-center justify-between gap-2 text-label-sm">
                        <span className="text-muted">Stock</span>
                        <span className="tabular-nums text-ter">
                          {Number(form.quantity) || 0} units
                        </span>
                      </div>
                    </div>
                  </div>
                </article>

                <div className="rounded-lg border border-border bg-sub p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-label-sm text-muted">
                      Preview status
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-label-sm font-medium text-ter">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          form.status === "Active"
                            ? "bg-badge-popular"
                            : "bg-muted"
                        }`}
                      />
                      {form.status}
                    </span>
                  </div>
                </div>

                {formMessage && (
                  <p
                    role="status"
                    className="rounded-lg border border-border bg-sub p-3 text-label-sm text-ter"
                  >
                    {formMessage}
                  </p>
                )}
              </section>
            </aside>
          </div>

          {/* Form actions */}
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-5">
            <button
              type="button"
              onClick={() => router.push("/seller/inventory")}
              className="rounded-full border border-border bg-primary px-5 py-2.5 text-label-lg font-medium text-ter transition-colors hover:bg-hover"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={(event) => {
                event.preventDefault();
                handleSubmit(
                  {
                    preventDefault: () => {},
                  } as FormEvent<HTMLFormElement>,
                  "Draft"
                );
              }}
              className="rounded-full border border-border bg-primary px-5 py-2.5 text-label-lg font-medium text-ter transition-colors hover:bg-hover"
            >
              Save draft
            </button>

            <button
              type="submit"
              className="rounded-full bg-ter px-6 py-2.5 text-label-lg font-medium text-primary transition-opacity hover:opacity-90"
            >
              Publish
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
