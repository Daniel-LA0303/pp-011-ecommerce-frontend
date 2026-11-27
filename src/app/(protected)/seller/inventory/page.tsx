
"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  ChevronRight,
  ImagePlus,
  Lock,
  MoreHorizontal,
  Plus,
  Search,
  X,
} from "lucide-react";
import TablePagination from "@/features/customer-sellers/components/table-pagination";


type ProductStatus = "Active" | "Draft" | "Disabled";
type StatusFilter =
  | "all"
  | "active"
  | "draft"
  | "low-stock"
  | "out-of-stock"
  | "disabled";

type SortOption = "updated" | "available" | "price";

interface Category {
  id: string;
  name: string;
}

interface Product {
  productId: string;
  name: string;
  price: number;
  description: string;
  image: string;
  addBy: string;
  sku: string;
  inventoryStatus: boolean;
  createdAt: string;
  category: string;
  quantity: number;
  reserved: number;
  location: string;
  status: ProductStatus;
  reservations?: {
    reference: string;
    quantity: number;
    timeLeft: string;
  }[];
}

interface ProductForm {
  name: string;
  price: string;
  description: string;
  image: string;
  sku: string;
  inventoryStatus: boolean;
  location: string;
  quantity: string;
}

const categories: Category[] = [
  { id: "10000000-0000-4000-8000-000000000001", name: "Watches" },
  { id: "10000000-0000-4000-8000-000000000002", name: "Audio" },
  { id: "10000000-0000-4000-8000-000000000003", name: "Bags" },
  { id: "10000000-0000-4000-8000-000000000004", name: "Home" },
  { id: "10000000-0000-4000-8000-000000000005", name: "Accessories" },
];

const initialProducts: Product[] = [
  {
    productId: "P001",
    name: "Field Chrono 38",
    price: 280,
    description: "Classic field watch with brushed steel case.",
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrC2YSZlYFkTS04QcuCThcb_w1xRRJWFu1qvJGZR568RkBhNsST_CrYCDdWdiFfBGw32OUHiYhhUOA8fUpN6C1CjqtGeO8CQ-2V4o-Rz_q7f1LQFCuXTXcC5HjHJzmEkd4dz3yHzPSn28u1UHqwJu9knkNJRLxmfNgKp_MYQlmYxTgRd7D4P1_XpTuRSwQylafQ7AMaC5JH4ALYTj8glWiXQ8HjY-bRgUIlh4hGkHrEQLUCIdss",
    addBy: "seller",
    sku: "ST-WCH-038",
    inventoryStatus: true,
    createdAt: "2025-05-18T10:00:00",
    category: "Watches",
    quantity: 5,
    reserved: 3,
    location: "Warehouse A",
    status: "Active",
    reservations: [
      { reference: "#CHK-441", quantity: 1, timeLeft: "08:12 left" },
      { reference: "#CHK-442", quantity: 1, timeLeft: "06:45 left" },
      { reference: "#CHK-445", quantity: 1, timeLeft: "04:19 left" },
    ],
  },
  {
    productId: "P002",
    name: "Monolith Desk Speaker",
    price: 289,
    description: "Compact desktop speaker with balanced sound.",
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrC2KWh6Zx0sIHssThRtiti6lxUWvq8yjSvUpcOji85zvCGu3LRukH7tn7G631OMZOyJtIRfDoTgtlubpCCUHiHFjZAhZYZ9r8-iQtsKsOQ1nm4qIb8yNW3-gqsdHgOxr3intXZnWfNbTEIMGiXTuK-H-oFLNljlGhTYuRd79BgT53IpiSP-Pn3mpnGq9JxUCb1JxFQLxI-PMYmq9ycsenEEZAVCmJjr2ptkPY3wYMfNQpBhJQ",
    addBy: "seller",
    sku: "ST-AUD-104",
    inventoryStatus: true,
    createdAt: "2025-05-17T10:00:00",
    category: "Audio",
    quantity: 28,
    reserved: 4,
    location: "Warehouse A",
    status: "Active",
  },
  {
    productId: "P003",
    name: "Canvas Weekender Tote",
    price: 215,
    description: "Durable canvas travel bag.",
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrBr7JcZvnN4pE8w0mRJc4mvHEpAd1p41k-vGXkwQf_T96bZLvt1eZt8Q5rOccM4XVBzv17Qkc5eNffizK8A0gFgnNMVtV5icUqm2B5p2BWufbbUzblDK9sdNXzpytX0k6SYMr-gUuiAPkSNOv2mREZWrVjCQ7KBgsVYePB38zlq1phYnfVr93769mgjaHIsZ8Qek5aXd7redWhsR3A_zvDuolSNGUlIXiKPtXn5Cee6g2qp",
    addBy: "seller",
    sku: "ST-BAG-012",
    inventoryStatus: true,
    createdAt: "2025-05-16T10:00:00",
    category: "Bags",
    quantity: 18,
    reserved: 2,
    location: "Warehouse B",
    status: "Active",
  },
  {
    productId: "P004",
    name: "Oat Stoneware Vase",
    price: 92,
    description: "Handcrafted stoneware vase.",
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrCoNn2GE3zmf_U1EDJIQa6FNemkC9VSTRIvZbjZnOtW2M0jMg1yfrRND3-xX_H-6Q8z3aqEENtqyO-AUpy-dgN9f9fSPAe0T5qg_qkeaSaRBBbmSscyEQWfyQXUVmroFlzfgV_-gNPQgX1JHU8PMCA0U33EOS-3Jf4y68c6iE1wpenktx2xz7DNOlp9AHPBVeLXk-ZPGfO6et7J1FV7-wPjPecyugEPuPojUbOD7tHB-0G_NA",
    addBy: "seller",
    sku: "ST-HOM-071",
    inventoryStatus: true,
    createdAt: "2025-05-15T10:00:00",
    category: "Home",
    quantity: 0,
    reserved: 0,
    location: "Warehouse B",
    status: "Active",
  },
  {
    productId: "P005",
    name: "Studio Over-Ear",
    price: 390,
    description: "Over-ear headphones for studio listening.",
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrA4h4kDahsoJcFvjj5Q5ZZLMiqwskl_oX9HMH9VWq7rgL7y4cyOy2lXfvA1GVBm6oAtRlQFnHoG-K-z-YA4ii4qpsCluBC2f8zzTY5sjAuEG8dr1Br5g1ijldI3oxiiQ__HS3V8-Svo6OcQa7I2jBmTayqN39cezOa8qKXbr7fA7KQ-fZyheiOzKbeNcyyusO2Zs8n5wHG4vOW-VZdsf6auUpMJPCWtEFmAR3R9Oh4PYCR7pUx9AtkhGZ8",
    addBy: "seller",
    sku: "ST-AUD-209",
    inventoryStatus: true,
    createdAt: "2025-05-14T10:00:00",
    category: "Audio",
    quantity: 12,
    reserved: 0,
    location: "Warehouse A",
    status: "Draft",
  },
  {
    productId: "P006",
    name: "Silent Desk Clock",
    price: 130,
    description: "Minimalist silent clock for desks.",
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrCXJLOIHcgg-sEm3o8O0FCEi41x3ZkR4L7OCvQS2YqDLDCQTuG9ovrvwGXIL8--5TiWtZAUQNqrKljIgxx2HqbcXJE1ELDsTLXrvCA-1f6By8i2I3jxLfDPrE7BVxFmpS0uJdp43tyWANMqRaRjGjWuRz8j_KPnFbfBdcc0pUNam2UWFRbku0dWaEjLnlwWOaJp3JfUxXjxIBqx4ZYgRb-VhJ4ovQU6TcDQsZzv2no09B_lMsc",
    addBy: "seller",
    sku: "ST-HOM-033",
    inventoryStatus: false,
    createdAt: "2025-05-13T10:00:00",
    category: "Home",
    quantity: 9,
    reserved: 0,
    location: "Warehouse B",
    status: "Disabled",
  },
  {
    productId: "P007",
    name: "Gooseneck Kettle",
    price: 145,
    description: "Precision pour-over kettle.",
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrASufMA9MqwVfjDVfEp5HRnSyMzc8ZFNReCH3vHLxL4nZWKd2oXaPZbNtLpnorRRiDSjZ8vFFMwA-Z51_IfmzVNCWK8LTilNqHkY7lBggLNFj5Mqr07iBmabwrl-xhrlTVOK9BxhF2-86335pLMPxjmeCh8zuYiCOv8hS6czsk7VFmcV_rjB2QpfyfEUuoMNYxOLpNCzt9sW3DxMREXbzWsorWNILnwyDX-H-ZHsj_vWh7rHMGK",
    addBy: "seller",
    sku: "ST-HOM-052",
    inventoryStatus: true,
    createdAt: "2025-05-12T10:00:00",
    category: "Home",
    quantity: 21,
    reserved: 1,
    location: "Warehouse A",
    status: "Active",
  },
  {
    productId: "P008",
    name: "Travertine Catchall",
    price: 68,
    description: "Natural stone catchall tray.",
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrB_gKIFqChj4qETY-DvKH3940vS5yXp7N4uWc_2mOsxdpJP__pBhZSS22Cprrfprkc649JvQqh9gdbEcXrX8R7bR3Bd__K7ARokxP2WIb7nqAdwi_h0g7Z7jxbn0fFNclllkUOXM6ml4u_yQX3YKp8YsNF4NVSKbNB0m15kRfbRlOM8ph0VDajAgjnuajJfJ-pme8ON5nCQPb5T0p0evEw88CLOsAV3Yg-QeGGYvg6qA-ev1g",
    addBy: "seller",
    sku: "ST-ACC-019",
    inventoryStatus: true,
    createdAt: "2025-05-11T10:00:00",
    category: "Accessories",
    quantity: 34,
    reserved: 2,
    location: "Warehouse A",
    status: "Active",
  },
];

const initialForm: ProductForm = {
  name: "",
  price: "",
  description: "",
  image: "",
  sku: "",
  inventoryStatus: true,
  location: "",
  quantity: "0",
};

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const statusFilters: { label: string; value: StatusFilter }[] = [
  { label: "All", value: "all" },
  { label: "Active", value: "active" },
  { label: "Draft", value: "draft" },
  { label: "Low stock", value: "low-stock" },
  { label: "Out of stock", value: "out-of-stock" },
  { label: "Disabled", value: "disabled" },
];

function getAvailable(product: Product) {
  return Math.max(0, product.quantity - product.reserved);
}

function getStockStatus(product: Product) {
  const available = getAvailable(product);

  if (available === 0) return "Out of stock";
  if (available <= 5) return "Low stock";

  return product.status;
}

function getStatusClasses(status: string) {
  switch (status) {
    case "Active":
      return "bg-badge-popular text-on-badge-popular";
    case "Low stock":
    case "Draft":
      return "bg-badge-limited text-on-badge-limited";
    default:
      return "bg-sub text-muted";
  }
}

export default function InventoryPage() {
  const router = useRouter();

  const [products, setProducts] = useState(initialProducts);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState<SortOption>("updated");
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [expandedProductId, setExpandedProductId] = useState<string | null>(
    "P001"
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState<ProductForm>(initialForm);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [formError, setFormError] = useState("");

  const PAGE_SIZE = 5;

  const filteredProducts = useMemo(() => {
    return products
      .filter((product) => {
        const matchesSearch =
          product.name.toLowerCase().includes(search.toLowerCase()) ||
          product.sku.toLowerCase().includes(search.toLowerCase());

        const matchesCategory =
          categoryFilter === "all" || product.category === categoryFilter;

        const available = getAvailable(product);

        let matchesStatus = true;

        switch (statusFilter) {
          case "active":
            matchesStatus =
              product.status === "Active" &&
              product.inventoryStatus &&
              available > 5;
            break;
          case "draft":
            matchesStatus = product.status === "Draft";
            break;
          case "low-stock":
            matchesStatus = available > 0 && available <= 5;
            break;
          case "out-of-stock":
            matchesStatus = available === 0;
            break;
          case "disabled":
            matchesStatus =
              product.status === "Disabled" || !product.inventoryStatus;
            break;
        }

        return matchesSearch && matchesCategory && matchesStatus;
      })
      .sort((a, b) => {
        if (sortBy === "available") {
          return getAvailable(a) - getAvailable(b);
        }

        if (sortBy === "price") {
          return b.price - a.price;
        }

        return b.createdAt.localeCompare(a.createdAt);
      });
  }, [products, search, categoryFilter, statusFilter, sortBy]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / PAGE_SIZE)
  );

  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const allPageSelected =
    paginatedProducts.length > 0 &&
    paginatedProducts.every((product) =>
      selectedIds.includes(product.productId)
    );

  function updateFilter(callback: () => void) {
    callback();
    setCurrentPage(1);
    setSelectedIds([]);
  }

  function toggleProductSelection(productId: string) {
    setSelectedIds((current) =>
      current.includes(productId)
        ? current.filter((id) => id !== productId)
        : [...current, productId]
    );
  }

  function togglePageSelection() {
    const pageIds = paginatedProducts.map((product) => product.productId);

    if (allPageSelected) {
      setSelectedIds((current) =>
        current.filter((id) => !pageIds.includes(id))
      );
    } else {
      setSelectedIds((current) => [
        ...new Set([...current, ...pageIds]),
      ]);
    }
  }

  function toggleCategory(categoryId: string) {
    setSelectedCategories((current) =>
      current.includes(categoryId)
        ? current.filter((id) => id !== categoryId)
        : [...current, categoryId]
    );
  }

  function openCreateModal() {
    setForm(initialForm);
    setSelectedCategories([]);
    setFormError("");
    setIsModalOpen(true);
  }

  function handleCreateProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (selectedCategories.length === 0) {
      setFormError("Select at least one category.");
      return;
    }

    const productId = crypto.randomUUID();

    // addBy and orgId will come from the authenticated user and organization.
    const response = {
      productId,
      name: form.name,
      price: Number(form.price),
      description: form.description,
      image: form.image,
      addBy: "current-user",
      sku: form.sku,
      inventoryStatus: form.inventoryStatus,
      orgId: "current-organization",
      status: form.inventoryStatus ? "ACTIVE" : "DISABLED",
      averageRating: 0,
      totalReviews: 0,
      isPromo: false,
      discountPercentage: 0,
      promoEndsAt: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      specifications: {},
      categories: categories.filter((category) =>
        selectedCategories.includes(category.id)
      ),
    };

    const newProduct: Product = {
      productId: response.productId,
      name: response.name,
      price: response.price,
      description: response.description,
      image: response.image,
      addBy: response.addBy,
      sku: response.sku,
      inventoryStatus: response.inventoryStatus,
      createdAt: response.createdAt,
      category:
        categories.find((category) => category.id === selectedCategories[0])
          ?.name ?? "Other",
      quantity: Number(form.quantity),
      reserved: 0,
      location: form.location,
      status: form.inventoryStatus ? "Active" : "Disabled",
    };

    setProducts((current) => [newProduct, ...current]);
    setIsModalOpen(false);

    router.push(`/seller/inventory/${response.productId}`);
  }

  return (
    <main className="min-w-0 flex-1 bg-sub p-6 lg:p-8">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-6">

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-baseline gap-3">
            <h1 className="text-headline-lg-mobile text-ter md:text-headline-lg">
              Inventory
            </h1>
            <span className="text-body-md tabular-nums text-muted">
              {products.length} products
            </span>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-ter px-5 py-2.5 text-label-lg font-medium text-primary transition-colors hover:opacity-90"
          >
            <Plus size={17} />
            Add product
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {statusFilters.map((filter) => (
                <button
                  key={filter.value}
                  type="button"
                  onClick={() =>
                    updateFilter(() => setStatusFilter(filter.value))
                  }
                  className={`shrink-0 rounded-full px-4 py-1.5 text-label-lg transition-colors ${
                    statusFilter === filter.value
                      ? "bg-ter text-primary"
                      : "border border-border bg-primary text-ter hover:bg-hover"
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <select
                aria-label="Filter by category"
                value={categoryFilter}
                onChange={(event) =>
                  updateFilter(() => setCategoryFilter(event.target.value))
                }
                className="rounded-full border border-border bg-primary px-4 py-1.5 text-body-md text-ter focus:outline-none"
              >
                <option value="all">Category: All</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.name}>
                    {category.name}
                  </option>
                ))}
              </select>

              <select
                aria-label="Sort inventory"
                value={sortBy}
                onChange={(event) =>
                  updateFilter(() =>
                    setSortBy(event.target.value as SortOption)
                  )
                }
                className="rounded-full border border-border bg-primary px-4 py-1.5 text-body-md text-ter focus:outline-none"
              >
                <option value="updated">Sort: Updated</option>
                <option value="available">Available: Low to high</option>
                <option value="price">Price: High to low</option>
              </select>
            </div>
          </div>

          <div className="relative max-w-sm">
            <Search
              size={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              type="search"
              value={search}
              onChange={(event) =>
                updateFilter(() => setSearch(event.target.value))
              }
              placeholder="Search products or SKU..."
              className="w-full rounded-lg border border-border bg-primary py-2 pl-10 pr-4 text-body-md text-ter placeholder:text-muted focus:border-ter focus:outline-none"
            />
          </div>
        </div>

        {/* Selection information */}
        {selectedIds.length > 0 && (
          <div className="flex items-center justify-between rounded-lg border border-border bg-primary px-4 py-3">
            <span className="text-body-md text-ter">
              {selectedIds.length} products selected
            </span>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="text-label-sm font-medium text-muted hover:text-ter"
            >
              Clear selection
            </button>
          </div>
        )}

        {/* Inventory table */}
        <div className="overflow-x-auto rounded-lg border border-border bg-primary">
          <table className="w-full min-w-[950px] border-collapse text-left">
            <thead>
              <tr className="text-label-sm text-muted">
                <th className="w-10 py-3.5 pl-5 pr-3">
                  <input
                    type="checkbox"
                    aria-label="Select all products on this page"
                    checked={allPageSelected}
                    onChange={togglePageSelection}
                    className="h-4 w-4 rounded border-border accent-current"
                  />
                </th>
                <th className="px-3 py-3.5 font-medium">Product</th>
                <th className="px-3 py-3.5 font-medium">Category</th>
                <th className="px-3 py-3.5 text-right font-medium">Price</th>
                <th className="px-3 py-3.5 text-right font-medium">On hand</th>
                <th className="px-3 py-3.5 text-right font-medium">
                  <span className="inline-flex items-center justify-end gap-1">
                    Reserved
                    <span title="Units held in active checkouts">
                      <MoreHorizontal size={15} />
                    </span>
                  </span>
                </th>
                <th className="px-3 py-3.5 text-right font-medium">
                  Available
                </th>
                <th className="px-3 py-3.5 font-medium">Status</th>
                <th className="py-3.5 pl-3 pr-5 text-right font-medium">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="text-body-md">
              {paginatedProducts.map((product) => {
                const available = getAvailable(product);
                const stockStatus = getStockStatus(product);
                const isExpanded = expandedProductId === product.productId;

                return (
                  <>
                    <tr
                      key={product.productId}
                      className={`border-t border-border transition-colors ${
                        isExpanded ? "bg-sub" : "hover:bg-sub"
                      }`}
                    >
                      <td className="py-3.5 pl-5 pr-3">
                        <input
                          type="checkbox"
                          aria-label={`Select ${product.name}`}
                          checked={selectedIds.includes(product.productId)}
                          onChange={() =>
                            toggleProductSelection(product.productId)
                          }
                          className="h-4 w-4 rounded border-border accent-current"
                        />
                      </td>

                      <td className="px-3 py-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={product.image}
                            alt={product.name}
                            className="h-10 w-10 shrink-0 rounded-md border border-border bg-primary object-cover"
                          />
                          <div className="min-w-0">
                            <p className="font-medium text-ter">
                              {product.name}
                            </p>
                            <p className="text-label-sm tabular-nums text-muted">
                              SKU: {product.sku}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-3.5 text-muted">
                        {product.category}
                      </td>

                      <td className="px-3 py-3.5 text-right tabular-nums text-ter">
                        {currencyFormatter.format(product.price)}
                      </td>

                      <td className="px-3 py-3.5 text-right tabular-nums text-ter">
                        {product.quantity}
                      </td>

                      <td className="px-3 py-3.5 text-right tabular-nums text-ter">
                        {product.reserved}
                      </td>

                      <td className="px-3 py-3.5 text-right font-medium tabular-nums text-ter">
                        {available}
                      </td>

                      <td className="px-3 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-label-sm ${getStatusClasses(stockStatus)}`}
                        >
                          {stockStatus === "Disabled" && <Lock size={12} />}
                          {stockStatus}
                        </span>
                      </td>

                      <td className="py-3.5 pl-3 pr-5 text-right">
                        <div className="inline-flex items-center gap-1">
                          {product.reservations?.length ? (
                            <button
                              type="button"
                              title="View reservations"
                              aria-label={`View reservations for ${product.name}`}
                              onClick={() =>
                                setExpandedProductId(
                                  isExpanded ? null : product.productId
                                )
                              }
                              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-hover hover:text-ter"
                            >
                              {isExpanded ? (
                                <ChevronDown size={17} />
                              ) : (
                                <ChevronRight size={17} />
                              )}
                            </button>
                          ) : null}

                          <button
                            type="button"
                            title="Edit product"
                            aria-label={`Edit ${product.name}`}
                            onClick={() =>
                              router.push(`/seller/inventory/${product.productId}`)
                            }
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-hover hover:text-ter"
                          >
                            <MoreHorizontal size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>

                    {isExpanded && product.reservations && (
                      <tr
                        key={`${product.productId}-reservations`}
                        className="border-t border-border bg-sub"
                      >
                        <td colSpan={9} className="px-14 py-4">
                          <div className="flex flex-col gap-2.5 rounded-lg border border-border bg-primary p-4">
                            <p className="text-label-sm font-medium text-ter">
                              {product.reservations.length} active reservations
                            </p>

                            <div className="grid grid-cols-1 gap-3 text-label-sm sm:grid-cols-3">
                              {product.reservations.map((reservation) => (
                                <div
                                  key={reservation.reference}
                                  className="flex items-center justify-between gap-2 rounded-md bg-sub px-3 py-2"
                                >
                                  <span className="tabular-nums text-ter">
                                    Qty {reservation.quantity} ·{" "}
                                    {reservation.reference}
                                  </span>
                                  <span className="shrink-0 tabular-nums text-muted">
                                    {reservation.timeLeft}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                );
              })}

              {paginatedProducts.length === 0 && (
                <tr className="border-t border-border">
                  <td colSpan={9} className="px-6 py-12 text-center">
                    <p className="text-body-md font-medium text-ter">
                      No products found
                    </p>
                    <p className="mt-1 text-sm text-muted">
                      Try changing your search or filters.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <TablePagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={filteredProducts.length}
          pageSize={PAGE_SIZE}
          itemLabel="products"
          onPageChange={setCurrentPage}
        />
      </div>

      {/* Create product modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
          onClick={() => setIsModalOpen(false)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-product-title"
            onClick={(event) => event.stopPropagation()}
            className="my-auto flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-border bg-primary shadow-xl"
          >
            {/* Modal header */}
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <div>
                <h2
                  id="create-product-title"
                  className="text-title-lg text-ter"
                >
                  Add product
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Add a new product to your inventory
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close modal"
                className="flex h-9 w-9 items-center justify-center rounded-full text-muted transition-colors hover:bg-hover hover:text-ter"
              >
                <X size={19} />
              </button>
            </div>

            {/* Modal form */}
            <form
              onSubmit={handleCreateProduct}
              className="flex min-h-0 flex-1 flex-col"
            >
              <div className="flex-1 space-y-5 overflow-y-auto p-6">
                {/* Basic information */}
                <div className="space-y-4">
                  <h3 className="text-label-lg font-medium text-ter">
                    Basic information
                  </h3>

                  <div>
                    <label
                      htmlFor="product-name"
                      className="mb-1.5 block text-label-sm text-ter"
                    >
                      Product name
                    </label>
                    <input
                      id="product-name"
                      required
                      maxLength={150}
                      value={form.name}
                      onChange={(event) =>
                        setForm({ ...form, name: event.target.value })
                      }
                      placeholder="e.g. Minimalist Watch"
                      className="w-full rounded-lg border border-border bg-sub px-3.5 py-2.5 text-body-md text-ter placeholder:text-muted focus:border-ter focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="product-sku"
                        className="mb-1.5 block text-label-sm text-ter"
                      >
                        SKU
                      </label>
                      <input
                        id="product-sku"
                        required
                        maxLength={80}
                        value={form.sku}
                        onChange={(event) =>
                          setForm({ ...form, sku: event.target.value })
                        }
                        placeholder="ST-WCH-001"
                        className="w-full rounded-lg border border-border bg-sub px-3.5 py-2.5 text-body-md text-ter placeholder:text-muted focus:border-ter focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="product-price"
                        className="mb-1.5 block text-label-sm text-ter"
                      >
                        Price
                      </label>
                      <input
                        id="product-price"
                        type="number"
                        required
                        min="0.01"
                        step="0.01"
                        value={form.price}
                        onChange={(event) =>
                          setForm({ ...form, price: event.target.value })
                        }
                        placeholder="0.00"
                        className="w-full rounded-lg border border-border bg-sub px-3.5 py-2.5 text-body-md text-ter placeholder:text-muted focus:border-ter focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="product-description"
                      className="mb-1.5 block text-label-sm text-ter"
                    >
                      Description
                    </label>
                    <textarea
                      id="product-description"
                      required
                      rows={3}
                      maxLength={2000}
                      value={form.description}
                      onChange={(event) =>
                        setForm({ ...form, description: event.target.value })
                      }
                      placeholder="Describe your product..."
                      className="w-full resize-y rounded-lg border border-border bg-sub px-3.5 py-2.5 text-body-md text-ter placeholder:text-muted focus:border-ter focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="product-image"
                      className="mb-1.5 block text-label-sm text-ter"
                    >
                      Image URL
                    </label>
                    <div className="flex items-center gap-2">
                      <ImagePlus size={19} className="shrink-0 text-muted" />
                      <input
                        id="product-image"
                        type="url"
                        required
                        value={form.image}
                        onChange={(event) =>
                          setForm({ ...form, image: event.target.value })
                        }
                        placeholder="https://example.com/product.jpg"
                        className="w-full rounded-lg border border-border bg-sub px-3.5 py-2.5 text-body-md text-ter placeholder:text-muted focus:border-ter focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t border-border" />

                {/* Inventory information */}
                <div className="space-y-4">
                  <h3 className="text-label-lg font-medium text-ter">
                    Inventory information
                  </h3>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="product-quantity"
                        className="mb-1.5 block text-label-sm text-ter"
                      >
                        Initial quantity
                      </label>
                      <input
                        id="product-quantity"
                        type="number"
                        required
                        min="0"
                        step="1"
                        value={form.quantity}
                        onChange={(event) =>
                          setForm({ ...form, quantity: event.target.value })
                        }
                        className="w-full rounded-lg border border-border bg-sub px-3.5 py-2.5 text-body-md text-ter focus:border-ter focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="product-location"
                        className="mb-1.5 block text-label-sm text-ter"
                      >
                        Storage location
                      </label>
                      <input
                        id="product-location"
                        required
                        value={form.location}
                        onChange={(event) =>
                          setForm({ ...form, location: event.target.value })
                        }
                        placeholder="e.g. Warehouse A"
                        className="w-full rounded-lg border border-border bg-sub px-3.5 py-2.5 text-body-md text-ter placeholder:text-muted focus:border-ter focus:outline-none"
                      />
                    </div>
                  </div>

                  <label className="flex cursor-pointer items-center justify-between gap-4 rounded-lg border border-border bg-sub p-3.5">
                    <div>
                      <span className="block text-label-sm font-medium text-ter">
                        Inventory enabled
                      </span>
                      <span className="mt-0.5 block text-sm text-muted">
                        Allow this product to be available for sale
                      </span>
                    </div>

                    <input
                      type="checkbox"
                      checked={form.inventoryStatus}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          inventoryStatus: event.target.checked,
                        })
                      }
                      className="h-4 w-4 accent-current"
                    />
                  </label>
                </div>

                <div className="border-t border-border" />

                {/* Categories */}
                <div className="space-y-3">
                  <div>
                    <h3 className="text-label-lg font-medium text-ter">
                      Categories
                    </h3>
                    <p className="mt-1 text-sm text-muted">
                      Select one or more categories for this product.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {categories.map((category) => (
                      <label
                        key={category.id}
                        className="flex cursor-pointer items-center gap-3 rounded-lg border border-border bg-sub px-3.5 py-3 transition-colors hover:bg-hover"
                      >
                        <input
                          type="checkbox"
                          checked={selectedCategories.includes(category.id)}
                          onChange={() => toggleCategory(category.id)}
                          className="h-4 w-4 accent-current"
                        />
                        <span className="text-body-md text-ter">
                          {category.name}
                        </span>
                      </label>
                    ))}
                  </div>

                  {formError && (
                    <p className="text-sm text-red-600">{formError}</p>
                  )}
                </div>
              </div>

              {/* Modal footer */}
              <div className="flex flex-wrap justify-end gap-2 border-t border-border bg-sub px-6 py-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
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
          </section>
        </div>
      )}
    </main>
  );
}
