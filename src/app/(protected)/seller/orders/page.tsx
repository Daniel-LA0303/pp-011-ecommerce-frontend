"use client";

import { useMemo, useState } from "react";
import {
  Search,
  SlidersHorizontal,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  X,
  Package,
  Truck,
  MapPin,
  CalendarDays,
  UserRound,
  CreditCard,
  Check,
  Clock3,
  ExternalLink,
  Printer,
  ArrowUpDown,
  PackageCheck,
  ClipboardList,
  SearchX,
} from "lucide-react";

type OrderStatus =
  | "Ordered"
  | "Packed"
  | "Shipped"
  | "Out for delivery"
  | "Delivered";

type Carrier =
  | "DHL Express"
  | "UPS"
  | "FedEx"
  | "USPS"
  | "Estafeta"
  | "Redpack";

type OrderItem = {
  id: string;
  name: string;
  sku: string;
  variant: string;
  image: string;
  quantity: number;
  price: number;
};

type Order = {
  id: string;
  orderNumber: string;
  customer: string;
  email: string;
  date: string;
  status: OrderStatus;
  paymentStatus: "Paid";
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  carrier: Carrier | "";
  trackingNumber: string;
  address: {
    street: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
};

const ORDER_STATUSES: OrderStatus[] = [
  "Ordered",
  "Packed",
  "Shipped",
  "Out for delivery",
  "Delivered",
];

const CARRIERS: Carrier[] = [
  "DHL Express",
  "UPS",
  "FedEx",
  "USPS",
  "Estafeta",
  "Redpack",
];

const INITIAL_ORDERS: Order[] = [
  {
    id: "1",
    orderNumber: "ST-4821",
    customer: "Clara Vance",
    email: "clara.vance@email.com",
    date: "2026-11-25T10:42:00",
    status: "Ordered",
    paymentStatus: "Paid",
    subtotal: 340,
    shipping: 12,
    carrier: "",
    trackingNumber: "",
    address: {
      street: "412 Mercer St, Apt 4B",
      city: "New York",
      state: "NY",
      postalCode: "10013",
      country: "United States",
    },
    items: [
      {
        id: "1-1",
        name: "Minimalist Watch",
        sku: "STW-001",
        variant: "Brushed Steel / 38mm",
        image:
          "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=160&h=160&fit=crop",
        quantity: 1,
        price: 280,
      },
      {
        id: "1-2",
        name: "Stoneware Tray",
        sku: "STT-014",
        variant: "Matte Chalk",
        image:
          "https://images.unsplash.com/photo-1610701596007-11502861dcfa?w=160&h=160&fit=crop",
        quantity: 1,
        price: 60,
      },
    ],
  },
  {
    id: "2",
    orderNumber: "ST-4819",
    customer: "Marcus Thorne",
    email: "marcus.thorne@email.com",
    date: "2026-11-24T16:18:00",
    status: "Ordered",
    paymentStatus: "Paid",
    subtotal: 210,
    shipping: 10,
    carrier: "",
    trackingNumber: "",
    address: {
      street: "85 Bedford Ave",
      city: "Brooklyn",
      state: "NY",
      postalCode: "11211",
      country: "United States",
    },
    items: [
      {
        id: "2-1",
        name: "Everyday Backpack",
        sku: "BAG-008",
        variant: "Olive Green",
        image:
          "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=160&h=160&fit=crop",
        quantity: 1,
        price: 210,
      },
    ],
  },
  {
    id: "3",
    orderNumber: "ST-4816",
    customer: "Elena Rostova",
    email: "elena.rostova@email.com",
    date: "2026-11-24T11:35:00",
    status: "Packed",
    paymentStatus: "Paid",
    subtotal: 495,
    shipping: 15,
    carrier: "DHL Express",
    trackingNumber: "",
    address: {
      street: "221 Baker Street",
      city: "London",
      state: "Greater London",
      postalCode: "NW1 6XE",
      country: "United Kingdom",
    },
    items: [
      {
        id: "3-1",
        name: "Ceramic Coffee Set",
        sku: "CER-022",
        variant: "Sand / Set of 4",
        image:
          "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=160&h=160&fit=crop",
        quantity: 1,
        price: 195,
      },
      {
        id: "3-2",
        name: "Linen Tablecloth",
        sku: "LIN-012",
        variant: "Natural / 180cm",
        image:
          "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=160&h=160&fit=crop",
        quantity: 2,
        price: 150,
      },
    ],
  },
  {
    id: "4",
    orderNumber: "ST-4814",
    customer: "Julian Mercer",
    email: "julian.mercer@email.com",
    date: "2026-11-23T09:20:00",
    status: "Ordered",
    paymentStatus: "Paid",
    subtotal: 145,
    shipping: 8,
    carrier: "",
    trackingNumber: "",
    address: {
      street: "18 Rue de Rivoli",
      city: "Paris",
      state: "Île-de-France",
      postalCode: "75004",
      country: "France",
    },
    items: [
      {
        id: "4-1",
        name: "Leather Card Holder",
        sku: "ACC-031",
        variant: "Dark Brown",
        image:
          "https://images.unsplash.com/photo-1627123424574-724758594e93?w=160&h=160&fit=crop",
        quantity: 1,
        price: 145,
      },
    ],
  },
  {
    id: "5",
    orderNumber: "ST-4811",
    customer: "Sora Takahashi",
    email: "sora.t@email.com",
    date: "2026-11-22T14:05:00",
    status: "Shipped",
    paymentStatus: "Paid",
    subtotal: 320,
    shipping: 14,
    carrier: "UPS",
    trackingNumber: "1Z999AA10123456784",
    address: {
      street: "2-8-1 Shibuya",
      city: "Tokyo",
      state: "Tokyo",
      postalCode: "150-0002",
      country: "Japan",
    },
    items: [
      {
        id: "5-1",
        name: "Analog Camera",
        sku: "CAM-002",
        variant: "Silver",
        image:
          "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=160&h=160&fit=crop",
        quantity: 1,
        price: 320,
      },
    ],
  },
  {
    id: "6",
    orderNumber: "ST-4808",
    customer: "Noah Williams",
    email: "noah.w@email.com",
    date: "2026-11-21T12:30:00",
    status: "Out for delivery",
    paymentStatus: "Paid",
    subtotal: 89,
    shipping: 8,
    carrier: "FedEx",
    trackingNumber: "FDX-8492017365",
    address: {
      street: "700 Market Street",
      city: "San Francisco",
      state: "CA",
      postalCode: "94103",
      country: "United States",
    },
    items: [
      {
        id: "6-1",
        name: "Minimal Desk Lamp",
        sku: "HOM-019",
        variant: "Warm White",
        image:
          "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=160&h=160&fit=crop",
        quantity: 1,
        price: 89,
      },
    ],
  },
  {
    id: "7",
    orderNumber: "ST-4805",
    customer: "Amelia Hart",
    email: "amelia.hart@email.com",
    date: "2026-11-20T08:45:00",
    status: "Delivered",
    paymentStatus: "Paid",
    subtotal: 175,
    shipping: 10,
    carrier: "Estafeta",
    trackingNumber: "EST-572019384",
    address: {
      street: "Av. Presidente Masaryk 120",
      city: "Mexico City",
      state: "CDMX",
      postalCode: "11560",
      country: "Mexico",
    },
    items: [
      {
        id: "7-1",
        name: "Leather Shoulder Bag",
        sku: "BAG-023",
        variant: "Black",
        image:
          "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=160&h=160&fit=crop",
        quantity: 1,
        price: 175,
      },
    ],
  },
  {
    id: "8",
    orderNumber: "ST-4802",
    customer: "Oliver Bennett",
    email: "oliver.b@email.com",
    date: "2026-11-19T17:12:00",
    status: "Delivered",
    paymentStatus: "Paid",
    subtotal: 260,
    shipping: 12,
    carrier: "DHL Express",
    trackingNumber: "DHL-938472019",
    address: {
      street: "14 King Street",
      city: "Manchester",
      state: "England",
      postalCode: "M2 6AB",
      country: "United Kingdom",
    },
    items: [
      {
        id: "8-1",
        name: "Wool Weekend Bag",
        sku: "BAG-040",
        variant: "Charcoal",
        image:
          "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=160&h=160&fit=crop",
        quantity: 1,
        price: 260,
      },
    ],
  },
  {
    id: "9",
    orderNumber: "ST-4798",
    customer: "Isabella Moore",
    email: "isabella.m@email.com",
    date: "2026-11-18T13:50:00",
    status: "Packed",
    paymentStatus: "Paid",
    subtotal: 128,
    shipping: 9,
    carrier: "UPS",
    trackingNumber: "",
    address: {
      street: "33 Oxford Street",
      city: "Sydney",
      state: "NSW",
      postalCode: "2000",
      country: "Australia",
    },
    items: [
      {
        id: "9-1",
        name: "Glass Water Bottle",
        sku: "HOM-025",
        variant: "Clear / 750ml",
        image:
          "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=160&h=160&fit=crop",
        quantity: 2,
        price: 64,
      },
    ],
  },
  {
    id: "10",
    orderNumber: "ST-4794",
    customer: "Ethan Cole",
    email: "ethan.cole@email.com",
    date: "2026-11-17T10:15:00",
    status: "Shipped",
    paymentStatus: "Paid",
    subtotal: 420,
    shipping: 16,
    carrier: "FedEx",
    trackingNumber: "FDX-192837465",
    address: {
      street: "500 Boylston St",
      city: "Boston",
      state: "MA",
      postalCode: "02116",
      country: "United States",
    },
    items: [
      {
        id: "10-1",
        name: "Mechanical Keyboard",
        sku: "TEC-014",
        variant: "Graphite / ISO",
        image:
          "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=160&h=160&fit=crop",
        quantity: 1,
        price: 420,
      },
    ],
  },
  {
    id: "11",
    orderNumber: "ST-4791",
    customer: "Mia Thompson",
    email: "mia.thompson@email.com",
    date: "2026-11-16T15:22:00",
    status: "Ordered",
    paymentStatus: "Paid",
    subtotal: 74,
    shipping: 7,
    carrier: "",
    trackingNumber: "",
    address: {
      street: "90 Queen Street",
      city: "Toronto",
      state: "ON",
      postalCode: "M5H 2N2",
      country: "Canada",
    },
    items: [
      {
        id: "11-1",
        name: "Scented Candle",
        sku: "DEC-009",
        variant: "Cedarwood / 250g",
        image:
          "https://images.unsplash.com/photo-1603006905003-be475563bc59?w=160&h=160&fit=crop",
        quantity: 2,
        price: 37,
      },
    ],
  },
  {
    id: "12",
    orderNumber: "ST-4788",
    customer: "Lucas Reed",
    email: "lucas.reed@email.com",
    date: "2026-11-15T09:10:00",
    status: "Shipped",
    paymentStatus: "Paid",
    subtotal: 198,
    shipping: 11,
    carrier: "DHL Express",
    trackingNumber: "DHL-019283746",
    address: {
      street: "10 Downing Street",
      city: "London",
      state: "Greater London",
      postalCode: "SW1A 2AA",
      country: "United Kingdom",
    },
    items: [
      {
        id: "12-1",
        name: "Wireless Headphones",
        sku: "TEC-033",
        variant: "Midnight",
        image:
          "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=160&h=160&fit=crop",
        quantity: 1,
        price: 198,
      },
    ],
  },
];

const FILTERS = [
  { label: "All", value: "All" },
  { label: "To process", value: "Ordered" },
  { label: "Packed", value: "Packed" },
  { label: "Shipped", value: "Shipped" },
  { label: "Out for delivery", value: "Out for delivery" },
  { label: "Delivered", value: "Delivered" },
] as const;

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);

const formatDate = (date: string) =>
  new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(date));

const getItemCount = (order: Order) =>
  order.items.reduce((total, item) => total + item.quantity, 0);

const getStatusClasses = (status: OrderStatus) => {
  switch (status) {
    case "Ordered":
      return "bg-badge-limited text-on-badge-limited";
    case "Packed":
      return "bg-sub text-ter border border-border";
    case "Shipped":
      return "bg-badge-new text-on-badge-new";
    case "Out for delivery":
      return "bg-badge-popular text-on-badge-popular";
    case "Delivered":
      return "bg-sub text-ter border border-border";
  }
};

const getStatusStep = (status: OrderStatus) =>
  ORDER_STATUSES.indexOf(status);

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [activeFilter, setActiveFilter] = useState<string>("All");
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const [selectedOrders, setSelectedOrders] = useState<string[]>([]);
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const [editingStatus, setEditingStatus] = useState<OrderStatus>("Ordered");
  const [editingCarrier, setEditingCarrier] = useState<Carrier | "">("");
  const [editingTracking, setEditingTracking] = useState("");
  const [modalMessage, setModalMessage] = useState("");

  const activeOrder = orders.find((order) => order.id === activeOrderId);

  const filteredOrders = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return orders
      .filter((order) => {
        const matchesFilter =
          activeFilter === "All" || order.status === activeFilter;

        const matchesSearch =
          !normalizedSearch ||
          order.orderNumber.toLowerCase().includes(normalizedSearch) ||
          order.customer.toLowerCase().includes(normalizedSearch) ||
          order.email.toLowerCase().includes(normalizedSearch) ||
          order.items.some(
            (item) =>
              item.name.toLowerCase().includes(normalizedSearch) ||
              item.sku.toLowerCase().includes(normalizedSearch),
          );

        return matchesFilter && matchesSearch;
      })
      .sort((a, b) => {
        const difference =
          new Date(b.date).getTime() - new Date(a.date).getTime();

        return sortOrder === "newest" ? difference : -difference;
      });
  }, [orders, activeFilter, search, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / pageSize));

  const paginatedOrders = filteredOrders.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  const statusCounts = useMemo(
    () => ({
      All: orders.length,
      Ordered: orders.filter((order) => order.status === "Ordered").length,
      Packed: orders.filter((order) => order.status === "Packed").length,
      Shipped: orders.filter((order) => order.status === "Shipped").length,
      "Out for delivery": orders.filter(
        (order) => order.status === "Out for delivery",
      ).length,
      Delivered: orders.filter((order) => order.status === "Delivered").length,
    }),
    [orders],
  );

  const pageOrderIds = paginatedOrders.map((order) => order.id);

  const allPageSelected =
    pageOrderIds.length > 0 &&
    pageOrderIds.every((id) => selectedOrders.includes(id));

  const openOrder = (order: Order) => {
    setActiveOrderId(order.id);
    setEditingStatus(order.status);
    setEditingCarrier(order.carrier);
    setEditingTracking(order.trackingNumber);
    setModalMessage("");
  };

  const closeOrder = () => {
    setActiveOrderId(null);
    setModalMessage("");
  };

  const toggleOrderSelection = (orderId: string) => {
    setSelectedOrders((previous) =>
      previous.includes(orderId)
        ? previous.filter((id) => id !== orderId)
        : [...previous, orderId],
    );
  };

  const togglePageSelection = () => {
    setSelectedOrders((previous) => {
      if (allPageSelected) {
        return previous.filter((id) => !pageOrderIds.includes(id));
      }

      return [...new Set([...previous, ...pageOrderIds])];
    });
  };

  const saveOrderChanges = () => {
    if (!activeOrder) return;

    const requiresTracking =
      getStatusStep(editingStatus) >= getStatusStep("Shipped");

    if (requiresTracking && (!editingCarrier || !editingTracking.trim())) {
      setModalMessage(
        "Select a carrier and enter a tracking number before shipping this order.",
      );
      return;
    }

    setOrders((previous) =>
      previous.map((order) =>
        order.id === activeOrder.id
          ? {
              ...order,
              status: editingStatus,
              carrier: editingCarrier,
              trackingNumber: editingTracking.trim(),
            }
          : order,
      ),
    );

    setModalMessage("Order updated successfully.");
  };

  const openOrderAndResetMessage = (order: Order) => {
    openOrder(order);
    setModalMessage("");
  };

  const changeFilter = (filter: string) => {
    setActiveFilter(filter);
    setCurrentPage(1);
    setSelectedOrders([]);
  };

  const changeSearch = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const startIndex =
    filteredOrders.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endIndex = Math.min(currentPage * pageSize, filteredOrders.length);

  return (
    <main className="min-w-0 flex-1 bg-sub p-4 sm:p-6 lg:p-8">
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-6">
        {/* Page heading */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-headline text-headline-lg-mobile text-ter md:text-headline-lg">
              Orders to fulfill
            </h1>
            <p className="mt-1 font-body text-body-md text-on-sub-muted">
              Manage, pack and ship your customer orders
            </p>
          </div>

          <div className="flex items-center gap-2 self-start rounded-full border border-border bg-primary px-3.5 py-2 sm:self-auto">
            <span className="h-2 w-2 rounded-full bg-badge-popular" />
            <span className="text-label-sm text-ter">
              {statusCounts.Ordered} orders need attention
            </span>
          </div>
        </div>

        {/* Overview */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-xl border border-border bg-primary p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-label-sm text-muted">To process</span>
              <ClipboardList size={17} className="text-muted" />
            </div>
            <p className="mt-2 font-headline text-title-lg text-ter">
              {statusCounts.Ordered}
            </p>
            <p className="mt-1 text-label-sm text-on-sub-muted">
              Paid orders awaiting preparation
            </p>
          </div>

          <div className="rounded-xl border border-border bg-primary p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-label-sm text-muted">Packed</span>
              <PackageCheck size={17} className="text-muted" />
            </div>
            <p className="mt-2 font-headline text-title-lg text-ter">
              {statusCounts.Packed}
            </p>
            <p className="mt-1 text-label-sm text-on-sub-muted">
              Ready for carrier pickup
            </p>
          </div>

          <div className="rounded-xl border border-border bg-primary p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-label-sm text-muted">In transit</span>
              <Truck size={17} className="text-muted" />
            </div>
            <p className="mt-2 font-headline text-title-lg text-ter">
              {statusCounts.Shipped + statusCounts["Out for delivery"]}
            </p>
            <p className="mt-1 text-label-sm text-on-sub-muted">
              Shipped or out for delivery
            </p>
          </div>

          <div className="rounded-xl border border-border bg-primary p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-label-sm text-muted">Delivered</span>
              <Check size={17} className="text-muted" />
            </div>
            <p className="mt-2 font-headline text-title-lg text-ter">
              {statusCounts.Delivered}
            </p>
            <p className="mt-1 text-label-sm text-on-sub-muted">
              Successfully completed
            </p>
          </div>
        </div>

        {/* Status filters */}
        <div className="flex flex-wrap items-center gap-2">
          {FILTERS.map((filter) => {
            const isActive = activeFilter === filter.value;
            const count =
              statusCounts[filter.value as keyof typeof statusCounts];

            return (
              <button
                key={filter.value}
                type="button"
                onClick={() => changeFilter(filter.value)}
                className={`rounded-full border px-3.5 py-2 text-label-sm transition-colors duration-state-change ${
                  isActive
                    ? "border-ter bg-ter text-on-ter"
                    : "border-border bg-primary text-ter hover:bg-hover"
                }`}
              >
                {filter.label}
                <span className="ml-1.5 tabular-nums opacity-75">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Table container */}
        <section className="overflow-hidden rounded-xl border border-border bg-primary">
          <div className="flex flex-col gap-3 border-b border-border p-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-title-md text-ter">Your orders</h2>
              <p className="mt-0.5 text-label-sm text-muted">
                Select an order to review its items and update fulfillment
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative min-w-0 sm:w-64">
                <Search
                  size={16}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => changeSearch(event.target.value)}
                  placeholder="Search orders, customers..."
                  className="h-10 w-full rounded-lg border border-border bg-primary pl-9 pr-3 text-body-md text-ter outline-none transition-colors placeholder:text-muted focus:border-ter"
                />
              </div>

              <button
                type="button"
                onClick={() => setSortOrder((value) =>
                  value === "newest" ? "oldest" : "newest",
                )}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-border bg-primary px-3 text-label-sm text-ter transition-colors hover:bg-hover"
              >
                <ArrowUpDown size={15} />
                {sortOrder === "newest" ? "Newest first" : "Oldest first"}
              </button>

              <button
                type="button"
                onClick={() => setShowFilters((value) => !value)}
                className={`inline-flex h-10 items-center justify-center gap-2 rounded-lg border px-3 text-label-sm transition-colors ${
                  showFilters
                    ? "border-ter bg-sub text-ter"
                    : "border-border bg-primary text-ter hover:bg-hover"
                }`}
              >
                <SlidersHorizontal size={15} />
                Filters
                <ChevronDown
                  size={14}
                  className={`transition-transform ${showFilters ? "rotate-180" : ""}`}
                />
              </button>
            </div>
          </div>

          {showFilters && (
            <div className="flex flex-col gap-3 border-b border-border bg-sub p-4 sm:flex-row sm:items-end">
              <div className="flex flex-col gap-1.5">
                <label className="text-label-sm text-muted">Items per page</label>
                <select
                  value={pageSize}
                  onChange={(event) => {
                    setPageSize(Number(event.target.value));
                    setCurrentPage(1);
                  }}
                  className="h-9 rounded-lg border border-border bg-primary px-3 text-body-md text-ter outline-none focus:border-ter"
                >
                  <option value={5}>5 orders</option>
                  <option value={8}>8 orders</option>
                  <option value={12}>12 orders</option>
                </select>
              </div>

              <div className="flex flex-1 items-center justify-between gap-3">
                <p className="text-label-sm text-on-sub-muted">
                  Showing orders that match your current search and status.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setActiveFilter("All");
                    setSortOrder("newest");
                    setPageSize(8);
                    setCurrentPage(1);
                  }}
                  className="shrink-0 text-label-sm text-ter underline underline-offset-4"
                >
                  Reset filters
                </button>
              </div>
            </div>
          )}

          {selectedOrders.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-sub px-4 py-3">
              <p className="text-label-sm text-ter">
                <span className="font-semibold">{selectedOrders.length}</span>{" "}
                orders selected
              </p>
              <button
                type="button"
                onClick={() => setSelectedOrders([])}
                className="text-label-sm text-muted underline underline-offset-4 hover:text-ter"
              >
                Clear selection
              </button>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border text-label-sm text-muted">
                  <th className="w-12 py-3.5 pl-5 pr-2">
                    <input
                      type="checkbox"
                      aria-label="Select all visible orders"
                      checked={allPageSelected}
                      onChange={togglePageSelection}
                      className="h-4 w-4 rounded border-border accent-ter"
                    />
                  </th>
                  <th className="px-4 py-3.5 font-normal">Order</th>
                  <th className="px-4 py-3.5 font-normal">Customer</th>
                  <th className="px-4 py-3.5 font-normal">Items</th>
                  <th className="px-4 py-3.5 text-right font-normal">Total</th>
                  <th className="px-4 py-3.5 font-normal">Status</th>
                  <th className="px-4 py-3.5 font-normal">Date</th>
                  <th className="py-3.5 pl-4 pr-5 text-right font-normal">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="text-body-md">
                {paginatedOrders.map((order) => (
                  <tr
                    key={order.id}
                    onClick={() => openOrderAndResetMessage(order)}
                    className="cursor-pointer border-b border-border transition-colors last:border-0 hover:bg-sub"
                  >
                    <td
                      className="py-4 pl-5 pr-2"
                      onClick={(event) => event.stopPropagation()}
                    >
                      <input
                        type="checkbox"
                        aria-label={`Select order ${order.orderNumber}`}
                        checked={selectedOrders.includes(order.id)}
                        onChange={() => toggleOrderSelection(order.id)}
                        className="h-4 w-4 rounded border-border accent-ter"
                      />
                    </td>

                    <td className="whitespace-nowrap px-4 py-4">
                      <span className="font-label text-ter">
                        #{order.orderNumber}
                      </span>
                      <span className="mt-1 block text-label-sm text-muted">
                        {order.paymentStatus}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <span className="block whitespace-nowrap text-ter">
                        {order.customer}
                      </span>
                      <span className="mt-1 block max-w-[180px] truncate text-label-sm text-muted">
                        {order.email}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-on-sub-muted">
                      {getItemCount(order)}{" "}
                      {getItemCount(order) === 1 ? "item" : "items"}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-right font-label tabular-nums text-ter">
                      {formatCurrency(order.subtotal + order.shipping)}
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-label-sm font-label ${getStatusClasses(order.status)}`}
                      >
                        {order.status}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-label-sm tabular-nums text-on-sub-muted">
                      {formatDate(order.date)}
                    </td>

                    <td className="py-4 pl-4 pr-5 text-right">
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          openOrderAndResetMessage(order);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full border border-border bg-primary px-3.5 py-1.5 text-label-sm text-ter transition-colors hover:bg-hover"
                      >
                        Manage
                        <ChevronRight size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredOrders.length === 0 && (
            <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-sub">
                <SearchX size={21} className="text-muted" />
              </div>
              <h3 className="text-title-md text-ter">No orders found</h3>
              <p className="mt-1 max-w-sm text-body-md text-muted">
                Try changing your search or selecting another order status.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setActiveFilter("All");
                }}
                className="mt-4 text-label-sm text-ter underline underline-offset-4"
              >
                Clear search and filters
              </button>
            </div>
          )}

          {/* Pagination */}
          {filteredOrders.length > 0 && (
            <div className="flex flex-col gap-3 border-t border-border px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-label-sm text-muted">
                Showing{" "}
                <span className="font-label tabular-nums text-ter">
                  {startIndex}-{endIndex}
                </span>{" "}
                of{" "}
                <span className="font-label tabular-nums text-ter">
                  {filteredOrders.length}
                </span>{" "}
                orders
              </p>

              <div className="flex items-center justify-between gap-2 sm:justify-end">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-border bg-primary px-3 text-label-sm text-ter transition-colors hover:bg-hover disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={15} />
                  Previous
                </button>

                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                    (page) => (
                      <button
                        key={page}
                        type="button"
                        onClick={() => setCurrentPage(page)}
                        className={`h-9 min-w-9 rounded-lg px-2 text-label-sm transition-colors ${
                          currentPage === page
                            ? "bg-ter text-on-ter"
                            : "text-ter hover:bg-hover"
                        }`}
                      >
                        {page}
                      </button>
                    ),
                  )}
                </div>

                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() =>
                    setCurrentPage((page) => Math.min(totalPages, page + 1))
                  }
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-border bg-primary px-3 text-label-sm text-ter transition-colors hover:bg-hover disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Order management modal */}
      {activeOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-0 backdrop-blur-[2px] sm:p-5 lg:p-8"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeOrder();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-modal-title"
            className="flex h-full w-full max-w-[1120px] flex-col overflow-hidden bg-primary shadow-2xl sm:h-[min(92vh,900px)] sm:rounded-2xl sm:border sm:border-border"
          >
            {/* Modal header */}
            <header className="flex shrink-0 items-start justify-between gap-4 border-b border-border px-5 py-4 sm:px-7">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2
                    id="order-modal-title"
                    className="font-headline text-title-lg text-ter"
                  >
                    Order #{activeOrder.orderNumber}
                  </h2>
                  <span
                    className={`rounded-full px-2.5 py-1 text-label-sm font-label ${getStatusClasses(activeOrder.status)}`}
                  >
                    {activeOrder.status}
                  </span>
                </div>
                <p className="mt-1 text-label-sm text-muted">
                  Placed on {formatDate(activeOrder.date)} ·{" "}
                  {getItemCount(activeOrder)}{" "}
                  {getItemCount(activeOrder) === 1 ? "item" : "items"}
                </p>
              </div>

              <button
                type="button"
                onClick={closeOrder}
                aria-label="Close order details"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-hover hover:text-ter"
              >
                <X size={19} />
              </button>
            </header>

            {/* Modal body */}
            <div className="min-h-0 flex-1 overflow-y-auto">
              <div className="grid grid-cols-1 gap-6 p-5 lg:grid-cols-12 lg:gap-7 lg:p-7">
                {/* Left column */}
                <div className="flex flex-col gap-6 lg:col-span-7">
                  {/* Fulfillment progress */}
                  <section>
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <div>
                        <h3 className="text-title-md text-ter">
                          Fulfillment progress
                        </h3>
                        <p className="mt-0.5 text-label-sm text-muted">
                          Current order preparation stage
                        </p>
                      </div>
                      <span className="text-label-sm font-label text-ter">
                        Step {getStatusStep(activeOrder.status) + 1} of 5
                      </span>
                    </div>

                    <div className="flex items-start">
                      {ORDER_STATUSES.map((status, index) => {
                        const currentStep = getStatusStep(activeOrder.status);
                        const isCompleted = index < currentStep;
                        const isCurrent = index === currentStep;

                        return (
                          <div
                            key={status}
                            className="flex min-w-0 flex-1 flex-col items-center"
                          >
                            <div className="flex w-full items-center">
                              {index > 0 && (
                                <div
                                  className={`h-0.5 flex-1 ${
                                    index <= currentStep ? "bg-ter" : "bg-border"
                                  }`}
                                />
                              )}

                              <div
                                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-label-sm ${
                                  isCompleted || isCurrent
                                    ? "border-ter bg-ter text-on-ter"
                                    : "border-border bg-sub text-muted"
                                }`}
                              >
                                {isCompleted ? (
                                  <Check size={14} />
                                ) : (
                                  index + 1
                                )}
                              </div>

                              {index < ORDER_STATUSES.length - 1 && (
                                <div
                                  className={`h-0.5 flex-1 ${
                                    index < currentStep
                                      ? "bg-ter"
                                      : "bg-border"
                                  }`}
                                />
                              )}
                            </div>

                            <span
                              className={`mt-2 max-w-[75px] text-center text-[10px] leading-tight sm:max-w-none sm:text-label-sm ${
                                isCurrent
                                  ? "font-label text-ter"
                                  : "text-muted"
                              }`}
                            >
                              {status}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </section>

                  <div className="h-px bg-border" />

                  {/* Items */}
                  <section>
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <div>
                        <h3 className="text-title-md text-ter">
                          Items in this order
                        </h3>
                        <p className="mt-0.5 text-label-sm text-muted">
                          Products assigned to your store
                        </p>
                      </div>
                      <span className="text-label-sm text-muted">
                        {getItemCount(activeOrder)} total
                      </span>
                    </div>

                    <div className="overflow-hidden rounded-xl border border-border">
                      {activeOrder.items.map((item, index) => (
                        <div
                          key={item.id}
                          className={`flex items-center gap-3 p-3.5 sm:gap-4 ${
                            index > 0 ? "border-t border-border" : ""
                          }`}
                        >
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-14 w-14 shrink-0 rounded-lg border border-border object-cover"
                          />

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-body-md font-label text-ter">
                              {item.name}
                            </p>
                            <p className="mt-0.5 text-label-sm text-muted">
                              SKU: {item.sku}
                            </p>
                            <p className="mt-0.5 truncate text-label-sm text-on-sub-muted">
                              {item.variant}
                            </p>
                          </div>

                          <div className="shrink-0 text-right">
                            <p className="text-body-md text-ter">
                              × {item.quantity}
                            </p>
                            <p className="mt-1 text-label-sm tabular-nums text-muted">
                              {formatCurrency(item.price)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="ml-auto mt-3 flex w-full max-w-[260px] flex-col gap-2">
                      <div className="flex justify-between text-label-sm">
                        <span className="text-muted">Items subtotal</span>
                        <span className="tabular-nums text-ter">
                          {formatCurrency(activeOrder.subtotal)}
                        </span>
                      </div>
                      <div className="flex justify-between text-label-sm">
                        <span className="text-muted">Shipping</span>
                        <span className="tabular-nums text-ter">
                          {formatCurrency(activeOrder.shipping)}
                        </span>
                      </div>
                      <div className="mt-1 flex justify-between border-t border-border pt-2.5">
                        <span className="text-label-sm font-label text-ter">
                          Order total
                        </span>
                        <span className="font-label text-body-md tabular-nums text-ter">
                          {formatCurrency(
                            activeOrder.subtotal + activeOrder.shipping,
                          )}
                        </span>
                      </div>
                    </div>
                  </section>

                  <div className="h-px bg-border" />

                  {/* Customer and shipping */}
                  <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-border p-4">
                      <div className="mb-3 flex items-center gap-2">
                        <UserRound size={16} className="text-muted" />
                        <h3 className="text-label-sm font-label text-ter">
                          Customer
                        </h3>
                      </div>
                      <p className="text-body-md font-label text-ter">
                        {activeOrder.customer}
                      </p>
                      <p className="mt-1 break-all text-label-sm text-muted">
                        {activeOrder.email}
                      </p>
                    </div>

                    <div className="rounded-xl border border-border p-4">
                      <div className="mb-3 flex items-center gap-2">
                        <MapPin size={16} className="text-muted" />
                        <h3 className="text-label-sm font-label text-ter">
                          Shipping address
                        </h3>
                      </div>
                      <p className="text-body-md font-label text-ter">
                        {activeOrder.customer}
                      </p>
                      <p className="mt-1 text-label-sm leading-relaxed text-muted">
                        {activeOrder.address.street}
                        <br />
                        {activeOrder.address.city},{" "}
                        {activeOrder.address.state}{" "}
                        {activeOrder.address.postalCode}
                        <br />
                        {activeOrder.address.country}
                      </p>
                    </div>
                  </section>
                </div>

                {/* Right column */}
                <aside className="flex flex-col gap-5 lg:col-span-5">
                  {/* Fulfillment editor */}
                  <section className="rounded-xl border border-border bg-sub p-4 sm:p-5">
                    <div className="mb-4 flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <Package size={17} className="text-ter" />
                          <h3 className="text-title-md text-ter">
                            Manage fulfillment
                          </h3>
                        </div>
                        <p className="mt-1 text-label-sm text-on-sub-muted">
                          Update the order status manually
                        </p>
                      </div>
                      <span className="rounded-full bg-primary px-2.5 py-1 text-label-sm text-muted">
                        Seller
                      </span>
                    </div>

                    <div className="flex flex-col gap-4">
                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="order-status"
                          className="text-label-sm font-label text-ter"
                        >
                          Fulfillment status
                        </label>
                        <div className="relative">
                          <select
                            id="order-status"
                            value={editingStatus}
                            onChange={(event) => {
                              setEditingStatus(
                                event.target.value as OrderStatus,
                              );
                              setModalMessage("");
                            }}
                            className="h-11 w-full appearance-none rounded-lg border border-border bg-primary px-3.5 pr-10 text-body-md text-ter outline-none focus:border-ter"
                          >
                            {ORDER_STATUSES.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                          <ChevronDown
                            size={16}
                            className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-muted"
                          />
                        </div>
                        <p className="text-label-sm text-muted">
                          Choose the current stage of this order.
                        </p>
                      </div>

                      <div className="h-px bg-border" />

                      <div className="flex items-center gap-2">
                        <Truck size={16} className="text-ter" />
                        <h4 className="text-label-sm font-label text-ter">
                          Shipping information
                        </h4>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="order-carrier"
                          className="text-label-sm text-muted"
                        >
                          Carrier
                        </label>
                        <div className="relative">
                          <select
                            id="order-carrier"
                            value={editingCarrier}
                            onChange={(event) => {
                              setEditingCarrier(
                                event.target.value as Carrier | "",
                              );
                              setModalMessage("");
                            }}
                            className="h-11 w-full appearance-none rounded-lg border border-border bg-primary px-3.5 pr-10 text-body-md text-ter outline-none focus:border-ter"
                          >
                            <option value="">Select a carrier</option>
                            {CARRIERS.map((carrier) => (
                              <option key={carrier} value={carrier}>
                                {carrier}
                              </option>
                            ))}
                          </select>
                          <ChevronDown
                            size={16}
                            className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-muted"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="order-tracking"
                          className="text-label-sm text-muted"
                        >
                          Tracking number
                        </label>
                        <input
                          id="order-tracking"
                          type="text"
                          value={editingTracking}
                          onChange={(event) => {
                            setEditingTracking(event.target.value);
                            setModalMessage("");
                          }}
                          placeholder="Enter tracking number"
                          className="h-11 w-full rounded-lg border border-border bg-primary px-3.5 text-body-md text-ter outline-none placeholder:text-muted focus:border-ter"
                        />
                      </div>

                      {getStatusStep(editingStatus) >=
                        getStatusStep("Shipped") && (
                        <div className="flex items-start gap-2 rounded-lg border border-border bg-primary p-3">
                          <Clock3
                            size={15}
                            className="mt-0.5 shrink-0 text-muted"
                          />
                          <p className="text-label-sm leading-relaxed text-muted">
                            A carrier and tracking number are required for
                            shipped, out for delivery and delivered orders.
                          </p>
                        </div>
                      )}

                      {modalMessage && (
                        <div
                          className={`rounded-lg border p-3 text-label-sm ${
                            modalMessage.includes("successfully")
                              ? "border-border bg-primary text-ter"
                              : "border-border bg-sub text-ter"
                          }`}
                        >
                          {modalMessage}
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={saveOrderChanges}
                        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-ter px-5 text-label-lg font-label text-on-ter transition-opacity hover:opacity-90"
                      >
                        <Check size={16} />
                        Save changes
                      </button>
                    </div>
                  </section>

                  {/* Payment information */}
                  <section className="rounded-xl border border-border p-4">
                    <div className="mb-3 flex items-center gap-2">
                      <CreditCard size={16} className="text-muted" />
                      <h3 className="text-label-sm font-label text-ter">
                        Payment information
                      </h3>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-body-md text-ter">Payment status</p>
                        <p className="mt-0.5 text-label-sm text-muted">
                          Payment was completed by the customer
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-sub px-2.5 py-1 text-label-sm font-label text-ter">
                        <Check size={12} />
                        Paid
                      </span>
                    </div>
                  </section>

                  {/* Carrier details */}
                  {activeOrder.carrier && (
                    <section className="rounded-xl border border-border p-4">
                      <div className="mb-3 flex items-center gap-2">
                        <Truck size={16} className="text-muted" />
                        <h3 className="text-label-sm font-label text-ter">
                          Saved shipping details
                        </h3>
                      </div>

                      <div className="flex justify-between gap-3">
                        <span className="text-label-sm text-muted">
                          Carrier
                        </span>
                        <span className="text-label-sm font-label text-ter">
                          {activeOrder.carrier}
                        </span>
                      </div>

                      <div className="mt-2 flex justify-between gap-3">
                        <span className="text-label-sm text-muted">
                          Tracking
                        </span>
                        <span className="break-all text-right text-label-sm font-label text-ter">
                          {activeOrder.trackingNumber || "Not assigned"}
                        </span>
                      </div>
                    </section>
                  )}

                  {/* Internal note */}
                  <div className="rounded-xl border border-border p-4">
                    <div className="flex items-center gap-2">
                      <CalendarDays size={16} className="text-muted" />
                      <h3 className="text-label-sm font-label text-ter">
                        Order received
                      </h3>
                    </div>
                    <p className="mt-2 text-label-sm leading-relaxed text-muted">
                      This order is part of a customer purchase. Only the
                      products assigned to your store are shown here. Other
                      sellers manage their own fulfillment separately.
                    </p>
                  </div>
                </aside>
              </div>
            </div>

            {/* Modal footer */}
            <footer className="flex shrink-0 flex-col-reverse gap-2 border-t border-border bg-primary px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-border bg-primary px-4 text-label-sm text-ter transition-colors hover:bg-hover"
              >
                <Printer size={15} />
                Print order
              </button>

              <div className="flex flex-col-reverse gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={closeOrder}
                  className="h-10 rounded-full border border-border bg-primary px-5 text-label-sm text-ter transition-colors hover:bg-hover"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={saveOrderChanges}
                  className="h-10 rounded-full bg-ter px-5 text-label-sm font-label text-on-ter transition-opacity hover:opacity-90"
                >
                  Save fulfillment
                </button>
              </div>
            </footer>
          </section>
        </div>
      )}
    </main>
  );
}