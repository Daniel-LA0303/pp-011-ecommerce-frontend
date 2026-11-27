
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BrainCircuit,
  CalendarDays,
  Check,
  ChevronDown,
  Clock3,
  Package,
  RefreshCw,
  ShoppingBag,
  Star,
  TrendingUp,
  Users,
  Wallet,
  Zap,
} from "lucide-react";

type DatePreset = "7d" | "30d" | "90d" | "12m" | "custom";

type DateRange = {
  preset: DatePreset;
  start: string;
  end: string;
};

type SalesPoint = {
  date: string;
  label: string;
  sales: number;
  orders: number;
};

type ForecastPeriod = "7d" | "30d" | "90d" | "12m";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const compactCurrency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
});

const numberFormat = new Intl.NumberFormat("en-US");

const dateToInput = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getDateRange = (preset: DatePreset): DateRange => {
  const end = new Date();
  const start = new Date(end);

  switch (preset) {
    case "7d":
      start.setDate(start.getDate() - 6);
      break;
    case "30d":
      start.setDate(start.getDate() - 29);
      break;
    case "90d":
      start.setDate(start.getDate() - 89);
      break;
    case "12m":
      start.setFullYear(start.getFullYear() - 1);
      break;
    default:
      start.setDate(start.getDate() - 29);
  }

  return {
    preset,
    start: dateToInput(start),
    end: dateToInput(end),
  };
};

const formatDate = (date: string) =>
  new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

const generateSalesData = (): SalesPoint[] => {
  const today = new Date();
  const data: SalesPoint[] = [];

  for (let index = 364; index >= 0; index--) {
    const date = new Date(today);
    date.setDate(today.getDate() - index);

    const trend = (365 - index) * 1.25;
    const seasonal = Math.sin(index * 0.16) * 95;
    const weekly = Math.sin(index * 0.9) * 45;
    const variation = ((index * 17) % 53) - 26;

    const sales = Math.max(
      65,
      Math.round(290 + trend + seasonal + weekly + variation),
    );

    data.push({
      date: dateToInput(date),
      label: date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
      sales,
      orders: Math.max(1, Math.round(sales / 72)),
    });
  }

  return data;
};

const salesData = generateSalesData();

const lowStockProducts = [
  {
    id: "PR-1001",
    name: "Field Chrono 38",
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrC2YSZlYFkTS04QcuCThcb_w1xRRJWFu1qvJGZR568RkBhNsST_CrYCDdWdiFfBGw32OUHiYhhUOA8fUpN6C1CjqtGeO8CQ-2V4o-Rz_q7f1LQFCuXTXcC5HjHJzmEkd4dz3yHzPSn28u1UHqwJu9knkNJRLxmfNgKp_MYQlmYxTgRd7D4P1_XpTuRSwQylafQ7AMaC5JH4ALYTj8glWiXQ8HjY-bRgUIlh4hGkHrEQLUCIdss",
    quantity: 2,
    percentage: 15,
  },
  {
    id: "PR-1002",
    name: "Canvas Weekender Tote",
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrBr7JcZvnN4pE8w0mRJc4mvHEpAd1p41k-vGXkwQf_T96bZLvt1eZt8Q5rOccM4XVBzv17Qkc5eNffizK8A0gFgnNMVtV5icUqm2B5p2BWufbbUzblDK9sdNXzpytX0k6SYMr-gUuiAPkSNOv2mREZWrVjCQ7KBgsVYePB38zlq1phYnfVr93769mgjaHIsZ8Qek5aXd7redWhsR3A_zvDuolSNGUlIXiKPtXn5Cee6g2qp",
    quantity: 4,
    percentage: 25,
  },
  {
    id: "PR-1003",
    name: "Opal Table Lamp",
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrB_4svmnlD5yEvxJo4JZcFh6fB-_6VnTz-Ftvwye18beIg-wc9ADBWGBINQRz-y1ukelxeViRiYlc0Agf9kjsib3BVqo9ONVGhaeptdEi4uLwfFIzSOG8r5j20UB2_mMet8b_hYwC1qHVCvAWBaN9EHjo697G1Oaa9NgXISdv-u3mXSlzD63NShBpQjyeZNjn7RFsBFGrjMcKQJySElF63dQhzHmNT3L_0YS5NEM35u85P7tQ",
    quantity: 5,
    percentage: 30,
  },
  {
    id: "PR-1004",
    name: "Smoked Glass Carafe",
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrAfXaRuBn7QwaXIvI0vPgewWN2NgI-dE4ZzFXMWEUa1rc4AX-FEr-5eGFKelfHB0oMKt5tnoieTvj943z-G-8FbGzvjzBV5n_qMbQLsDGSkUpQM7VtJLLmgRsy2MZW4COudkzHzSgMt5dB4C-3Zdg1KxTuZyvHxhnn7Oc2ZuEopslgUJgqEDYmYvj8kKdTktXsIg_Bb0YrpobIkSoA2jWNN2ydpqIJemtyF431h8ZmQ7MeR6rw",
    quantity: 6,
    percentage: 35,
  },
];

const topProducts = [
  {
    id: "PR-2001",
    name: "Monolith Desk Speaker",
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrC2KWh6Zx0sIHssThRtiti6lxUWvq8yjSvUpcOji85zvCGu3LRukH7tn7G631OMZOyJtIRfDoTgtlubpCCUHiHFjZAhZYZ9r8-iQtsKsOQ1nm4qIb8yNW3-gqsdHgOxr3intXZnWfNbTEIMGiXTuK-H-oFLNljlGhTYuRd79BgT53IpiSP-Pn3mpnGq9JxUCb1JxFQLxI-PMYmq9ycsenEEZAVCmJjr2ptkPY3wYMfNQpBhJQ",
    units: 19,
    revenue: 5491,
  },
  {
    id: "PR-2002",
    name: "Field Chrono 38",
    image: lowStockProducts[0].image,
    units: 14,
    revenue: 3920,
  },
  {
    id: "PR-2003",
    name: "Opal Table Lamp",
    image: lowStockProducts[2].image,
    units: 11,
    revenue: 2145,
  },
];

const recentOrders = [
  {
    id: "ST-9042",
    customer: "Claire Vance",
    total: 637,
    status: "Processing",
    initials: "C",
  },
  {
    id: "ST-9041",
    customer: "Marcus Lin",
    total: 280,
    status: "Pending",
    initials: "M",
  },
  {
    id: "ST-9039",
    customer: "Elena Rostova",
    total: 435,
    status: "Delivered",
    initials: "E",
  },
  {
    id: "ST-9037",
    customer: "Noah Williams",
    total: 189,
    status: "Shipped",
    initials: "N",
  },
];

const recentReviews = [
  {
    id: "RV-301",
    customer: "Olivia Bennett",
    product: "Field Chrono 38",
    rating: 2,
    comment: "The product looks good, but delivery took longer than expected.",
  },
  {
    id: "RV-302",
    customer: "James Cooper",
    product: "Canvas Weekender Tote",
    rating: 3,
    comment: "Good quality, although the packaging could be improved.",
  },
];

const forecastValues: Record<
  ForecastPeriod,
  { total: number; multiplier: number; label: string; days: number }
> = {
  "7d": {
    total: 3180,
    multiplier: 0.25,
    label: "Next 7 days",
    days: 7,
  },
  "30d": {
    total: 12480,
    multiplier: 1,
    label: "Next 30 days",
    days: 30,
  },
  "90d": {
    total: 36520,
    multiplier: 2.93,
    label: "Next 90 days",
    days: 90,
  },
  "12m": {
    total: 148300,
    multiplier: 11.88,
    label: "Next 12 months",
    days: 365,
  },
};

function DateRangeFilter({
  value,
  onChange,
}: {
  value: DateRange;
  onChange: (range: DateRange) => void;
}) {
  const [showCustom, setShowCustom] = useState(value.preset === "custom");

  const presets: { label: string; value: DatePreset }[] = [
    { label: "7d", value: "7d" },
    { label: "30d", value: "30d" },
    { label: "90d", value: "90d" },
    { label: "12m", value: "12m" },
  ];

  const selectPreset = (preset: DatePreset) => {
    onChange(getDateRange(preset));
    setShowCustom(false);
  };

  const updateCustomRange = (field: "start" | "end", date: string) => {
    const nextRange = { ...value, preset: "custom" as const, [field]: date };

    if (
      nextRange.start &&
      nextRange.end &&
      nextRange.start <= nextRange.end
    ) {
      onChange(nextRange);
    } else {
      onChange(nextRange);
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      <div className="inline-flex items-center gap-0.5 rounded-full border border-border bg-primary p-1">
        {presets.map((preset) => (
          <button
            key={preset.value}
            type="button"
            onClick={() => selectPreset(preset.value)}
            className={`rounded-full px-3 py-1.5 text-label-sm font-label transition-colors duration-state-change ${
              value.preset === preset.value
                ? "bg-ter text-on-ter"
                : "text-muted hover:bg-hover hover:text-ter"
            }`}
          >
            {preset.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setShowCustom((current) => !current)}
          className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-label-sm font-label transition-colors duration-state-change ${
            value.preset === "custom"
              ? "bg-ter text-on-ter"
              : "text-muted hover:bg-hover hover:text-ter"
          }`}
        >
          <CalendarDays size={13} />
          Custom
          <ChevronDown size={12} />
        </button>
      </div>

      {showCustom && (
        <div className="flex w-full flex-wrap items-center justify-end gap-2 rounded-lg border border-border bg-sub p-3 sm:w-auto">
          <label className="flex flex-col gap-1">
            <span className="text-label-sm text-muted">From</span>
            <input
              type="date"
              value={value.start}
              max={value.end || dateToInput(new Date())}
              onChange={(event) =>
                updateCustomRange("start", event.target.value)
              }
              className="min-w-0 rounded-md border border-border bg-primary px-2 py-1.5 text-label-sm text-ter outline-none focus:border-ter"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-label-sm text-muted">To</span>
            <input
              type="date"
              value={value.end}
              min={value.start}
              max={dateToInput(new Date())}
              onChange={(event) =>
                updateCustomRange("end", event.target.value)
              }
              className="min-w-0 rounded-md border border-border bg-primary px-2 py-1.5 text-label-sm text-ter outline-none focus:border-ter"
            />
          </label>
          <button
            type="button"
            onClick={() => setShowCustom(false)}
            className="mt-auto inline-flex h-9 items-center justify-center rounded-md bg-ter px-3 text-label-sm font-label text-on-ter"
          >
            <Check size={14} />
          </button>
        </div>
      )}
    </div>
  );
}

function SectionTitle({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 className="font-title text-title-lg text-ter">{title}</h2>
        {description && (
          <p className="mt-1 text-label-sm text-muted">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}

function MetricCard({
  label,
  value,
  change,
  comparison,
  icon: Icon,
  positive = true,
}: {
  label: string;
  value: string;
  change: string;
  comparison: string;
  icon: React.ElementType;
  positive?: boolean;
}) {
  return (
    <article className="flex min-h-[154px] flex-col justify-between gap-4 rounded-lg border border-border bg-primary p-5">
      <div className="flex items-center justify-between gap-3">
        <span className="text-label-sm font-label text-muted">{label}</span>
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sub text-ter">
          <Icon size={16} />
        </span>
      </div>

      <div>
        <p className="font-headline text-headline-md tabular-nums text-ter">
          {value}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-label-sm font-label tabular-nums ${
              positive
                ? "bg-badge-popular text-on-badge-popular"
                : "bg-sub text-on-sub-muted"
            }`}
          >
            {positive ? (
              <ArrowUpRight size={12} />
            ) : (
              <ArrowDownRight size={12} />
            )}
            {change}
          </span>
          <span className="text-label-sm text-muted">{comparison}</span>
        </div>
      </div>
    </article>
  );
}

export default function SellerDashboardPage() {
  const [salesRange, setSalesRange] = useState<DateRange>(
    getDateRange("30d"),
  );
  const [forecastPeriod, setForecastPeriod] =
    useState<ForecastPeriod>("30d");
  const [isRetraining, setIsRetraining] = useState(false);
  const [modelTrained, setModelTrained] = useState("2 days ago");
  const [usageRange, setUsageRange] = useState<"30d" | "90d" | "12m">(
    "30d",
  );

  const filteredSales = useMemo(() => {
    return salesData.filter(
      (item) =>
        item.date >= salesRange.start && item.date <= salesRange.end,
    );
  }, [salesRange]);

  const salesSummary = useMemo(() => {
    const revenue = filteredSales.reduce(
      (total, item) => total + item.sales,
      0,
    );
    const orders = filteredSales.reduce(
      (total, item) => total + item.orders,
      0,
    );

    return { revenue, orders };
  }, [filteredSales]);

  const salesChartData = useMemo(() => {
    if (filteredSales.length <= 31) return filteredSales;

    const interval = Math.ceil(filteredSales.length / 30);

    return filteredSales.filter(
      (_, index) => index % interval === 0 || index === filteredSales.length - 1,
    );
  }, [filteredSales]);

  const forecast = forecastValues[forecastPeriod];

  const forecastChartData = useMemo(() => {
    const actual = [420, 510, 475, 630, 710, 680, 790];
    const predicted = [790, 825, 810, 890, 945, 980, 1050];

    return [
      ...actual.map((value, index) => ({
        point: `-${7 - index}d`,
        actual: value,
        predicted: null as number | null,
        lower: null as number | null,
        upper: null as number | null,
      })),
      ...predicted.map((value, index) => ({
        point: index === 0 ? "Today" : `+${index * Math.ceil(forecast.days / 6)}d`,
        actual: null as number | null,
        predicted: Math.round(value * forecast.multiplier),
        lower: Math.round(value * forecast.multiplier * 0.86),
        upper: Math.round(value * forecast.multiplier * 1.14),
      })),
    ];
  }, [forecast]);

  const usageMetrics = {
    "30d": { calls: 1284, credits: 6420, cost: 12.84, growth: "+18.4%" },
    "90d": { calls: 3482, credits: 17410, cost: 34.82, growth: "+24.1%" },
    "12m": { calls: 12840, credits: 64200, cost: 128.4, growth: "+31.8%" },
  }[usageRange];

  const handleRetrain = () => {
    setIsRetraining(true);

    window.setTimeout(() => {
      setIsRetraining(false);
      setModelTrained("Just now");
    }, 1400);
  };

  return (
    <main className="min-w-0 flex-1 bg-sub p-4 sm:p-6 xl:p-8">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6">
        {/* Dashboard header */}
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-headline text-headline-lg-mobile text-ter md:text-headline-lg">
              Dashboard
            </h1>
            <p className="mt-1 text-body-md text-on-sub-muted">
              Overview of your store
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-border bg-primary px-3 py-2">
            <span className="h-2 w-2 rounded-full bg-badge-popular" />
            <span className="text-label-sm text-muted">
              Store performance
            </span>
          </div>
        </header>

        {/* Main metrics */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
          <MetricCard
            label="Revenue"
            value="$11,840"
            change="+14.2%"
            comparison="vs prior 30d"
            icon={Wallet}
          />
          <MetricCard
            label="Orders"
            value="64"
            change="+8.5%"
            comparison="vs prior 30d"
            icon={ShoppingBag}
          />
          <MetricCard
            label="Active products"
            value="18"
            change="-1"
            comparison="vs prior 30d"
            icon={Package}
            positive={false}
          />
          <MetricCard
            label="Customers"
            value="52"
            change="+11.0%"
            comparison="vs prior 30d"
            icon={Users}
          />
          <MetricCard
            label="Average rating"
            value="4.8"
            change="+0.2"
            comparison="vs prior 30d"
            icon={Star}
          />
        </section>

        {/* Sales */}
        <section className="flex flex-col gap-5 rounded-lg border border-border bg-primary p-4 sm:p-6">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
            <div>
              <SectionTitle
                title="Sales"
                description="Revenue generated by your store"
              />
              <div className="mt-3 flex flex-wrap items-center gap-4">
                <div>
                  <p className="text-label-sm text-muted">Total revenue</p>
                  <p className="mt-0.5 font-headline text-headline-md tabular-nums text-ter">
                    {currency.format(salesSummary.revenue)}
                  </p>
                </div>
                <div className="h-9 w-px bg-border" />
                <div>
                  <p className="text-label-sm text-muted">Orders</p>
                  <p className="mt-0.5 font-title text-title-lg tabular-nums text-ter">
                    {numberFormat.format(salesSummary.orders)}
                  </p>
                </div>
              </div>
            </div>

            <DateRangeFilter
              value={salesRange}
              onChange={setSalesRange}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-label-sm text-muted">
              {formatDate(salesRange.start)} – {formatDate(salesRange.end)}
            </p>
            <span className="inline-flex items-center gap-1.5 text-label-sm text-muted">
              <TrendingUp size={14} />
              Revenue over time
            </span>
          </div>

          <div className="h-[260px] w-full min-w-0 sm:h-[320px]">
            {salesChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={salesChartData}
                  margin={{ top: 12, right: 12, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="currentColor" stopOpacity={0.16} />
                      <stop offset="95%" stopColor="currentColor" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    stroke="currentColor"
                    opacity={0.12}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    interval="preserveStartEnd"
                    minTickGap={24}
                    tick={{ fill: "currentColor", fontSize: 11 }}
                    tickMargin={12}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    width={48}
                    tickFormatter={(value) => compactCurrency.format(value)}
                    tick={{ fill: "currentColor", fontSize: 11 }}
                  />
                  <Tooltip
                    cursor={{ stroke: "currentColor", opacity: 0.2 }}
                    formatter={(value) => [
                      currency.format(Number(value)),
                      "Revenue",
                    ]}
                    labelFormatter={(_, payload) =>
                      payload?.[0]?.payload?.date
                        ? formatDate(payload[0].payload.date)
                        : ""
                    }
                    contentStyle={{
                      background: "var(--primary)",
                      border: "1px solid var(--border)",
                      borderRadius: "10px",
                      color: "var(--ter)",
                      fontSize: "12px",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="sales"
                    stroke="currentColor"
                    strokeWidth={2.5}
                    fill="url(#salesGradient)"
                    activeDot={{ r: 5, strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center rounded-lg bg-sub">
                <p className="text-body-md text-muted">
                  No sales found for this date range.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Sales forecast */}
        <section className="flex flex-col gap-6 rounded-lg border border-border bg-primary p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="font-title text-title-lg text-ter">
                Sales forecast
              </h2>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sub px-2.5 py-1 text-label-sm text-on-sub-muted">
                <BrainCircuit size={13} />
                Regression model
              </span>
            </div>

            <div className="inline-flex items-center gap-0.5 rounded-full bg-sub p-1">
              {(["7d", "30d", "90d", "12m"] as ForecastPeriod[]).map(
                (period) => (
                  <button
                    key={period}
                    type="button"
                    onClick={() => setForecastPeriod(period)}
                    className={`rounded-full px-3 py-1.5 text-label-sm font-label transition-colors duration-state-change ${
                      forecastPeriod === period
                        ? "bg-primary text-ter shadow-sm"
                        : "text-on-sub-muted hover:text-ter"
                    }`}
                  >
                    {period}
                  </button>
                ),
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
            <div className="flex min-w-0 flex-col gap-4 xl:col-span-8">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-label-sm text-muted">
                <span className="inline-flex items-center gap-2">
                  <span className="h-0.5 w-4 bg-ter" />
                  Actual sales
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="h-0.5 w-4 border-t-2 border-dashed border-muted" />
                  Predicted sales
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="h-3 w-3 rounded-sm border border-border bg-sub" />
                  Confidence interval
                </span>
              </div>

              <div className="h-[260px] w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={forecastChartData}
                    margin={{ top: 12, right: 12, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid
                      stroke="currentColor"
                      opacity={0.12}
                      vertical={false}
                    />
                    <XAxis
                      dataKey="point"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "currentColor", fontSize: 11 }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      width={48}
                      tickFormatter={(value) => compactCurrency.format(value)}
                      tick={{ fill: "currentColor", fontSize: 11 }}
                    />
                    <Tooltip
                      formatter={(value, name) => [
                        currency.format(Number(value)),
                        name === "actual"
                          ? "Actual sales"
                          : name === "predicted"
                            ? "Predicted sales"
                            : name === "lower"
                              ? "Lower estimate"
                              : "Upper estimate",
                      ]}
                      contentStyle={{
                        background: "var(--primary)",
                        border: "1px solid var(--border)",
                        borderRadius: "10px",
                        color: "var(--ter)",
                        fontSize: "12px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="upper"
                      stroke="none"
                      fill="currentColor"
                      fillOpacity={0.08}
                      connectNulls
                    />
                    <Area
                      type="monotone"
                      dataKey="lower"
                      stroke="none"
                      fill="var(--primary)"
                      fillOpacity={1}
                      connectNulls
                    />
                    <Line
                      type="monotone"
                      dataKey="actual"
                      stroke="currentColor"
                      strokeWidth={2.5}
                      dot={false}
                      connectNulls
                    />
                    <Line
                      type="monotone"
                      dataKey="predicted"
                      stroke="currentColor"
                      strokeOpacity={0.55}
                      strokeWidth={2.5}
                      strokeDasharray="6 5"
                      dot={false}
                      connectNulls
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="rounded-lg bg-sub p-3">
                <p className="text-label-sm leading-relaxed text-on-sub-muted">
                  <span className="font-label text-ter">Model insight:</span>{" "}
                  Based on the current sales pattern, demand for Watches is
                  expected to rise by approximately 12%.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-5 rounded-lg bg-sub p-5 xl:col-span-4">
              <div>
                <p className="text-label-sm text-on-sub-muted">
                  {forecast.label}
                </p>
                <p className="mt-1 font-headline text-headline-lg tabular-nums text-ter">
                  {currency.format(forecast.total)}
                </p>
                <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-badge-popular px-2 py-0.5 text-label-sm text-on-badge-popular">
                  <ArrowUpRight size={12} />
                  +12.4% estimated
                </span>
              </div>

              <div className="flex flex-col gap-3 border-t border-border pt-4">
                <p className="text-label-sm font-label text-ter">
                  Model performance
                </p>
                {[
                  { label: "R² · Variance explained", value: "0.91" },
                  { label: "MAE · Mean absolute error", value: "$42.10" },
                  { label: "MAPE · Error percentage", value: "6.4%" },
                ].map((metric) => (
                  <div
                    key={metric.label}
                    className="flex items-center justify-between gap-2"
                  >
                    <span className="text-label-sm text-on-sub-muted">
                      {metric.label}
                    </span>
                    <span className="font-title text-body-md tabular-nums text-ter">
                      {metric.value}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                <span className="inline-flex items-center gap-1.5 text-label-sm text-on-sub-muted">
                  <Clock3 size={13} />
                  Trained {modelTrained}
                </span>
                <button
                  type="button"
                  onClick={handleRetrain}
                  disabled={isRetraining}
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-primary px-3.5 py-2 text-label-sm font-label text-ter transition-colors duration-state-change hover:bg-hover disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <RefreshCw
                    size={13}
                    className={isRetraining ? "animate-spin" : ""}
                  />
                  {isRetraining ? "Training..." : "Retrain"}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* AI model usage */}
        <section className="flex flex-col gap-5 rounded-lg border border-border bg-primary p-4 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-title text-title-lg text-ter">
                  Model usage
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-sub px-2.5 py-1 text-label-sm text-on-sub-muted">
                  <Zap size={12} />
                  AI insights
                </span>
              </div>
              <p className="mt-1 text-label-sm text-muted">
                Usage and estimated operating costs
              </p>
            </div>

            <select
              value={usageRange}
              onChange={(event) =>
                setUsageRange(event.target.value as typeof usageRange)
              }
              className="rounded-full border border-border bg-primary px-3 py-2 text-label-sm text-ter outline-none focus:border-ter"
            >
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="12m">Last 12 months</option>
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: "Model executions",
                value: numberFormat.format(usageMetrics.calls),
                description: `${usageMetrics.growth} from previous period`,
                icon: Activity,
              },
              {
                label: "Credits consumed",
                value: numberFormat.format(usageMetrics.credits),
                description: "5 credits per execution",
                icon: Zap,
              },
              {
                label: "Estimated model cost",
                value: currency.format(usageMetrics.cost),
                description: "Simulated infrastructure cost",
                icon: Wallet,
              },
              {
                label: "Successful predictions",
                value: "96.8%",
                description: "Prediction completion rate",
                icon: Check,
              },
            ].map((metric) => (
              <div
                key={metric.label}
                className="flex flex-col gap-3 rounded-lg bg-sub p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-label-sm text-on-sub-muted">
                    {metric.label}
                  </span>
                  <metric.icon size={16} className="text-muted" />
                </div>
                <p className="font-headline text-headline-md tabular-nums text-ter">
                  {metric.value}
                </p>
                <p className="text-label-sm text-muted">
                  {metric.description}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-3 rounded-lg border border-border p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-body-md font-label text-ter">
                Future monetization scenario
              </p>
              <p className="mt-1 max-w-2xl text-label-sm leading-relaxed text-muted">
                This section simulates a future usage-based plan. Sellers could
                receive a monthly allowance and pay for additional model
                executions or advanced predictions.
              </p>
            </div>
            <div className="shrink-0 rounded-lg bg-sub px-4 py-3">
              <p className="text-label-sm text-muted">Example monthly plan</p>
              <p className="mt-0.5 font-title text-title-lg text-ter">
                $9.99 <span className="text-label-sm text-muted">/ month</span>
              </p>
              <p className="text-label-sm text-on-sub-muted">
                2,000 executions included
              </p>
            </div>
          </div>
        </section>

        {/* Stock overview and low stock */}
        <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <article className="flex flex-col justify-between gap-6 rounded-lg border border-border bg-primary p-4 sm:p-6">
            <SectionTitle
              title="Stock overview"
              description="Current inventory distribution"
            />

            <div>
              <div className="flex h-3 w-full overflow-hidden rounded-full bg-sub">
                <div className="h-full bg-ter" style={{ width: "72%" }} />
                <div
                  className="h-full bg-selected"
                  style={{ width: "18%" }}
                />
                <div
                  className="h-full bg-disabled"
                  style={{ width: "10%" }}
                />
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3">
                {[
                  {
                    label: "Available",
                    value: "148",
                    dot: "bg-ter",
                  },
                  {
                    label: "Reserved",
                    value: "37",
                    dot: "bg-selected",
                  },
                  {
                    label: "Out of stock",
                    value: "20",
                    dot: "bg-disabled border border-border",
                  },
                ].map((item) => (
                  <div key={item.label} className="min-w-0">
                    <span className="flex items-center gap-1.5 text-label-sm text-muted">
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${item.dot}`}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    <p className="mt-1 font-title text-title-lg tabular-nums text-ter">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <Link
              href="/seller/inventory"
              className="inline-flex items-center gap-1.5 self-start text-label-sm font-label text-ter underline underline-offset-4 transition-colors hover:text-muted"
            >
              Manage inventory
              <ArrowRight size={14} />
            </Link>
          </article>

          <article className="flex flex-col gap-4 rounded-lg border border-border bg-primary p-4 sm:p-6">
            <SectionTitle
              title="Low stock"
              description="Products with less than 50% of their stock threshold"
              action={
                <Link
                  href="/seller/inventory"
                  className="text-label-sm font-label text-ter underline underline-offset-4"
                >
                  View all
                </Link>
              }
            />

            <div className="flex flex-col divide-y divide-border">
              {lowStockProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex min-w-0 items-center gap-3 py-3"
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-10 w-10 shrink-0 rounded-md bg-sub object-cover"
                  />

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-body-md text-ter">
                      {product.name}
                    </p>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-sub">
                      <div
                        className="h-full rounded-full bg-ter"
                        style={{ width: `${product.percentage}%` }}
                      />
                    </div>
                  </div>

                  <span className="shrink-0 text-label-sm tabular-nums text-muted">
                    {product.quantity} left
                  </span>

                  <Link
                    href={`/seller/inventory/${product.id}`}
                    className="shrink-0 text-label-sm font-label text-ter underline underline-offset-4"
                  >
                    Restock
                  </Link>
                </div>
              ))}
            </div>
          </article>
        </section>

        {/* Top products and recent orders */}
        <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <article className="min-w-0 rounded-lg border border-border bg-primary p-4 sm:p-6">
            <SectionTitle
              title="Top products"
              description="Best performing products in your store"
              action={
                <Link
                  href="/seller/inventory"
                  className="text-label-sm font-label text-ter underline underline-offset-4"
                >
                  Inventory
                </Link>
              }
            />

            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[440px] border-collapse text-left">
                <thead>
                  <tr className="text-label-sm text-muted">
                    <th className="pb-3 font-label">Product</th>
                    <th className="pb-3 text-right font-label">Units sold</th>
                    <th className="pb-3 text-right font-label">Revenue</th>
                  </tr>
                </thead>
                <tbody className="text-body-md">
                  {topProducts.map((product) => (
                    <tr
                      key={product.id}
                      className="border-t border-border transition-colors duration-state-change hover:bg-sub"
                    >
                      <td className="py-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <img
                            src={product.image}
                            alt={product.name}
                            className="h-10 w-10 shrink-0 rounded-md bg-sub object-cover"
                          />
                          <span className="truncate text-ter">
                            {product.name}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 text-right tabular-nums text-ter">
                        {product.units}
                      </td>
                      <td className="py-3 text-right tabular-nums text-ter">
                        {currency.format(product.revenue)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          <article className="flex flex-col gap-4 rounded-lg border border-border bg-primary p-4 sm:p-6">
            <SectionTitle
              title="Recent orders"
              description="Latest customer purchases"
              action={
                <Link
                  href="/seller/orders"
                  className="text-label-sm font-label text-ter underline underline-offset-4"
                >
                  View all
                </Link>
              }
            />

            <div className="flex flex-col divide-y divide-border">
              {recentOrders.map((order) => (
                <Link
                  key={order.id}
                  href="/seller/orders"
                  className="flex flex-wrap items-center justify-between gap-3 py-3 transition-colors hover:bg-sub"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sub text-label-sm font-label text-ter">
                      {order.initials}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-body-md tabular-nums text-ter">
                        #{order.id}
                      </p>
                      <p className="truncate text-label-sm text-muted">
                        {order.customer}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-body-md tabular-nums text-ter">
                      {currency.format(order.total)}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-1 text-label-sm font-label ${
                        order.status === "Delivered"
                          ? "bg-badge-popular text-on-badge-popular"
                          : order.status === "Pending"
                            ? "bg-badge-limited text-on-badge-limited"
                            : "bg-badge-new text-on-badge-new"
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </article>
        </section>

        {/* Review alerts */}
        <section className="flex flex-col gap-4 rounded-lg border border-border bg-primary p-4 sm:p-6">
          <SectionTitle
            title="Reviews that need attention"
            description="Recent customer feedback with ratings below 4 stars"
            action={
              <Link
                href="/seller/reviews"
                className="text-label-sm font-label text-ter underline underline-offset-4"
              >
                Manage reviews
              </Link>
            }
          />

          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {recentReviews.map((review) => (
              <article
                key={review.id}
                className="flex flex-col gap-3 rounded-lg bg-sub p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-body-md font-label text-ter">
                      {review.customer}
                    </p>
                    <p className="mt-0.5 text-label-sm text-muted">
                      {review.product}
                    </p>
                  </div>

                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <Star
                        key={index}
                        size={13}
                        className={
                          index < review.rating
                            ? "fill-current text-ter"
                            : "text-muted"
                        }
                      />
                    ))}
                    <span className="ml-1 text-label-sm tabular-nums text-ter">
                      {review.rating}.0
                    </span>
                  </div>
                </div>

                <p className="text-label-sm leading-relaxed text-on-sub-muted">
                  {review.comment}
                </p>

                <Link
                  href="/seller/reviews"
                  className="inline-flex items-center gap-1 self-start text-label-sm font-label text-ter underline underline-offset-4"
                >
                  Reply to review
                  <ArrowRight size={13} />
                </Link>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
