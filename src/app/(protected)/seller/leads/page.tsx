"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Bell,
  Briefcase,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Download,
  Eye,
  Flame,
  Headphones,
  Heart,
  Loader2,
  Megaphone,
  MessageCircle,
  MessageSquare,
  Search,
  ShoppingCart,
  Sparkles,
  Speaker,
  Trash2,
  TrendingUp,
  UserPlus,
  Watch,
  X,
  type LucideIcon,
} from "lucide-react";

/* -------------------------------------------------------------------------- */
/* Types (these match the backend enums: LeadStatus, CampaignChannel, etc.)   */
/* -------------------------------------------------------------------------- */

type LeadStatus = "NEW" | "CONTACTED" | "CONVERTED" | "LOST" | "DISCARDED";
type StatusFilter = "all" | LeadStatus;
type ScoreTier = "hot" | "warm" | "cold";
type ScoreFilter = "all" | ScoreTier;
type SortOption = "score" | "recent";
type ActiveTab = "leads" | "campaigns";
type CampaignChannel = "MESSAGE" | "NOTIFICATION";
type CampaignStatus = "SCHEDULED" | "SENDING" | "COMPLETED" | "CANCELLED" | "FAILED";
type SendPhase = "idle" | "sending" | "done";

interface Product {
  id: string;
  name: string;
  price: number;
  icon: LucideIcon;
}

interface Lead {
  id: string;
  name: string; // First name + last initial (privacy: never email or phone)
  customerSince: string | null;
  city: string;
  createdDaysAgo: number;
  productId: string;
  extraProducts: number;
  inCart: boolean;
  saved: boolean;
  views: number;
  score: number; // 0 - 100 (the backend stores 0 - 1)
  reason: string;
  status: LeadStatus;
  lastActivityMinutes: number;
  optedOut: boolean; // The user disabled promotions
  recentCampaigns: number; // Campaigns received in the last 7 days
}

interface Campaign {
  id: string;
  name: string;
  channel: CampaignChannel;
  status: CampaignStatus;
  title: string;
  body: string;
  productId: string | null;
  audienceSize: number;
  sent: number;
  skipped: number;
  read: number;
  converted: number;
  revenue: number;
  date: string; // YYYY-MM-DD
  scheduledAt: string | null;
}

interface CampaignForm {
  name: string;
  channel: CampaignChannel;
  title: string;
  body: string;
  productId: string;
  audienceMode: "filters" | "selected";
  minScore: number;
  statuses: LeadStatus[];
  audienceProductId: string;
  signal: "any" | "cart" | "wishlist";
  schedule: "now" | "later";
  scheduledAt: string;
}

interface SendSummary {
  id: string;
  name: string;
  channel: CampaignChannel;
  title: string;
  body: string;
  productId: string | null;
  total: number;
  sent: number;
  optedOut: number;
  capped: number;
  leadIds: string[];
  scheduledAt: string | null;
}

/* -------------------------------------------------------------------------- */
/* Static config                                                              */
/* -------------------------------------------------------------------------- */

const TODAY_ISO = "2026-11-26";
const INTERACTIONS_TOTAL = 3420;

const products: Product[] = [
  { id: "speaker", name: "Monolith Desk Speaker", price: 290, icon: Speaker },
  { id: "watch", name: "Field Chrono 38", price: 280, icon: Watch },
  { id: "headphones", name: "Studio Over-Ear", price: 390, icon: Headphones },
  { id: "tote", name: "Canvas Weekender Tote", price: 215, icon: Briefcase },
  { id: "kettle", name: "Gooseneck Kettle", price: 145, icon: Coffee },
];

const productMap: Record<string, Product> = Object.fromEntries(
  products.map((product) => [product.id, product]),
);

// Badge styles per status (all use theme tokens)
const statusStyles: Record<LeadStatus, { label: string; className: string }> = {
  NEW: { label: "New", className: "bg-badge-new text-on-badge-new" },
  CONTACTED: {
    label: "Contacted",
    className: "bg-badge-limited text-on-badge-limited",
  },
  CONVERTED: {
    label: "Converted",
    className: "bg-badge-popular text-on-badge-popular",
  },
  LOST: {
    label: "Lost",
    className: "border border-border bg-sub text-on-sub-muted",
  },
  DISCARDED: {
    label: "Discarded",
    className: "border border-border bg-disabled text-on-sub-muted",
  },
};

const tierStyles: Record<ScoreTier, { label: string; className: string }> = {
  hot: { label: "Hot", className: "bg-badge-popular text-on-badge-popular" },
  warm: { label: "Warm", className: "bg-badge-limited text-on-badge-limited" },
  cold: {
    label: "Cold",
    className: "border border-border bg-sub text-on-sub-muted",
  },
};

const campaignStatusStyles: Record<CampaignStatus, { label: string; className: string }> = {
  SCHEDULED: { label: "Scheduled", className: "bg-badge-new text-on-badge-new" },
  SENDING: { label: "Sending", className: "bg-badge-limited text-on-badge-limited" },
  COMPLETED: { label: "Completed", className: "bg-badge-popular text-on-badge-popular" },
  CANCELLED: {
    label: "Cancelled",
    className: "border border-border bg-sub text-on-sub-muted",
  },
  FAILED: {
    label: "Failed",
    className: "bg-badge-limited text-on-badge-limited",
  },
};

const statusFilters: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "NEW", label: "New" },
  { value: "CONTACTED", label: "Contacted" },
  { value: "CONVERTED", label: "Converted" },
  { value: "LOST", label: "Lost" },
  { value: "DISCARDED", label: "Discarded" },
];

const pageSizeOptions = ["10", "25", "50", "100", "200", "custom"];

const analysisSteps = [
  "Reading shopper activity",
  "Scoring every lead",
  "Projecting conversions",
];

const campaignTemplates = [
  {
    label: "Price drop",
    title: "Price drop on {{product}}",
    body: "Hi {{first_name}}, the item you were looking at just got cheaper. Take another look before it's gone.",
  },
  {
    label: "Still thinking?",
    title: "Still thinking about {{product}}?",
    body: "Hi {{first_name}}, we noticed you visited {{product}}. It's still available and we'd love to help you decide.",
  },
  {
    label: "Back in stock",
    title: "{{product}} is back in stock",
    body: "Good news {{first_name}}! {{product}} is available again. Stock is limited, so don't wait too long.",
  },
];

const emptyCampaignForm: CampaignForm = {
  name: "",
  channel: "NOTIFICATION",
  title: "",
  body: "",
  productId: "none",
  audienceMode: "filters",
  minScore: 50,
  statuses: ["NEW", "CONTACTED"],
  audienceProductId: "all",
  signal: "any",
  schedule: "now",
  scheduledAt: "2026-11-27T09:00",
};

const initialCampaigns: Campaign[] = [
  {
    id: "c1",
    name: "Black Friday early access",
    channel: "NOTIFICATION",
    status: "SCHEDULED",
    title: "Early access starts tomorrow",
    body: "Hi {{first_name}}, you get early access to our Black Friday prices before everyone else.",
    productId: null,
    audienceSize: 96,
    sent: 0,
    skipped: 0,
    read: 0,
    converted: 0,
    revenue: 0,
    date: "2026-11-25",
    scheduledAt: "2026-11-27T09:00",
  },
  {
    id: "c2",
    name: "Weekend deal",
    channel: "NOTIFICATION",
    status: "COMPLETED",
    title: "Weekend deal: 15% off",
    body: "Hi {{first_name}}, enjoy 15% off selected products until Sunday night.",
    productId: null,
    audienceSize: 70,
    sent: 64,
    skipped: 6,
    read: 41,
    converted: 5,
    revenue: 1450,
    date: "2026-11-23",
    scheduledAt: null,
  },
  {
    id: "c3",
    name: "Price drop · Monolith",
    channel: "MESSAGE",
    status: "COMPLETED",
    title: "Price drop on Monolith Desk Speaker",
    body: "Hi {{first_name}}, the speaker you were looking at just got cheaper. Take another look before it's gone.",
    productId: "speaker",
    audienceSize: 41,
    sent: 38,
    skipped: 3,
    read: 27,
    converted: 6,
    revenue: 1740,
    date: "2026-11-18",
    scheduledAt: null,
  },
  {
    id: "c4",
    name: "Back in stock · Field Chrono",
    channel: "NOTIFICATION",
    status: "COMPLETED",
    title: "Field Chrono 38 is back in stock",
    body: "Good news {{first_name}}! Field Chrono 38 is available again. Stock is limited.",
    productId: "watch",
    audienceSize: 56,
    sent: 52,
    skipped: 4,
    read: 30,
    converted: 4,
    revenue: 1120,
    date: "2026-11-09",
    scheduledAt: null,
  },
  {
    id: "c5",
    name: "We saw you looking",
    channel: "MESSAGE",
    status: "COMPLETED",
    title: "Still thinking about it?",
    body: "Hi {{first_name}}, we noticed you visited our store. If you have any question, just reply to this message.",
    productId: null,
    audienceSize: 102,
    sent: 90,
    skipped: 12,
    read: 48,
    converted: 7,
    revenue: 1305,
    date: "2026-10-29",
    scheduledAt: null,
  },
];

/* -------------------------------------------------------------------------- */
/* Simulated leads (replace with API calls later)                             */
/* -------------------------------------------------------------------------- */

// The first 9 leads are handwritten so the top of the table looks realistic.
const featuredLeads: Lead[] = [
  { id: "lead-1", name: "Ana M.", customerSince: null, city: "Mexico City", createdDaysAgo: 14, productId: "speaker", extraProducts: 2, inCart: true, saved: true, views: 7, score: 94, reason: "Added to cart twice this week", status: "CONTACTED", lastActivityMinutes: 12, optedOut: false, recentCampaigns: 1 },
  { id: "lead-2", name: "Carlos R.", customerSince: "Mar 2026", city: "Guadalajara", createdDaysAgo: 3, productId: "watch", extraProducts: 1, inCart: true, saved: true, views: 5, score: 91, reason: "Repeat buyer browsing again", status: "NEW", lastActivityMinutes: 38, optedOut: false, recentCampaigns: 0 },
  { id: "lead-3", name: "Sofia L.", customerSince: null, city: "Monterrey", createdDaysAgo: 5, productId: "headphones", extraProducts: 0, inCart: true, saved: false, views: 5, score: 87, reason: "Returned 3 days in a row", status: "NEW", lastActivityMinutes: 60, optedOut: false, recentCampaigns: 0 },
  { id: "lead-4", name: "David K.", customerSince: "Jan 2026", city: "Puebla", createdDaysAgo: 40, productId: "tote", extraProducts: 0, inCart: false, saved: true, views: 6, score: 82, reason: "Saved item had a price drop", status: "CONVERTED", lastActivityMinutes: 180, optedOut: false, recentCampaigns: 2 },
  { id: "lead-5", name: "Elena V.", customerSince: null, city: "Querétaro", createdDaysAgo: 20, productId: "speaker", extraProducts: 0, inCart: false, saved: true, views: 4, score: 76, reason: "Replied to campaign message", status: "CONTACTED", lastActivityMinutes: 300, optedOut: false, recentCampaigns: 1 },
  { id: "lead-6", name: "Marco P.", customerSince: "Aug 2026", city: "Mérida", createdDaysAgo: 9, productId: "kettle", extraProducts: 1, inCart: false, saved: true, views: 3, score: 63, reason: "Viewed kettle and mugs together", status: "NEW", lastActivityMinutes: 1560, optedOut: false, recentCampaigns: 0 },
  { id: "lead-7", name: "Lucia T.", customerSince: null, city: "Tijuana", createdDaysAgo: 25, productId: "watch", extraProducts: 0, inCart: false, saved: false, views: 4, score: 51, reason: "Spent 6 min comparing straps", status: "CONTACTED", lastActivityMinutes: 3000, optedOut: false, recentCampaigns: 1 },
  { id: "lead-8", name: "Tomas G.", customerSince: null, city: "León", createdDaysAgo: 30, productId: "headphones", extraProducts: 0, inCart: false, saved: false, views: 2, score: 38, reason: "Single brief session this week", status: "NEW", lastActivityMinutes: 7200, optedOut: false, recentCampaigns: 0 },
  { id: "lead-9", name: "Nadia B.", customerSince: null, city: "Mexico City", createdDaysAgo: 50, productId: "tote", extraProducts: 0, inCart: false, saved: false, views: 1, score: 22, reason: "No activity in 2 weeks", status: "LOST", lastActivityMinutes: 20160, optedOut: false, recentCampaigns: 0 },
];

// Seeded random generator so the simulated data is identical on server and client (no hydration mismatch).
let seed = 20261126;
const random = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};

const firstNames = [
  "Ana", "Carlos", "Sofia", "David", "Elena", "Marco", "Lucia", "Tomas", "Nadia", "Javier",
  "Paula", "Hugo", "Irene", "Rafael", "Daniela", "Andres", "Mariana", "Luis", "Fernanda", "Pablo",
  "Valeria", "Ivan", "Camila", "Sergio", "Regina", "Oscar", "Alicia", "Emilio", "Julia", "Diego",
  "Natalia", "Ricardo", "Monica", "Adrian", "Beatriz", "Gael",
];
const lastInitials = "ABCDEFGHJKLMNOPRSTVZ";
const cities = ["Mexico City", "Guadalajara", "Monterrey", "Puebla", "Querétaro", "Mérida", "Tijuana", "León"];
const customerSinceOptions = ["Jan 2026", "Mar 2026", "May 2026", "Aug 2026", "Oct 2026"];

const cartReasons = [
  "Added to cart twice this week",
  "Left items in cart for 3 days",
  "Returned to cart after a price drop",
];
const savedReasons = [
  "Saved item had a price drop",
  "Saved the product and came back",
  "Wishlist item is almost out of stock",
];
const viewReasons = [
  "Viewed the product several times",
  "Compared two similar products",
  "Spent a long time on the product page",
];
const coldReasons = [
  "Single brief session this week",
  "No activity in 2 weeks",
  "Only viewed the product once",
];

// Generates the remaining 239 leads (248 in total)
const generatedLeads: Lead[] = Array.from({ length: 239 }, (_, index) => {
  const roll = random();
  const score =
    roll < 0.16
      ? 70 + Math.floor(random() * 29)
      : roll < 0.5
        ? 40 + Math.floor(random() * 30)
        : 5 + Math.floor(random() * 35);

  const inCart = random() < (score / 100) * 0.6;
  const saved = random() < (score / 100) * 0.7;
  const views = 1 + Math.floor(random() * (score / 8 + 1));

  let status: LeadStatus;
  const statusRoll = random();
  if (score >= 70) {
    status = statusRoll < 0.4 ? "NEW" : statusRoll < 0.8 ? "CONTACTED" : "CONVERTED";
  } else if (score >= 40) {
    status = statusRoll < 0.5 ? "NEW" : statusRoll < 0.85 ? "CONTACTED" : "LOST";
  } else {
    status = statusRoll < 0.5 ? "NEW" : statusRoll < 0.9 ? "LOST" : "DISCARDED";
  }

  const reasons = inCart ? cartReasons : saved ? savedReasons : views >= 4 ? viewReasons : coldReasons;
  const hasPurchased = random() < 0.25;

  return {
    id: `lead-${index + 10}`,
    name: `${firstNames[Math.floor(random() * firstNames.length)]} ${lastInitials[Math.floor(random() * lastInitials.length)]}.`,
    customerSince: hasPurchased ? customerSinceOptions[Math.floor(random() * customerSinceOptions.length)] : null,
    city: cities[Math.floor(random() * cities.length)],
    createdDaysAgo: Math.floor(random() * 120),
    productId: products[Math.floor(random() * products.length)].id,
    extraProducts: score > 60 ? Math.floor(random() * 3) : Math.floor(random() * 2),
    inCart,
    saved,
    views,
    score,
    reason: reasons[Math.floor(random() * reasons.length)],
    status,
    lastActivityMinutes: Math.floor(random() * (score >= 70 ? 600 : 20000)) + 3,
    optedOut: random() < 0.08,
    recentCampaigns: Math.floor(random() * 4),
  };
});

const initialLeads: Lead[] = [...featuredLeads, ...generatedLeads];

/* -------------------------------------------------------------------------- */
/* Small pure helpers                                                         */
/* -------------------------------------------------------------------------- */

const getTier = (score: number): ScoreTier =>
  score >= 70 ? "hot" : score >= 40 ? "warm" : "cold";

const formatRelative = (minutes: number) => {
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`;
  if (minutes < 2880) return "yesterday";
  if (minutes < 10080) return `${Math.floor(minutes / 1440)} days ago`;
  return `${Math.floor(minutes / 10080)} weeks ago`;
};

const formatDate = (date: string) =>
  new Date(`${date.slice(0, 10)}T12:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

const formatMoney = (value: number) => `$${Math.round(value).toLocaleString("en-US")}`;

/* -------------------------------------------------------------------------- */
/* Page                                                                       */
/* -------------------------------------------------------------------------- */

export default function LeadsPage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("leads");
  const [leads, setLeads] = useState<Lead[]>(initialLeads);
  const [campaigns, setCampaigns] = useState<Campaign[]>(initialCampaigns);
  const [notice, setNotice] = useState("");

  // Table filters, selection and pagination
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [productFilter, setProductFilter] = useState("all");
  const [scoreFilter, setScoreFilter] = useState<ScoreFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>("score");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [pageSizeOption, setPageSizeOption] = useState("10");
  const [customPageSize, setCustomPageSize] = useState("30");

  // AI analysis (simulated)
  const [analysisRunning, setAnalysisRunning] = useState(false);
  const [analysisStep, setAnalysisStep] = useState(0);
  const [analysisRuns, setAnalysisRuns] = useState(0);
  const [lastAnalyzed, setLastAnalyzed] = useState("today, 4:15 PM");

  // Lead detail modal
  const [activeLeadId, setActiveLeadId] = useState<string | null>(null);

  // Campaign modal
  const [isCampaignOpen, setIsCampaignOpen] = useState(false);
  const [campaignForm, setCampaignForm] = useState<CampaignForm>(emptyCampaignForm);
  const [campaignLeadIds, setCampaignLeadIds] = useState<string[]>([]);
  const [sendPhase, setSendPhase] = useState<SendPhase>("idle");
  const [sendProgress, setSendProgress] = useState(0);
  const [sendSummary, setSendSummary] = useState<SendSummary | null>(null);

  // Campaigns tab
  const [campaignSearch, setCampaignSearch] = useState("");
  const [campaignStatusFilter, setCampaignStatusFilter] = useState("all");
  const [expandedCampaignId, setExpandedCampaignId] = useState<string | null>(null);

  /* ------------------------------- Effects -------------------------------- */

  // Locks the page scroll while a modal is open and closes it with Escape
  const isAnyModalOpen = isCampaignOpen || activeLeadId !== null;

  useEffect(() => {
    if (!isAnyModalOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsCampaignOpen(false);
        setSendPhase("idle");
        setActiveLeadId(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isAnyModalOpen]);

  // Simulated sending: advances the progress bar a few leads at a time
  useEffect(() => {
    if (sendPhase !== "sending" || !sendSummary) return;

    const step = Math.max(1, Math.ceil(sendSummary.total / 30));
    const interval = setInterval(() => {
      setSendProgress((current) => Math.min(current + step, sendSummary.total));
    }, 110);

    return () => clearInterval(interval);
  }, [sendPhase, sendSummary]);

  // When the progress reaches 100%, the campaign is saved and the modal stays open on the result
  useEffect(() => {
    if (sendPhase !== "sending" || !sendSummary) return;
    if (sendProgress < sendSummary.total) return;

    setCampaigns((current) => [
      {
        id: sendSummary.id,
        name: sendSummary.name,
        channel: sendSummary.channel,
        status: "COMPLETED",
        title: sendSummary.title,
        body: sendSummary.body,
        productId: sendSummary.productId,
        audienceSize: sendSummary.total,
        sent: sendSummary.sent,
        skipped: sendSummary.optedOut + sendSummary.capped,
        read: 0,
        converted: 0,
        revenue: 0,
        date: TODAY_ISO,
        scheduledAt: null,
      },
      ...current,
    ]);

    // Leads that received the campaign become "contacted"
    setLeads((current) =>
      current.map((lead): Lead =>
        sendSummary.leadIds.includes(lead.id)
          ? {
              ...lead,
              status: lead.status === "NEW" ? "CONTACTED" : lead.status,
              recentCampaigns: lead.recentCampaigns + 1,
            }
          : lead,
      ),
    );
    setSendPhase("done");
  }, [sendPhase, sendProgress, sendSummary]);

  /* ----------------------------- Derived data ----------------------------- */

  // Numbers for the stat cards, funnel and AI summary
  const metrics = useMemo(() => {
    const openLeads = leads.filter(
      (lead) => lead.status === "NEW" || lead.status === "CONTACTED",
    );
    const hot = openLeads.filter((lead) => lead.score >= 70);
    const likely = openLeads.filter((lead) => lead.score >= 60 && !lead.optedOut);
    const contacted = leads.filter(
      (lead) => lead.status === "CONTACTED" || lead.status === "CONVERTED",
    ).length;
    const converted = leads.filter((lead) => lead.status === "CONVERTED").length;

    const interest = products
      .map((product) => ({
        ...product,
        count: leads.filter((lead) => lead.productId === product.id).length,
        hot: hot.filter((lead) => lead.productId === product.id).length,
      }))
      .sort((a, b) => b.count - a.count);

    return {
      total: leads.length,
      newThisWeek: leads.filter((lead) => lead.createdDaysAgo <= 7).length,
      hotCount: hot.length,
      contacted,
      converted,
      conversionRate: leads.length ? (converted / leads.length) * 100 : 0,
      likelyCount: likely.length,
      revenue: likely.reduce(
        (sum, lead) => sum + productMap[lead.productId].price * (lead.score / 100),
        0,
      ),
      interest,
      topOpportunity: [...interest].sort((a, b) => b.hot - a.hot)[0],
    };
  }, [leads]);

  // Weekly conversions: 8 real weeks + 4 projected weeks (the projection depends on the current leads)
  const chartData = useMemo(() => {
    const pastLabels = ["Oct 5", "Oct 12", "Oct 19", "Oct 26", "Nov 2", "Nov 9", "Nov 16", "Nov 23"];
    const futureLabels = ["Nov 30", "Dec 7", "Dec 14", "Dec 21"];
    const actual = [8, 9, 8, 11, 10, 13, 12, 15];
    const target = Math.round(15 + metrics.likelyCount * 0.1);

    const rows: {
      label: string;
      actual: number | null;
      projected: number | null;
      band: [number, number] | null;
    }[] = pastLabels.map((label, index) => ({
      label,
      actual: actual[index],
      projected: index === pastLabels.length - 1 ? actual[index] : null,
      band: index === pastLabels.length - 1 ? [actual[index], actual[index]] : null,
    }));

    futureLabels.forEach((label, index) => {
      const value = 15 + ((target - 15) * (index + 1)) / futureLabels.length;
      const spread = 1 + index * 0.6;
      rows.push({
        label,
        actual: null,
        projected: Math.round(value * 10) / 10,
        band: [Math.round((value - spread) * 10) / 10, Math.round((value + spread) * 10) / 10],
      });
    });

    return { rows, target, todayLabel: pastLabels[pastLabels.length - 1] };
  }, [metrics.likelyCount]);

  // Top stat cards (this could be a component)
  const stats = [
    {
      label: "New this week",
      icon: UserPlus,
      value: String(metrics.newThisWeek),
      note: "+9 vs last week",
    },
    {
      label: "Hot leads",
      icon: Flame,
      value: String(metrics.hotCount),
      note: "Score above 70%",
    },
    {
      label: "Contacted",
      icon: MessageCircle,
      value: String(metrics.contacted),
      note: `${metrics.total ? Math.round((metrics.contacted / metrics.total) * 100) : 0}% of all leads`,
    },
    {
      label: "Conversion rate",
      icon: TrendingUp,
      value: `${metrics.conversionRate.toFixed(1)}%`,
      note: "+1.2 pts this month",
    },
  ];

  // Funnel: bars use a square root scale so small steps are still visible
  const funnel = [
    { label: "Interactions", count: INTERACTIONS_TOTAL, previous: INTERACTIONS_TOTAL },
    { label: "Leads", count: metrics.total, previous: INTERACTIONS_TOTAL },
    { label: "Contacted", count: metrics.contacted, previous: metrics.total },
    { label: "Converted", count: metrics.converted, previous: metrics.contacted },
  ].map((step) => ({
    ...step,
    width: Math.max(6, Math.round(Math.sqrt(step.count / INTERACTIONS_TOTAL) * 100)),
    percent: step.previous ? ((step.count / step.previous) * 100).toFixed(1) : "0.0",
  }));

  // Leads table: filters + sort
  const filteredLeads = useMemo(() => {
    const value = search.toLowerCase();

    return leads
      .filter((lead) => {
        const matchesSearch =
          lead.name.toLowerCase().includes(value) ||
          productMap[lead.productId].name.toLowerCase().includes(value) ||
          lead.reason.toLowerCase().includes(value);

        const matchesStatus = statusFilter === "all" || lead.status === statusFilter;
        const matchesProduct = productFilter === "all" || lead.productId === productFilter;
        const matchesScore = scoreFilter === "all" || getTier(lead.score) === scoreFilter;

        return matchesSearch && matchesStatus && matchesProduct && matchesScore;
      })
      .sort((a, b) =>
        sortBy === "score"
          ? b.score - a.score
          : a.lastActivityMinutes - b.lastActivityMinutes,
      );
  }, [leads, search, statusFilter, productFilter, scoreFilter, sortBy]);

  // Pagination (the page size can be a preset or a custom number)
  const pageSize =
    pageSizeOption === "custom"
      ? Math.min(500, Math.max(1, parseInt(customPageSize, 10) || 10))
      : Number(pageSizeOption);
  const totalPages = Math.max(1, Math.ceil(filteredLeads.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageStart = (safePage - 1) * pageSize;
  const pageLeads = filteredLeads.slice(pageStart, pageStart + pageSize);
  const allPageSelected =
    pageLeads.length > 0 && pageLeads.every((lead) => selectedIds.includes(lead.id));

  const pageNumbers: (number | "…")[] = [];
  for (let current = 1; current <= totalPages; current++) {
    if (current === 1 || current === totalPages || Math.abs(current - safePage) <= 1) {
      pageNumbers.push(current);
    } else if (pageNumbers[pageNumbers.length - 1] !== "…") {
      pageNumbers.push("…");
    }
  }

  // Lead opened in the detail modal
  const activeLead = leads.find((lead) => lead.id === activeLeadId) ?? null;
  const activeProduct = activeLead ? productMap[activeLead.productId] : null;
  const activeTier = activeLead ? getTier(activeLead.score) : "cold";

  // "Why this score" factors for the modal (simulated explanation)
  const activeFactors =
    activeLead && activeProduct
      ? [
          {
            label: activeLead.inCart ? "Has the product in cart" : "Product is not in cart",
            positive: activeLead.inCart,
            weight: activeLead.inCart ? 90 : 20,
          },
          {
            label: `Viewed ${activeProduct.name} ${activeLead.views} ${activeLead.views === 1 ? "time" : "times"}`,
            positive: activeLead.views >= 3,
            weight: Math.min(100, activeLead.views * 12),
          },
          {
            label: activeLead.saved ? "Saved to wishlist" : "Not saved to wishlist",
            positive: activeLead.saved,
            weight: activeLead.saved ? 65 : 15,
          },
          {
            label: activeLead.customerSince ? "Already a customer of this store" : "No purchase in this store yet",
            positive: activeLead.customerSince !== null,
            weight: activeLead.customerSince ? 70 : 24,
          },
        ]
      : [];

  // Recent activity timeline for the modal (simulated from the lead signals)
  const activeTimeline: { label: string; minutes: number }[] = [];
  if (activeLead && activeProduct) {
    if (activeLead.inCart) {
      activeTimeline.push({ label: "Added to cart", minutes: activeLead.lastActivityMinutes });
    }
    activeTimeline.push({
      label: `Viewed ${activeProduct.name}`,
      minutes: activeLead.lastActivityMinutes + (activeLead.inCart ? 50 : 0),
    });
    if (activeLead.saved) {
      activeTimeline.push({ label: "Saved to wishlist", minutes: activeLead.lastActivityMinutes + 1400 });
    }
    if (activeLead.recentCampaigns > 0) {
      activeTimeline.push({ label: "Received a campaign", minutes: activeLead.lastActivityMinutes + 4300 });
    }
    if (activeLead.status === "CONTACTED") {
      activeTimeline.push({ label: "Marked as contacted", minutes: activeLead.lastActivityMinutes + 4400 });
    }
  }

  // Campaign modal: audience size and the leads that will really receive it
  const audience = useMemo(() => {
    if (!isCampaignOpen) return { total: 0, optedOut: 0, capped: 0, sendable: 0, sendableIds: [] as string[] };

    const base =
      campaignForm.audienceMode === "selected"
        ? leads.filter((lead) => campaignLeadIds.includes(lead.id))
        : leads.filter(
            (lead) =>
              campaignForm.statuses.includes(lead.status) &&
              lead.score >= campaignForm.minScore &&
              (campaignForm.audienceProductId === "all" || lead.productId === campaignForm.audienceProductId) &&
              (campaignForm.signal === "any" ||
                (campaignForm.signal === "cart" ? lead.inCart : lead.saved)),
          );

    // Users who opted out or already received 2+ campaigns this week are skipped automatically
    const optedOut = base.filter((lead) => lead.optedOut);
    const capped = base.filter((lead) => !lead.optedOut && lead.recentCampaigns >= 2);
    const sendableIds = base
      .filter((lead) => !lead.optedOut && lead.recentCampaigns < 2)
      .map((lead) => lead.id);

    return {
      total: base.length,
      optedOut: optedOut.length,
      capped: capped.length,
      sendable: sendableIds.length,
      sendableIds,
    };
  }, [isCampaignOpen, leads, campaignForm, campaignLeadIds]);

  const campaignIssue = !campaignForm.name.trim()
    ? "Add a campaign name."
    : !campaignForm.title.trim()
      ? "Add a title."
      : !campaignForm.body.trim()
        ? "Write the message."
        : audience.sendable === 0
          ? "No leads can receive this campaign. Adjust the audience."
          : campaignForm.schedule === "later" && !campaignForm.scheduledAt
            ? "Choose a date and time."
            : null;

  // Preview text replaces the variables with sample values
  const previewProduct =
    campaignForm.productId !== "none" ? productMap[campaignForm.productId].name : "the product";
  const previewTitle = campaignForm.title
    .replace(/\{\{first_name\}\}/g, "Ana")
    .replace(/\{\{product\}\}/g, previewProduct);
  const previewBody = campaignForm.body
    .replace(/\{\{first_name\}\}/g, "Ana")
    .replace(/\{\{product\}\}/g, previewProduct);

  // Campaigns tab
  const filteredCampaigns = campaigns.filter((campaign) => {
    const matchesSearch = campaign.name.toLowerCase().includes(campaignSearch.toLowerCase());
    const matchesStatus =
      campaignStatusFilter === "all" || campaign.status === campaignStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalSent = campaigns.reduce((sum, campaign) => sum + campaign.sent, 0);
  const totalRead = campaigns.reduce((sum, campaign) => sum + campaign.read, 0);
  const totalConverted = campaigns.reduce((sum, campaign) => sum + campaign.converted, 0);
  const totalRevenue = campaigns.reduce((sum, campaign) => sum + campaign.revenue, 0);

  const campaignStats = [
    { label: "Campaigns", value: String(campaigns.length), note: `${campaigns.filter((c) => c.status === "SCHEDULED").length} scheduled` },
    { label: "Messages delivered", value: totalSent.toLocaleString("en-US"), note: "All time" },
    { label: "Read rate", value: `${totalSent ? Math.round((totalRead / totalSent) * 100) : 0}%`, note: `${totalRead} opened` },
    { label: "Revenue attributed", value: formatMoney(totalRevenue), note: `${totalConverted} orders` },
  ];

  /* ------------------------------ Handlers -------------------------------- */

  // Runs the simulated AI analysis: 3 steps, then the scores change a little
  const handleAnalyze = () => {
    if (analysisRunning) return;

    setAnalysisRunning(true);
    setAnalysisStep(0);

    setTimeout(() => setAnalysisStep(1), 900);
    setTimeout(() => setAnalysisStep(2), 1800);
    setTimeout(() => {
      const run = analysisRuns + 1;

      setLeads((current) =>
        current.map((lead, index): Lead => {
          if (lead.status !== "NEW" && lead.status !== "CONTACTED") return lead;
          const delta = ((index * 7 + run * 13) % 9) - 4;
          return { ...lead, score: Math.min(99, Math.max(1, lead.score + delta)) };
        }),
      );
      setAnalysisRuns(run);
      setLastAnalyzed("just now");
      setAnalysisRunning(false);
      setNotice("Analysis finished. Lead scores and the projection were updated.");
    }, 2700);
  };

  // Opens the campaign modal with a different audience depending on where it was triggered
  const handleOpenCampaign = (preset: "blank" | "hot" | "selected" | "lead", leadId?: string) => {
    const form: CampaignForm = { ...emptyCampaignForm };

    if (preset === "hot") {
      form.name = "Hot leads outreach";
      form.minScore = 70;
    }

    if (preset === "selected") {
      form.audienceMode = "selected";
      setCampaignLeadIds(selectedIds);
    } else if (preset === "lead" && leadId) {
      form.audienceMode = "selected";
      setCampaignLeadIds([leadId]);
      setActiveLeadId(null);
    } else {
      setCampaignLeadIds([]);
    }

    setCampaignForm(form);
    setSendPhase("idle");
    setSendProgress(0);
    setSendSummary(null);
    setIsCampaignOpen(true);
  };

  // Starts the simulated send (or schedules the campaign)
  const handleSendCampaign = () => {
    if (campaignIssue) return;

    const summary: SendSummary = {
      id: `campaign-${Date.now()}`,
      name: campaignForm.name.trim(),
      channel: campaignForm.channel,
      title: campaignForm.title.trim(),
      body: campaignForm.body.trim(),
      productId: campaignForm.productId === "none" ? null : campaignForm.productId,
      total: audience.total,
      sent: audience.sendable,
      optedOut: audience.optedOut,
      capped: audience.capped,
      leadIds: audience.sendableIds,
      scheduledAt: campaignForm.schedule === "later" ? campaignForm.scheduledAt : null,
    };
    setSendSummary(summary);

    if (summary.scheduledAt) {
      setCampaigns((current) => [
        {
          id: summary.id,
          name: summary.name,
          channel: summary.channel,
          status: "SCHEDULED",
          title: summary.title,
          body: summary.body,
          productId: summary.productId,
          audienceSize: summary.total,
          sent: 0,
          skipped: 0,
          read: 0,
          converted: 0,
          revenue: 0,
          date: TODAY_ISO,
          scheduledAt: summary.scheduledAt,
        },
        ...current,
      ]);
      setSendPhase("done");
      return;
    }

    setSendProgress(0);
    setSendPhase("sending");
  };

  const handleToggleLead = (leadId: string) => {
    setSelectedIds((current) =>
      current.includes(leadId) ? current.filter((id) => id !== leadId) : [...current, leadId],
    );
  };

  // Selects or clears every lead of the current page
  const handleTogglePage = () => {
    const pageIds = pageLeads.map((lead) => lead.id);

    setSelectedIds((current) =>
      allPageSelected
        ? current.filter((id) => !pageIds.includes(id))
        : [...new Set([...current, ...pageIds])],
    );
  };

  // Status changes from the lead modal (LeadStatus NEW -> CONTACTED, any -> DISCARDED, DISCARDED -> NEW)
  const handleChangeStatus = (leadId: string, status: LeadStatus, message: string) => {
    setLeads((current) =>
      current.map((lead) => (lead.id === leadId ? { ...lead, status } : lead)),
    );
    setNotice(message);
  };

  const handleDeleteCampaign = (campaignId: string) => {
    const target = campaigns.find((campaign) => campaign.id === campaignId);
    if (!target) return;

    // window.confirm is a placeholder for a real confirmation dialog
    if (!window.confirm(`Delete "${target.name}"? This cannot be undone.`)) return;

    setCampaigns((current) => current.filter((campaign) => campaign.id !== campaignId));
    setNotice(`Campaign "${target.name}" was deleted.`);
  };

  // Downloads the filtered leads as a CSV file
  const handleExport = () => {
    const header = ["Name", "Product", "Score", "Status", "Last activity"];
    const rows = filteredLeads.map((lead) => [
      lead.name,
      productMap[lead.productId].name,
      lead.score,
      lead.status,
      formatRelative(lead.lastActivityMinutes),
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "leads.csv";
    link.click();
    URL.revokeObjectURL(url);

    setNotice(`Exported ${filteredLeads.length} leads.`);
  };

  return (
    <main className="min-w-0 flex-1 bg-sub p-4 sm:p-6 lg:p-8">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-6">

        {/* Header and tabs */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-baseline gap-3">
              <h1 className="text-headline-lg-mobile text-ter md:text-headline-lg">Leads</h1>
              <span className="text-body-md tabular-nums text-on-sub-muted">
                {metrics.total} prospects
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {activeTab === "leads" && (
                <button
                  type="button"
                  onClick={handleExport}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-border bg-primary px-4 py-2.5 text-label-lg text-ter transition-colors duration-state-change hover:bg-hover"
                >
                  <Download size={18} aria-hidden="true" />
                  Export
                </button>
              )}
              <button
                type="button"
                onClick={() => handleOpenCampaign("blank")}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-ter px-5 py-2.5 text-label-lg text-on-ter transition-colors duration-state-change hover:bg-on-sub-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ter focus-visible:ring-offset-2"
              >
                <Megaphone size={18} aria-hidden="true" />
                Create campaign
              </button>
            </div>
          </div>

          <div role="tablist" aria-label="Leads sections" className="flex items-center gap-6 border-b border-border">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "leads"}
              onClick={() => setActiveTab("leads")}
              className={`-mb-px border-b-2 pb-3 text-label-lg transition-colors duration-state-change ${
                activeTab === "leads"
                  ? "border-ter text-ter"
                  : "border-transparent text-on-sub-muted hover:text-ter"
              }`}
            >
              Leads
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "campaigns"}
              onClick={() => setActiveTab("campaigns")}
              className={`-mb-px inline-flex items-center gap-2 border-b-2 pb-3 text-label-lg transition-colors duration-state-change ${
                activeTab === "campaigns"
                  ? "border-ter text-ter"
                  : "border-transparent text-on-sub-muted hover:text-ter"
              }`}
            >
              Campaigns
              <span className="inline-flex min-w-[20px] items-center justify-center rounded-full bg-primary px-1.5 text-label-sm tabular-nums text-on-sub-muted">
                {campaigns.length}
              </span>
            </button>
          </div>
        </div>

        {/* Feedback notice */}
        {notice && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 rounded-lg bg-badge-popular px-4 py-3 text-body-md text-on-badge-popular"
          >
            <span>{notice}</span>
            <button
              type="button"
              onClick={() => setNotice("")}
              aria-label="Dismiss message"
              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full hover:bg-primary"
            >
              <X size={14} aria-hidden="true" />
            </button>
          </div>
        )}

        {/* ===================================================================== */}
        {/* LEADS TAB                                                             */}
        {/* ===================================================================== */}
        {activeTab === "leads" && (
          <>
            {/* Stat cards */}
            <section
              aria-label="Lead summary metrics"
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
            >
              {stats.map((stat) => {
                const Icon = stat.icon;

                return (
                  // This could be a component: StatCard
                  <div
                    key={stat.label}
                    className="flex flex-col justify-between gap-3 rounded-lg border border-border bg-primary p-5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-label-sm text-muted">{stat.label}</span>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sub text-ter">
                        <Icon size={17} aria-hidden="true" />
                      </span>
                    </div>
                    <div>
                      <p className="text-headline-md tabular-nums text-ter">{stat.value}</p>
                      <p className="mt-2 text-label-sm tabular-nums text-muted">{stat.note}</p>
                    </div>
                  </div>
                );
              })}
            </section>

            {/* AI insights (hero) */}
            <section
              aria-label="AI lead insights"
              aria-busy={analysisRunning}
              className="flex flex-col gap-6 rounded-lg border border-border bg-primary p-5 sm:p-7"
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="flex max-w-[540px] items-start gap-3.5">
                  <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ter text-on-ter">
                    <Sparkles size={20} aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-title-lg text-ter">Lead insights</h2>
                    <p className="mt-1 text-body-md leading-relaxed text-on-sub-muted">
                      Our AI studies how shoppers interact with your products (views, wishlist, cart)
                      to estimate who is most likely to buy from you.
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-col gap-1.5 lg:items-end">
                  <div className="inline-flex items-center gap-1.5 self-start rounded-full bg-badge-popular px-3 py-1 text-label-sm tabular-nums text-on-badge-popular lg:self-auto">
                    <CheckCircle2 size={15} aria-hidden="true" />
                    <span>Enough data · 9 months · 3,420 interactions</span>
                  </div>
                  <p className="text-label-sm text-muted">
                    Insights need at least 3 months of activity to be reliable.
                  </p>
                </div>
              </div>

              {/* Action bar */}
              <div className="flex flex-wrap items-center gap-3 border-b border-border pb-5">
                <button
                  type="button"
                  onClick={handleAnalyze}
                  disabled={analysisRunning}
                  className="inline-flex items-center gap-1.5 rounded-full bg-ter px-4 py-2 text-label-lg text-on-ter transition-colors duration-state-change hover:bg-on-sub-muted disabled:cursor-not-allowed disabled:bg-disabled disabled:text-on-sub-muted"
                >
                  {analysisRunning ? (
                    <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                  ) : (
                    <Sparkles size={16} aria-hidden="true" />
                  )}
                  {analysisRunning ? "Analyzing..." : "Analyze leads"}
                </button>

                {analysisRunning ? (
                  <div className="flex min-w-[200px] flex-1 flex-col gap-1.5">
                    <p className="text-label-sm text-on-sub-muted" role="status">
                      {analysisSteps[analysisStep]}...
                    </p>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-sub">
                      <div
                        className="h-full rounded-full bg-ter transition-all duration-surface-enter"
                        style={{ width: `${((analysisStep + 1) / analysisSteps.length) * 100}%` }}
                      />
                    </div>
                  </div>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={handleAnalyze}
                      className="rounded-full px-3 py-2 text-label-lg text-on-sub-muted transition-colors duration-state-change hover:text-ter"
                    >
                      Run again
                    </button>
                    <span className="text-label-sm tabular-nums text-muted">
                      Last analyzed {lastAnalyzed}
                    </span>
                  </>
                )}
              </div>

              <div
                className={`grid grid-cols-1 items-stretch gap-6 transition-opacity duration-state-change xl:grid-cols-[1.45fr_1fr] ${
                  analysisRunning ? "opacity-50" : "opacity-100"
                }`}
              >
                {/* Expected conversions chart */}
                <div className="flex min-w-0 flex-col gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-title-md text-ter">Expected conversions</h3>
                    <div className="flex items-center gap-4 text-label-sm text-on-sub-muted">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="inline-block h-[2px] w-4 bg-ter" />
                        Actual
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="inline-block w-4 border-t-2 border-dashed border-ter" />
                        AI projection
                      </span>
                    </div>
                  </div>

                  <div className="inline-flex items-center gap-1.5 self-start rounded-full bg-ter px-3 py-1 text-label-sm tabular-nums text-on-ter">
                    <Sparkles size={13} aria-hidden="true" />~{chartData.target} conversions by Dec 21
                  </div>

                  {/* text-border colors the grid; each series sets its own color through className */}
                  <div className="h-[220px] w-full text-border sm:h-[260px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart
                        data={chartData.rows}
                        margin={{ top: 18, right: 8, left: 0, bottom: 0 }}
                      >
                        <CartesianGrid vertical={false} stroke="currentColor" />
                        <XAxis
                          dataKey="label"
                          tickLine={false}
                          axisLine={false}
                          minTickGap={18}
                          tick={{ fill: "currentColor", fontSize: 11 }}
                          className="text-muted"
                        />
                        <YAxis
                          width={28}
                          tickLine={false}
                          axisLine={false}
                          domain={[0, "dataMax + 4"]}
                          tick={{ fill: "currentColor", fontSize: 11 }}
                          className="text-muted"
                        />
                        <Tooltip
                          cursor={false}
                          content={({ active, payload }) =>
                            active && payload?.length ? (
                              <div className="rounded-md border border-border bg-primary px-3 py-2 text-label-sm text-ter">
                                <p className="font-medium">Week of {payload[0].payload.label}</p>
                                <p className="tabular-nums text-muted">
                                  {payload[0].payload.actual ?? payload[0].payload.projected}{" "}
                                  conversions
                                  {payload[0].payload.actual === null ? " (projected)" : ""}
                                </p>
                              </div>
                            ) : null
                          }
                        />
                        <ReferenceLine
                          x={chartData.todayLabel}
                          stroke="currentColor"
                          strokeDasharray="3 3"
                          className="text-muted"
                          label={{ value: "Today", position: "top", fill: "currentColor", fontSize: 10 }}
                        />
                        <Area
                          dataKey="band"
                          stroke="none"
                          fill="currentColor"
                          fillOpacity={0.08}
                          className="text-ter"
                          isAnimationActive={false}
                        />
                        <Line
                          dataKey="actual"
                          type="monotone"
                          stroke="currentColor"
                          strokeWidth={2}
                          dot={{ r: 2.5, fill: "currentColor", strokeWidth: 0 }}
                          className="text-ter"
                          isAnimationActive={false}
                        />
                        <Line
                          dataKey="projected"
                          type="monotone"
                          stroke="currentColor"
                          strokeWidth={2}
                          strokeDasharray="5 4"
                          dot={false}
                          className="text-ter"
                          isAnimationActive={false}
                        />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Summary blocks + what the AI noticed */}
                <div className="flex flex-col justify-between gap-5">
                  <div className="flex flex-col gap-2.5">
                    <div className="flex items-center justify-between gap-3 rounded-md bg-sub p-3.5">
                      <span className="text-body-md text-on-sub-muted">Likely to buy in the next 14 days</span>
                      <span className="shrink-0 text-title-md tabular-nums text-ter">
                        {metrics.likelyCount} leads
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3 rounded-md bg-sub p-3.5">
                      <span className="text-body-md text-on-sub-muted">Estimated revenue</span>
                      <span className="shrink-0 text-title-md tabular-nums text-ter">
                        {formatMoney(metrics.revenue)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3 rounded-md bg-sub p-3.5">
                      <span className="text-body-md text-on-sub-muted">Top opportunity</span>
                      <span className="text-right text-label-lg text-ter">
                        {metrics.topOpportunity.name} · {metrics.topOpportunity.hot} hot
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2.5">
                    <p className="text-label-sm text-muted">What the AI noticed</p>
                    <ul className="flex flex-col gap-2 text-body-md text-ter">
                      <li className="flex items-start gap-2">
                        <ShoppingCart size={16} className="mt-0.5 shrink-0 text-on-sub-muted" aria-hidden="true" />
                        Leads who add to cart twice in a week convert 3x more
                      </li>
                      <li className="flex items-start gap-2">
                        <Heart size={16} className="mt-0.5 shrink-0 text-on-sub-muted" aria-hidden="true" />
                        Wishlist items with a price drop get more attention
                      </li>
                      <li className="flex items-start gap-2">
                        <Eye size={16} className="mt-0.5 shrink-0 text-on-sub-muted" aria-hidden="true" />
                        Most hot leads viewed a product in the last 48 hours
                      </li>
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleOpenCampaign("hot")}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-ter px-5 py-2.5 text-label-lg text-on-ter transition-colors duration-state-change hover:bg-on-sub-muted"
                  >
                    Contact hot leads
                  </button>
                </div>
              </div>
            </section>

            {/* Funnel + interest by product */}
            <section
              aria-label="Funnel and product interest"
              className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2"
            >
              <div className="flex flex-col justify-between gap-5 rounded-lg border border-border bg-primary p-5 sm:p-6">
                <h2 className="text-title-md text-ter">Lead funnel</h2>
                <div className="flex flex-col gap-4">
                  {funnel.map((step) => (
                    <div key={step.label}>
                      <div className="mb-1.5 flex items-center justify-between text-body-md">
                        <span className="font-medium text-ter">{step.label}</span>
                        <span className="tabular-nums text-on-sub-muted">
                          <span className="font-medium text-ter">{step.count.toLocaleString("en-US")}</span> ·{" "}
                          {step.percent}%
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-sub">
                        <div
                          className="h-full rounded-full bg-ter transition-all duration-surface-enter"
                          style={{ width: `${step.width}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col justify-between gap-5 rounded-lg border border-border bg-primary p-5 sm:p-6">
                <h2 className="text-title-md text-ter">Interest by product</h2>
                <div className="flex flex-col gap-3.5">
                  {metrics.interest.map((product) => {
                    const Icon = product.icon;

                    return (
                      <div key={product.id} className="flex items-center gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-sub text-on-sub-muted">
                          <Icon size={16} aria-hidden="true" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="mb-1 flex items-center justify-between text-body-md">
                            <span className="truncate text-ter">{product.name}</span>
                            <span className="ml-2 font-medium tabular-nums text-ter">{product.count}</span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-sub">
                            <div
                              className="h-full rounded-full bg-ter transition-all duration-surface-enter"
                              style={{
                                width: `${(product.count / metrics.interest[0].count) * 100}%`,
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Leads table */}
            <section aria-label="Leads directory" className="flex flex-col gap-4">
              {/* Filters */}
              <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by status">
                  {statusFilters.map((filter) => (
                    <button
                      key={filter.value}
                      type="button"
                      aria-pressed={statusFilter === filter.value}
                      onClick={() => {
                        setStatusFilter(filter.value);
                        setPage(1);
                      }}
                      className={`rounded-full px-3.5 py-1.5 text-label-sm transition-colors duration-state-change ${
                        statusFilter === filter.value
                          ? "bg-ter text-on-ter"
                          : "border border-border bg-primary text-ter hover:bg-hover"
                      }`}
                    >
                      {filter.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:flex xl:flex-wrap xl:items-center">
                  <div className="relative sm:col-span-2 xl:w-[200px]">
                    <label htmlFor="leads-search" className="sr-only">
                      Search leads
                    </label>
                    <Search
                      size={16}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                      aria-hidden="true"
                    />
                    <input
                      id="leads-search"
                      type="search"
                      value={search}
                      onChange={(e) => {
                        setSearch(e.target.value);
                        setPage(1);
                      }}
                      placeholder="Search leads..."
                      className="w-full rounded-lg border border-border bg-primary py-2 pl-9 pr-3 text-body-md text-ter placeholder:text-muted focus:border-ter focus:outline-none"
                    />
                  </div>

                  <select
                    aria-label="Filter by product"
                    value={productFilter}
                    onChange={(e) => {
                      setProductFilter(e.target.value);
                      setPage(1);
                    }}
                    className="rounded-lg border border-border bg-primary px-3 py-2 text-body-md text-ter focus:border-ter focus:outline-none"
                  >
                    <option value="all">Product: All</option>
                    {products.map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.name}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Filter by score"
                    value={scoreFilter}
                    onChange={(e) => {
                      setScoreFilter(e.target.value as ScoreFilter);
                      setPage(1);
                    }}
                    className="rounded-lg border border-border bg-primary px-3 py-2 text-body-md text-ter focus:border-ter focus:outline-none"
                  >
                    <option value="all">Score: All</option>
                    <option value="hot">Hot (70%+)</option>
                    <option value="warm">Warm (40–69%)</option>
                    <option value="cold">Cold (below 40%)</option>
                  </select>

                  <select
                    aria-label="Sort leads"
                    value={sortBy}
                    onChange={(e) => {
                      setSortBy(e.target.value as SortOption);
                      setPage(1);
                    }}
                    className="rounded-lg border border-border bg-primary px-3 py-2 text-body-md text-ter focus:border-ter focus:outline-none sm:col-span-2 xl:col-span-1"
                  >
                    <option value="score">Sort: Score high to low</option>
                    <option value="recent">Sort: Recent activity</option>
                  </select>
                </div>
              </div>

              {/* Bulk action bar */}
              {selectedIds.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-primary px-4 py-2.5">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-body-md font-medium tabular-nums text-ter">
                      {selectedIds.length} selected
                    </span>
                    {allPageSelected && filteredLeads.length > pageLeads.length && (
                      <button
                        type="button"
                        onClick={() => setSelectedIds(filteredLeads.map((lead) => lead.id))}
                        className="text-label-sm text-on-sub-muted underline hover:text-ter"
                      >
                        Select all {filteredLeads.length} leads
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenCampaign("selected")}
                      className="inline-flex items-center gap-1.5 rounded-full bg-ter px-3.5 py-1.5 text-label-sm text-on-ter transition-colors duration-state-change hover:bg-on-sub-muted"
                    >
                      <Megaphone size={14} aria-hidden="true" />
                      Create campaign
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedIds([])}
                      className="rounded-full px-3 py-1.5 text-label-sm text-on-sub-muted transition-colors duration-state-change hover:text-ter"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              )}

              <div className="overflow-hidden rounded-lg border border-border bg-primary">
                {/* Desktop and tablet: table */}
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full min-w-[640px] border-collapse text-left">
                    <thead>
                      <tr className="border-b border-border text-label-sm text-muted">
                        <th className="w-10 py-3.5 pl-4 pr-2">
                          <input
                            type="checkbox"
                            aria-label="Select all leads on this page"
                            checked={allPageSelected}
                            onChange={handleTogglePage}
                            className="h-4 w-4 rounded border-border accent-ter"
                          />
                        </th>
                        <th className="px-3 py-3.5 font-medium">Lead</th>
                        <th className="px-3 py-3.5 font-medium">Interested in</th>
                        <th className="hidden px-3 py-3.5 font-medium lg:table-cell">Signals</th>
                        <th className="px-3 py-3.5 font-medium">Score</th>
                        <th className="hidden px-3 py-3.5 font-medium xl:table-cell">Why</th>
                        <th className="px-3 py-3.5 font-medium">Status</th>
                        <th className="hidden px-3 py-3.5 font-medium lg:table-cell">Last activity</th>
                        <th className="py-3.5 pl-3 pr-4 text-right font-medium">
                          <span className="sr-only">Actions</span>
                        </th>
                      </tr>
                    </thead>

                    <tbody className="text-body-md">
                      {pageLeads.map((lead) => {
                        const product = productMap[lead.productId];
                        const ProductIcon = product.icon;
                        const tier = getTier(lead.score);
                        const isSelected = selectedIds.includes(lead.id);

                        return (
                          // This could be a component: LeadRow
                          <tr
                            key={lead.id}
                            onClick={() => setActiveLeadId(lead.id)}
                            className={`cursor-pointer border-t border-border transition-colors duration-state-change first:border-t-0 hover:bg-sub ${
                              isSelected ? "bg-sub" : ""
                            }`}
                          >
                            <td className="py-3.5 pl-4 pr-2" onClick={(e) => e.stopPropagation()}>
                              <input
                                type="checkbox"
                                aria-label={`Select ${lead.name}`}
                                checked={isSelected}
                                onChange={() => handleToggleLead(lead.id)}
                                className="h-4 w-4 rounded border-border accent-ter"
                              />
                            </td>

                            <td className="px-3 py-3.5">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveLeadId(lead.id);
                                }}
                                className="flex items-center gap-2.5 text-left"
                              >
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-primary text-label-sm text-ter">
                                  {lead.name
                                    .split(" ")
                                    .map((word) => word[0])
                                    .join("")
                                    .replace(".", "")}
                                </span>
                                <span>
                                  <span className="block text-body-md font-medium text-ter">{lead.name}</span>
                                  <span className="block text-label-sm text-on-sub-muted">
                                    {lead.customerSince ? `Customer since ${lead.customerSince}` : "New user"}
                                  </span>
                                </span>
                              </button>
                            </td>

                            <td className="px-3 py-3.5">
                              <div className="flex items-center gap-2">
                                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border bg-primary text-on-sub-muted">
                                  <ProductIcon size={15} aria-hidden="true" />
                                </span>
                                <div>
                                  <p className="text-body-md text-ter">{product.name}</p>
                                  {lead.extraProducts > 0 && (
                                    <p className="text-label-sm text-on-sub-muted">
                                      +{lead.extraProducts} more
                                    </p>
                                  )}
                                </div>
                              </div>
                            </td>

                            <td className="hidden px-3 py-3.5 lg:table-cell">
                              <div className="flex flex-wrap items-center gap-1">
                                {lead.inCart && (
                                  <span className="inline-flex items-center gap-1 rounded-full border border-border bg-primary px-2 py-0.5 text-label-sm text-ter">
                                    <ShoppingCart size={12} aria-hidden="true" />
                                    In cart
                                  </span>
                                )}
                                {lead.saved && (
                                  <span className="inline-flex items-center gap-1 rounded-full border border-border bg-primary px-2 py-0.5 text-label-sm text-ter">
                                    <Heart size={12} aria-hidden="true" />
                                    Saved
                                  </span>
                                )}
                                <span className="inline-flex items-center gap-1 rounded-full border border-border bg-primary px-2 py-0.5 text-label-sm tabular-nums text-ter">
                                  <Eye size={12} aria-hidden="true" />
                                  {lead.views}
                                </span>
                              </div>
                            </td>

                            <td className="px-3 py-3.5">
                              <div className="flex items-center gap-2">
                                <div className="h-1.5 w-12 shrink-0 overflow-hidden rounded-full bg-hover">
                                  <div
                                    className={`h-full rounded-full ${tier === "cold" ? "bg-muted" : "bg-ter"}`}
                                    style={{ width: `${lead.score}%` }}
                                  />
                                </div>
                                <span className="text-label-sm font-medium tabular-nums text-ter">
                                  {lead.score}%
                                </span>
                                <span
                                  className={`rounded-full px-2 py-0.5 text-label-sm ${tierStyles[tier].className}`}
                                >
                                  {tierStyles[tier].label}
                                </span>
                              </div>
                            </td>

                            <td className="hidden max-w-[200px] px-3 py-3.5 text-label-sm text-on-sub-muted xl:table-cell">
                              <span className="inline-flex items-start gap-1">
                                <Sparkles size={14} className="mt-0.5 shrink-0 text-ter" aria-hidden="true" />
                                {lead.reason}
                              </span>
                            </td>

                            <td className="px-3 py-3.5">
                              <span
                                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-label-sm ${statusStyles[lead.status].className}`}
                              >
                                {statusStyles[lead.status].label}
                              </span>
                            </td>

                            <td className="hidden px-3 py-3.5 text-label-sm tabular-nums text-on-sub-muted lg:table-cell">
                              {formatRelative(lead.lastActivityMinutes)}
                            </td>

                            <td className="py-3.5 pl-3 pr-4 text-right">
                              <span className="inline-flex items-center gap-1 rounded-full border border-border bg-primary px-3 py-1 text-label-sm text-ter">
                                View
                                <ChevronRight size={14} aria-hidden="true" />
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mobile: one card per lead (this could be a component: LeadCard) */}
                <div className="flex flex-col divide-y divide-border md:hidden">
                  {pageLeads.map((lead) => {
                    const product = productMap[lead.productId];
                    const ProductIcon = product.icon;
                    const tier = getTier(lead.score);
                    const isSelected = selectedIds.includes(lead.id);

                    return (
                      <div
                        key={lead.id}
                        className={`flex items-start gap-3 p-4 ${isSelected ? "bg-sub" : ""}`}
                      >
                        <input
                          type="checkbox"
                          aria-label={`Select ${lead.name}`}
                          checked={isSelected}
                          onChange={() => handleToggleLead(lead.id)}
                          className="mt-1 h-4 w-4 shrink-0 rounded border-border accent-ter"
                        />

                        <button
                          type="button"
                          onClick={() => setActiveLeadId(lead.id)}
                          className="flex min-w-0 flex-1 flex-col gap-2.5 text-left"
                        >
                          <span className="flex items-start justify-between gap-2">
                            <span>
                              <span className="block text-body-md font-medium text-ter">{lead.name}</span>
                              <span className="block text-label-sm text-on-sub-muted">
                                {lead.customerSince ? `Customer since ${lead.customerSince}` : "New user"} ·{" "}
                                {formatRelative(lead.lastActivityMinutes)}
                              </span>
                            </span>
                            <span
                              className={`shrink-0 rounded-full px-2.5 py-0.5 text-label-sm ${statusStyles[lead.status].className}`}
                            >
                              {statusStyles[lead.status].label}
                            </span>
                          </span>

                          <span className="flex items-center gap-2 text-body-md text-ter">
                            <ProductIcon size={15} className="shrink-0 text-on-sub-muted" aria-hidden="true" />
                            <span className="truncate">{product.name}</span>
                            {lead.extraProducts > 0 && (
                              <span className="shrink-0 text-label-sm text-on-sub-muted">
                                +{lead.extraProducts}
                              </span>
                            )}
                          </span>

                          <span className="flex items-center gap-2">
                            <span className="h-1.5 w-20 shrink-0 overflow-hidden rounded-full bg-hover">
                              <span
                                className={`block h-full rounded-full ${tier === "cold" ? "bg-muted" : "bg-ter"}`}
                                style={{ width: `${lead.score}%` }}
                              />
                            </span>
                            <span className="text-label-sm font-medium tabular-nums text-ter">{lead.score}%</span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-label-sm ${tierStyles[tier].className}`}
                            >
                              {tierStyles[tier].label}
                            </span>
                          </span>

                          <span className="inline-flex items-start gap-1 text-label-sm text-on-sub-muted">
                            <Sparkles size={13} className="mt-0.5 shrink-0 text-ter" aria-hidden="true" />
                            {lead.reason}
                          </span>
                        </button>
                      </div>
                    );
                  })}
                </div>

                {/* Empty state */}
                {pageLeads.length === 0 && (
                  <div className="px-6 py-12 text-center">
                    <Search size={24} className="mx-auto mb-3 text-muted" aria-hidden="true" />
                    <p className="text-body-md font-medium text-ter">No leads found</p>
                    <p className="mt-1 text-body-md text-muted">Try changing your search or filters.</p>
                  </div>
                )}

                {/* Pagination */}
                <div className="flex flex-col gap-3 border-t border-border px-4 py-3.5 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <span className="text-label-sm tabular-nums text-muted">
                      Showing {filteredLeads.length === 0 ? 0 : pageStart + 1}–
                      {Math.min(pageStart + pageSize, filteredLeads.length)} of {filteredLeads.length}
                    </span>

                    <div className="flex items-center gap-2">
                      <label htmlFor="page-size" className="text-label-sm text-muted">
                        Rows per page
                      </label>
                      <select
                        id="page-size"
                        value={pageSizeOption}
                        onChange={(e) => {
                          setPageSizeOption(e.target.value);
                          setPage(1);
                        }}
                        className="rounded-lg border border-border bg-primary px-2.5 py-1 text-label-sm text-ter focus:border-ter focus:outline-none"
                      >
                        {pageSizeOptions.map((option) => (
                          <option key={option} value={option}>
                            {option === "custom" ? "Custom" : option}
                          </option>
                        ))}
                      </select>

                      {pageSizeOption === "custom" && (
                        <input
                          type="number"
                          min={1}
                          max={500}
                          value={customPageSize}
                          onChange={(e) => {
                            setCustomPageSize(e.target.value);
                            setPage(1);
                          }}
                          aria-label="Custom rows per page"
                          className="w-20 rounded-lg border border-border bg-primary px-2.5 py-1 text-label-sm tabular-nums text-ter focus:border-ter focus:outline-none"
                        />
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPage(safePage - 1)}
                      disabled={safePage === 1}
                      aria-label="Previous page"
                      className="inline-flex items-center gap-1 rounded-full border border-border bg-primary px-3 py-1.5 text-label-sm text-ter transition-colors duration-state-change hover:bg-hover disabled:cursor-not-allowed disabled:border-transparent disabled:bg-disabled disabled:text-on-sub-muted"
                    >
                      <ChevronLeft size={14} aria-hidden="true" />
                      <span className="hidden sm:inline">Previous</span>
                    </button>

                    {/* Page numbers are hidden on small screens */}
                    <div className="hidden items-center gap-1 sm:flex">
                      {pageNumbers.map((number, index) =>
                        number === "…" ? (
                          <span key={`dots-${index}`} className="px-1.5 text-label-sm text-muted">
                            …
                          </span>
                        ) : (
                          <button
                            key={number}
                            type="button"
                            onClick={() => setPage(number)}
                            aria-current={number === safePage ? "page" : undefined}
                            className={`h-8 min-w-[32px] rounded-full px-2 text-label-sm tabular-nums transition-colors duration-state-change ${
                              number === safePage
                                ? "bg-ter text-on-ter"
                                : "text-ter hover:bg-hover"
                            }`}
                          >
                            {number}
                          </button>
                        ),
                      )}
                    </div>
                    <span className="px-2 text-label-sm tabular-nums text-on-sub-muted sm:hidden">
                      {safePage} / {totalPages}
                    </span>

                    <button
                      type="button"
                      onClick={() => setPage(safePage + 1)}
                      disabled={safePage === totalPages}
                      aria-label="Next page"
                      className="inline-flex items-center gap-1 rounded-full border border-border bg-primary px-3 py-1.5 text-label-sm text-ter transition-colors duration-state-change hover:bg-hover disabled:cursor-not-allowed disabled:border-transparent disabled:bg-disabled disabled:text-on-sub-muted"
                    >
                      <span className="hidden sm:inline">Next</span>
                      <ChevronRight size={14} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}

        {/* ===================================================================== */}
        {/* CAMPAIGNS TAB                                                         */}
        {/* ===================================================================== */}
        {activeTab === "campaigns" && (
          <>
            <section
              aria-label="Campaign summary metrics"
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
            >
              {campaignStats.map((stat) => (
                <div
                  key={stat.label}
                  className="flex flex-col gap-3 rounded-lg border border-border bg-primary p-5"
                >
                  <span className="text-label-sm text-muted">{stat.label}</span>
                  <div>
                    <p className="text-headline-md tabular-nums text-ter">{stat.value}</p>
                    <p className="mt-2 text-label-sm tabular-nums text-muted">{stat.note}</p>
                  </div>
                </div>
              ))}
            </section>

            <section aria-label="Campaign list" className="flex flex-col gap-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="text-title-lg text-ter">All campaigns</h2>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <div className="relative sm:w-[220px]">
                    <label htmlFor="campaign-search" className="sr-only">
                      Search campaigns
                    </label>
                    <Search
                      size={16}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                      aria-hidden="true"
                    />
                    <input
                      id="campaign-search"
                      type="search"
                      value={campaignSearch}
                      onChange={(e) => setCampaignSearch(e.target.value)}
                      placeholder="Search campaigns..."
                      className="w-full rounded-lg border border-border bg-primary py-2 pl-9 pr-3 text-body-md text-ter placeholder:text-muted focus:border-ter focus:outline-none"
                    />
                  </div>

                  <select
                    aria-label="Filter campaigns by status"
                    value={campaignStatusFilter}
                    onChange={(e) => setCampaignStatusFilter(e.target.value)}
                    className="rounded-lg border border-border bg-primary px-3 py-2 text-body-md text-ter focus:border-ter focus:outline-none"
                  >
                    <option value="all">Status: All</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="SCHEDULED">Scheduled</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-4">
                {filteredCampaigns.map((campaign) => {
                  const isExpanded = expandedCampaignId === campaign.id;
                  const ChannelIcon = campaign.channel === "MESSAGE" ? MessageSquare : Bell;
                  const readRate = campaign.sent ? Math.round((campaign.read / campaign.sent) * 100) : 0;
                  const conversionRate = campaign.sent
                    ? ((campaign.converted / campaign.sent) * 100).toFixed(1)
                    : "0.0";

                  return (
                    // This could be a component: CampaignCard
                    <article
                      key={campaign.id}
                      className="flex flex-col gap-4 rounded-lg border border-border bg-primary p-5 sm:p-6"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="flex min-w-0 items-start gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-sub text-ter">
                            <ChannelIcon size={18} aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <h3 className="truncate text-title-md text-ter">{campaign.name}</h3>
                            <p className="text-label-sm text-on-sub-muted">
                              {campaign.channel === "MESSAGE" ? "Message" : "Notification"} ·{" "}
                              {campaign.status === "SCHEDULED" && campaign.scheduledAt
                                ? `Scheduled for ${formatDate(campaign.scheduledAt)}`
                                : `Sent ${formatDate(campaign.date)}`}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-label-sm ${campaignStatusStyles[campaign.status].className}`}
                          >
                            {campaignStatusStyles[campaign.status].label}
                          </span>
                          <button
                            type="button"
                            onClick={() => setExpandedCampaignId(isExpanded ? null : campaign.id)}
                            aria-expanded={isExpanded}
                            className="inline-flex items-center gap-1 rounded-full border border-border bg-primary px-3 py-1 text-label-sm text-ter transition-colors duration-state-change hover:bg-hover"
                          >
                            Details
                            <ChevronDown
                              size={14}
                              className={`transition-transform duration-state-change ${isExpanded ? "rotate-180" : ""}`}
                              aria-hidden="true"
                            />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCampaign(campaign.id)}
                            aria-label={`Delete ${campaign.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-on-sub-muted transition-colors duration-state-change hover:bg-hover hover:text-ter"
                          >
                            <Trash2 size={16} aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        <div className="rounded-md bg-sub p-3">
                          <p className="text-label-sm text-on-sub-muted">Audience</p>
                          <p className="mt-0.5 text-title-md tabular-nums text-ter">{campaign.audienceSize}</p>
                        </div>
                        <div className="rounded-md bg-sub p-3">
                          <p className="text-label-sm text-on-sub-muted">Delivered</p>
                          <p className="mt-0.5 text-title-md tabular-nums text-ter">{campaign.sent}</p>
                        </div>
                        <div className="rounded-md bg-sub p-3">
                          <p className="text-label-sm text-on-sub-muted">Read rate</p>
                          <p className="mt-0.5 text-title-md tabular-nums text-ter">{readRate}%</p>
                        </div>
                        <div className="rounded-md bg-sub p-3">
                          <p className="text-label-sm text-on-sub-muted">Orders</p>
                          <p className="mt-0.5 text-title-md tabular-nums text-ter">{campaign.converted}</p>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="grid grid-cols-1 gap-4 border-t border-border pt-4 md:grid-cols-2">
                          <div className="flex flex-col gap-1.5">
                            <p className="text-label-sm text-muted">Content</p>
                            <p className="text-body-md font-medium text-ter">{campaign.title}</p>
                            <p className="text-body-md leading-relaxed text-on-sub-muted">{campaign.body}</p>
                            {campaign.productId && (
                              <p className="text-label-sm text-muted">
                                Promotes {productMap[campaign.productId].name}
                              </p>
                            )}
                          </div>
                          <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-body-md">
                            <dt className="text-on-sub-muted">Skipped (opt-out or limit)</dt>
                            <dd className="text-right tabular-nums text-ter">{campaign.skipped}</dd>
                            <dt className="text-on-sub-muted">Conversion rate</dt>
                            <dd className="text-right tabular-nums text-ter">{conversionRate}%</dd>
                            <dt className="text-on-sub-muted">Revenue attributed</dt>
                            <dd className="text-right tabular-nums text-ter">{formatMoney(campaign.revenue)}</dd>
                          </dl>
                        </div>
                      )}
                    </article>
                  );
                })}

                {filteredCampaigns.length === 0 && (
                  <div className="rounded-lg border border-border bg-primary px-6 py-12 text-center">
                    <Megaphone size={24} className="mx-auto mb-3 text-muted" aria-hidden="true" />
                    <p className="text-body-md font-medium text-ter">No campaigns found</p>
                    <p className="mt-1 text-body-md text-muted">
                      Create your first campaign to reach your hot leads.
                    </p>
                    <button
                      type="button"
                      onClick={() => handleOpenCampaign("blank")}
                      className="mt-4 inline-flex items-center gap-2 rounded-full bg-ter px-5 py-2.5 text-label-lg text-on-ter transition-colors duration-state-change hover:bg-on-sub-muted"
                    >
                      <Megaphone size={16} aria-hidden="true" />
                      Create campaign
                    </button>
                  </div>
                )}
              </div>
            </section>
          </>
        )}
      </div>

      {/* ===================================================================== */}
      {/* LEAD DETAIL MODAL (this could be a component: LeadDetailModal)        */}
      {/* ===================================================================== */}
      {activeLead && activeProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="lead-modal-title"
          className="fixed inset-0 z-40 flex items-end justify-center sm:items-center sm:p-6"
        >
          <div
            className="absolute inset-0 bg-ter opacity-40"
            onClick={() => setActiveLeadId(null)}
            aria-hidden="true"
          />

          <div className="relative flex h-full w-full flex-col overflow-hidden border-border bg-primary sm:h-auto sm:max-h-[90vh] sm:max-w-4xl sm:rounded-lg sm:border">
            {/* Header */}
            <div className="flex shrink-0 items-start justify-between gap-4 border-b border-border p-4 sm:p-6">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-border bg-sub text-title-md text-ter">
                  {activeLead.name
                    .split(" ")
                    .map((word) => word[0])
                    .join("")
                    .replace(".", "")}
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 id="lead-modal-title" className="truncate text-title-lg text-ter">
                      {activeLead.name}
                    </h2>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-label-sm ${statusStyles[activeLead.status].className}`}
                    >
                      {statusStyles[activeLead.status].label}
                    </span>
                  </div>
                  <p className="text-label-sm text-on-sub-muted">
                    Lead since {activeLead.createdDaysAgo === 0 ? "today" : `${activeLead.createdDaysAgo} days ago`} ·{" "}
                    {activeLead.city}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveLeadId(null)}
                aria-label="Close"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ter transition-colors duration-state-change hover:bg-hover"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6">
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="flex flex-col gap-6">
                  {/* Score */}
                  <div className="flex items-center gap-4 rounded-md bg-sub p-4">
                    <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
                      <svg viewBox="0 0 64 64" className="h-16 w-16 -rotate-90" aria-hidden="true">
                        <circle cx="32" cy="32" r="26" fill="none" strokeWidth="5" className="stroke-border" />
                        <circle
                          cx="32"
                          cy="32"
                          r="26"
                          fill="none"
                          strokeWidth="5"
                          strokeLinecap="round"
                          strokeDasharray="163.36"
                          strokeDashoffset={163.36 * (1 - activeLead.score / 100)}
                          className="stroke-ter"
                        />
                      </svg>
                      <span className="absolute text-label-lg tabular-nums text-ter">{activeLead.score}%</span>
                    </div>
                    <div className="min-w-0">
                      <span
                        className={`inline-block rounded-full px-2 py-0.5 text-label-sm ${tierStyles[activeTier].className}`}
                      >
                        {tierStyles[activeTier].label} lead
                      </span>
                      <p className="mt-1 text-body-md text-ter">
                        {activeTier === "hot"
                          ? "Very likely to buy in the next 14 days"
                          : activeTier === "warm"
                            ? "Could buy soon with a small nudge"
                            : "Unlikely to buy right now"}
                      </p>
                    </div>
                  </div>

                  {/* Why this score */}
                  <div className="flex flex-col gap-3">
                    <h3 className="text-label-lg text-ter">Why this score</h3>
                    <div className="flex flex-col gap-3">
                      {activeFactors.map((factor) => (
                        <div key={factor.label}>
                          <div className="mb-1 flex items-center justify-between gap-2 text-body-md">
                            <span className={factor.positive ? "text-ter" : "text-on-sub-muted"}>
                              {factor.label}
                            </span>
                            <span
                              className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-label-sm ${
                                factor.positive
                                  ? "bg-badge-popular text-on-badge-popular"
                                  : "border border-border bg-sub text-on-sub-muted"
                              }`}
                              aria-label={factor.positive ? "Raises the score" : "Lowers the score"}
                            >
                              {factor.positive ? "+" : "−"}
                            </span>
                          </div>
                          <div className="h-1.5 overflow-hidden rounded-full bg-sub">
                            <div
                              className={`h-full rounded-full ${factor.positive ? "bg-ter" : "bg-muted"}`}
                              style={{ width: `${factor.weight}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Products of interest */}
                  <div className="flex flex-col gap-2.5">
                    <h3 className="text-label-lg text-ter">Products of interest</h3>
                    <div className="flex items-center justify-between gap-2.5 rounded-md border border-border p-2.5">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border bg-sub text-on-sub-muted">
                          <activeProduct.icon size={17} aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-body-md font-medium text-ter">{activeProduct.name}</p>
                          <p className="text-label-sm tabular-nums text-on-sub-muted">
                            {formatMoney(activeProduct.price)}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 flex-wrap justify-end gap-1">
                        {activeLead.inCart && (
                          <span className="rounded-full bg-sub px-2 py-0.5 text-label-sm text-ter">In cart</span>
                        )}
                        {activeLead.saved && (
                          <span className="rounded-full bg-sub px-2 py-0.5 text-label-sm text-ter">Saved</span>
                        )}
                        <span className="rounded-full bg-sub px-2 py-0.5 text-label-sm tabular-nums text-ter">
                          {activeLead.views} views
                        </span>
                      </div>
                    </div>
                    {activeLead.extraProducts > 0 && (
                      <p className="text-label-sm text-on-sub-muted">
                        +{activeLead.extraProducts} more {activeLead.extraProducts === 1 ? "product" : "products"} viewed
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-6">
                  {/* Why the AI ranks it this way */}
                  <div className="flex items-start gap-2 rounded-md border border-border p-3.5">
                    <Sparkles size={16} className="mt-0.5 shrink-0 text-ter" aria-hidden="true" />
                    <div>
                      <p className="text-label-sm text-muted">AI summary</p>
                      <p className="text-body-md text-ter">{activeLead.reason}</p>
                    </div>
                  </div>

                  {/* Activity timeline */}
                  <div className="flex flex-col gap-3">
                    <h3 className="text-label-lg text-ter">Recent activity</h3>
                    <ul className="flex flex-col gap-2.5 text-body-md">
                      {activeTimeline.map((event, index) => (
                        <li key={event.label} className="flex items-start justify-between gap-2">
                          <span className="flex items-center gap-2 text-ter">
                            <span
                              className={`h-1.5 w-1.5 shrink-0 rounded-full ${index === 0 ? "bg-ter" : "bg-muted"}`}
                            />
                            {event.label}
                          </span>
                          <span className="shrink-0 text-label-sm tabular-nums text-on-sub-muted">
                            {formatRelative(event.minutes)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Campaigns received */}
                  <div className="flex flex-col gap-3">
                    <h3 className="text-label-lg text-ter">Campaigns received</h3>
                    {activeLead.recentCampaigns === 0 ? (
                      <p className="text-body-md text-on-sub-muted">
                        This lead has not received any campaign yet.
                      </p>
                    ) : (
                      <ul className="flex flex-col gap-2">
                        {campaigns
                          .filter((campaign) => campaign.status === "COMPLETED")
                          .slice(0, activeLead.recentCampaigns)
                          .map((campaign) => (
                            <li
                              key={campaign.id}
                              className="flex items-center justify-between gap-2 rounded-md bg-sub px-3 py-2 text-body-md"
                            >
                              <span className="truncate text-ter">{campaign.name}</span>
                              <span className="shrink-0 text-label-sm text-on-sub-muted">
                                {formatDate(campaign.date)}
                              </span>
                            </li>
                          ))}
                      </ul>
                    )}
                    {activeLead.optedOut && (
                      <p className="rounded-md bg-badge-limited px-3 py-2 text-label-sm text-on-badge-limited">
                        This user turned off promotions. They will not receive campaigns.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Footer actions */}
            <div className="flex shrink-0 flex-col gap-2 border-t border-border p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div className="flex flex-wrap items-center gap-2">
                {activeLead.status === "NEW" && (
                  <button
                    type="button"
                    onClick={() =>
                      handleChangeStatus(activeLead.id, "CONTACTED", `${activeLead.name} was marked as contacted.`)
                    }
                    className="inline-flex items-center gap-1.5 rounded-full border border-border bg-primary px-4 py-2 text-label-lg text-ter transition-colors duration-state-change hover:bg-hover"
                  >
                    <Check size={16} aria-hidden="true" />
                    Mark as contacted
                  </button>
                )}
                {activeLead.status !== "DISCARDED" && activeLead.status !== "CONVERTED" && (
                  <button
                    type="button"
                    onClick={() =>
                      handleChangeStatus(activeLead.id, "DISCARDED", `${activeLead.name} was discarded.`)
                    }
                    className="rounded-full px-4 py-2 text-label-lg text-on-sub-muted transition-colors duration-state-change hover:bg-hover hover:text-ter"
                  >
                    Discard lead
                  </button>
                )}
                {activeLead.status === "DISCARDED" && (
                  <button
                    type="button"
                    onClick={() =>
                      handleChangeStatus(activeLead.id, "NEW", `${activeLead.name} was restored.`)
                    }
                    className="rounded-full border border-border bg-primary px-4 py-2 text-label-lg text-ter transition-colors duration-state-change hover:bg-hover"
                  >
                    Restore lead
                  </button>
                )}
              </div>

              <button
                type="button"
                disabled={activeLead.optedOut}
                onClick={() => handleOpenCampaign("lead", activeLead.id)}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-ter px-5 py-2.5 text-label-lg text-on-ter transition-colors duration-state-change hover:bg-on-sub-muted disabled:cursor-not-allowed disabled:bg-disabled disabled:text-on-sub-muted"
              >
                <Megaphone size={16} aria-hidden="true" />
                Create campaign for this lead
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* CREATE CAMPAIGN MODAL (this could be a component: CampaignModal)      */}
      {/* ===================================================================== */}
      {isCampaignOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="campaign-modal-title"
          className="fixed inset-0 z-40 flex items-end justify-center sm:items-center sm:p-6"
        >
          <div
            className="absolute inset-0 bg-ter opacity-40"
            onClick={() => {
              setIsCampaignOpen(false);
              setSendPhase("idle");
            }}
            aria-hidden="true"
          />

          <div className="relative flex h-full w-full flex-col overflow-hidden border-border bg-primary sm:h-auto sm:max-h-[92vh] sm:max-w-5xl sm:rounded-lg sm:border">
            {/* Header */}
            <div className="flex shrink-0 items-start justify-between gap-4 border-b border-border p-4 sm:p-6">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ter text-on-ter">
                  <Megaphone size={18} aria-hidden="true" />
                </span>
                <div>
                  <h2 id="campaign-modal-title" className="text-title-lg text-ter">
                    Create campaign
                  </h2>
                  <p className="text-body-md text-muted">
                    Reach your leads inside the platform with a message or a notification.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsCampaignOpen(false);
                  setSendPhase("idle");
                }}
                aria-label="Close"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ter transition-colors duration-state-change hover:bg-hover"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            {/* Sending / done state: the modal stays open when the send finishes */}
            {sendPhase !== "idle" && sendSummary && (
              <div className="flex flex-1 flex-col items-center justify-center gap-6 overflow-y-auto p-6 text-center sm:p-10">
                {sendPhase === "sending" && (
                  <div className="flex w-full max-w-md flex-col items-center gap-5" role="status">
                    <Loader2 size={32} className="animate-spin text-ter" aria-hidden="true" />
                    <div>
                      <h3 className="text-title-lg text-ter">Sending campaign</h3>
                      <p className="mt-1 text-body-md text-on-sub-muted">
                        {sendProgress < sendSummary.total * 0.2
                          ? "Preparing your audience..."
                          : sendProgress < sendSummary.total * 0.5
                            ? "Applying opt-outs and frequency limits..."
                            : "Delivering to your leads..."}
                      </p>
                    </div>
                    <div className="w-full">
                      <div
                        className="h-2.5 w-full overflow-hidden rounded-full bg-sub"
                        role="progressbar"
                        aria-valuemin={0}
                        aria-valuemax={sendSummary.total}
                        aria-valuenow={sendProgress}
                      >
                        <div
                          className="h-full rounded-full bg-ter transition-all duration-state-change"
                          style={{ width: `${(sendProgress / sendSummary.total) * 100}%` }}
                        />
                      </div>
                      <p className="mt-2 text-label-sm tabular-nums text-on-sub-muted">
                        {sendProgress} of {sendSummary.total} leads processed
                      </p>
                    </div>
                  </div>
                )}

                {sendPhase === "done" && (
                  <div className="flex w-full max-w-lg flex-col items-center gap-5">
                    <span className="flex h-14 w-14 items-center justify-center rounded-full bg-badge-popular text-on-badge-popular">
                      <CheckCircle2 size={28} aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-title-lg text-ter">
                        {sendSummary.scheduledAt ? "Campaign scheduled" : "Campaign sent"}
                      </h3>
                      <p className="mt-1 text-body-md text-on-sub-muted">
                        {sendSummary.scheduledAt
                          ? `"${sendSummary.name}" will be delivered on ${formatDate(sendSummary.scheduledAt)}.`
                          : `"${sendSummary.name}" was delivered to your leads.`}
                      </p>
                    </div>

                    <div className="grid w-full grid-cols-3 gap-3">
                      <div className="rounded-md bg-sub p-3">
                        <p className="text-label-sm text-on-sub-muted">
                          {sendSummary.scheduledAt ? "Will receive" : "Delivered"}
                        </p>
                        <p className="mt-0.5 text-title-lg tabular-nums text-ter">{sendSummary.sent}</p>
                      </div>
                      <div className="rounded-md bg-sub p-3">
                        <p className="text-label-sm text-on-sub-muted">Opted out</p>
                        <p className="mt-0.5 text-title-lg tabular-nums text-ter">{sendSummary.optedOut}</p>
                      </div>
                      <div className="rounded-md bg-sub p-3">
                        <p className="text-label-sm text-on-sub-muted">Limit reached</p>
                        <p className="mt-0.5 text-title-lg tabular-nums text-ter">{sendSummary.capped}</p>
                      </div>
                    </div>

                    <p className="text-label-sm text-muted">
                      Users who turned off promotions or already received 2 campaigns this week are skipped
                      automatically.
                    </p>

                    <div className="flex w-full flex-col gap-2 sm:flex-row sm:justify-center">
                      <button
                        type="button"
                        onClick={() => {
                          setIsCampaignOpen(false);
                          setSendPhase("idle");
                          setActiveTab("campaigns");
                        }}
                        className="inline-flex items-center justify-center rounded-full bg-ter px-5 py-2.5 text-label-lg text-on-ter transition-colors duration-state-change hover:bg-on-sub-muted"
                      >
                        View campaigns
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenCampaign("blank")}
                        className="inline-flex items-center justify-center rounded-full border border-border bg-primary px-5 py-2.5 text-label-lg text-ter transition-colors duration-state-change hover:bg-hover"
                      >
                        Create another
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Form */}
            {sendPhase === "idle" && (
              <>
                <div className="flex-1 overflow-y-auto p-4 sm:p-6">
                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_340px]">
                    {/* Left: content */}
                    <div className="flex min-w-0 flex-col gap-5">
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="campaign-name" className="text-label-lg text-ter">
                          Campaign name
                        </label>
                        <input
                          id="campaign-name"
                          type="text"
                          value={campaignForm.name}
                          onChange={(e) => setCampaignForm((c) => ({ ...c, name: e.target.value }))}
                          placeholder="e.g. Weekend deal"
                          maxLength={80}
                          className="w-full rounded-lg border border-border bg-primary px-3.5 py-2 text-body-md text-ter placeholder:text-muted focus:border-ter focus:outline-none"
                        />
                        <p className="text-label-sm text-muted">Only you and your team see this name.</p>
                      </div>

                      <fieldset className="flex flex-col gap-2">
                        <legend className="mb-1 text-label-lg text-ter">Channel</legend>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <button
                            type="button"
                            aria-pressed={campaignForm.channel === "MESSAGE"}
                            onClick={() => setCampaignForm((c) => ({ ...c, channel: "MESSAGE" }))}
                            className={`flex items-start gap-3 rounded-md border p-3.5 text-left transition-colors duration-state-change ${
                              campaignForm.channel === "MESSAGE"
                                ? "border-ter bg-sub"
                                : "border-border bg-primary hover:bg-sub"
                            }`}
                          >
                            <MessageSquare size={18} className="mt-0.5 shrink-0 text-ter" aria-hidden="true" />
                            <span>
                              <span className="block text-body-md font-medium text-ter">Message</span>
                              <span className="block text-label-sm text-on-sub-muted">
                                Arrives in the buyer–seller chat
                              </span>
                            </span>
                          </button>
                          <button
                            type="button"
                            aria-pressed={campaignForm.channel === "NOTIFICATION"}
                            onClick={() => setCampaignForm((c) => ({ ...c, channel: "NOTIFICATION" }))}
                            className={`flex items-start gap-3 rounded-md border p-3.5 text-left transition-colors duration-state-change ${
                              campaignForm.channel === "NOTIFICATION"
                                ? "border-ter bg-sub"
                                : "border-border bg-primary hover:bg-sub"
                            }`}
                          >
                            <Bell size={18} className="mt-0.5 shrink-0 text-ter" aria-hidden="true" />
                            <span>
                              <span className="block text-body-md font-medium text-ter">Notification</span>
                              <span className="block text-label-sm text-on-sub-muted">
                                Shows in the user&apos;s notifications
                              </span>
                            </span>
                          </button>
                        </div>
                      </fieldset>

                      <div className="flex flex-col gap-2">
                        <p className="text-label-lg text-ter">Start from a template</p>
                        <div className="flex flex-wrap gap-2">
                          {campaignTemplates.map((template) => (
                            <button
                              key={template.label}
                              type="button"
                              onClick={() =>
                                setCampaignForm((c) => ({
                                  ...c,
                                  title: template.title,
                                  body: template.body,
                                }))
                              }
                              className="rounded-full border border-border bg-primary px-3.5 py-1.5 text-label-sm text-ter transition-colors duration-state-change hover:bg-hover"
                            >
                              {template.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between">
                          <label htmlFor="campaign-title" className="text-label-lg text-ter">
                            Title
                          </label>
                          <span className="text-label-sm tabular-nums text-muted">
                            {campaignForm.title.length}/60
                          </span>
                        </div>
                        <input
                          id="campaign-title"
                          type="text"
                          value={campaignForm.title}
                          onChange={(e) => setCampaignForm((c) => ({ ...c, title: e.target.value }))}
                          placeholder="Price drop on {{product}}"
                          maxLength={60}
                          className="w-full rounded-lg border border-border bg-primary px-3.5 py-2 text-body-md text-ter placeholder:text-muted focus:border-ter focus:outline-none"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between">
                          <label htmlFor="campaign-body" className="text-label-lg text-ter">
                            Message
                          </label>
                          <span className="text-label-sm tabular-nums text-muted">
                            {campaignForm.body.length}/240
                          </span>
                        </div>
                        <textarea
                          id="campaign-body"
                          rows={4}
                          value={campaignForm.body}
                          onChange={(e) => setCampaignForm((c) => ({ ...c, body: e.target.value }))}
                          placeholder="Hi {{first_name}}, ..."
                          maxLength={240}
                          className="w-full resize-none rounded-lg border border-border bg-primary px-3.5 py-2 text-body-md text-ter placeholder:text-muted focus:border-ter focus:outline-none"
                        />
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-label-sm text-muted">Insert:</span>
                          <button
                            type="button"
                            onClick={() =>
                              setCampaignForm((c) => ({ ...c, body: `${c.body}{{first_name}}`.slice(0, 240) }))
                            }
                            className="rounded-full bg-sub px-2.5 py-0.5 text-label-sm text-ter transition-colors duration-state-change hover:bg-hover"
                          >
                            {"{{first_name}}"}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setCampaignForm((c) => ({ ...c, body: `${c.body}{{product}}`.slice(0, 240) }))
                            }
                            className="rounded-full bg-sub px-2.5 py-0.5 text-label-sm text-ter transition-colors duration-state-change hover:bg-hover"
                          >
                            {"{{product}}"}
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="campaign-product" className="text-label-lg text-ter">
                          Promoted product
                        </label>
                        <select
                          id="campaign-product"
                          value={campaignForm.productId}
                          onChange={(e) => setCampaignForm((c) => ({ ...c, productId: e.target.value }))}
                          className="w-full rounded-lg border border-border bg-primary px-3.5 py-2 text-body-md text-ter focus:border-ter focus:outline-none"
                        >
                          <option value="none">No product (general campaign)</option>
                          {products.map((product) => (
                            <option key={product.id} value={product.id}>
                              {product.name}
                            </option>
                          ))}
                        </select>
                        <p className="text-label-sm text-muted">
                          Adds a link to the product page inside the campaign.
                        </p>
                      </div>
                    </div>

                    {/* Right: audience, delivery and preview */}
                    <div className="flex min-w-0 flex-col gap-5">
                      {/* Audience */}
                      <div className="flex flex-col gap-4 rounded-md border border-border p-4">
                        <h3 className="text-label-lg text-ter">Audience</h3>

                        {campaignLeadIds.length > 0 && (
                          <div className="flex flex-col gap-2 rounded-md bg-sub p-3">
                            <p className="text-body-md text-ter">
                              {campaignForm.audienceMode === "selected"
                                ? `${campaignLeadIds.length} selected ${campaignLeadIds.length === 1 ? "lead" : "leads"}`
                                : "Using audience filters"}
                            </p>
                            <button
                              type="button"
                              onClick={() =>
                                setCampaignForm((c) => ({
                                  ...c,
                                  audienceMode: c.audienceMode === "selected" ? "filters" : "selected",
                                }))
                              }
                              className="self-start text-label-sm text-on-sub-muted underline hover:text-ter"
                            >
                              {campaignForm.audienceMode === "selected"
                                ? "Use filters instead"
                                : `Use the ${campaignLeadIds.length} selected ${campaignLeadIds.length === 1 ? "lead" : "leads"}`}
                            </button>
                          </div>
                        )}

                        {campaignForm.audienceMode === "filters" && (
                          <>
                            <div className="flex flex-col gap-1.5">
                              <div className="flex items-center justify-between">
                                <label htmlFor="campaign-score" className="text-body-md text-ter">
                                  Minimum score
                                </label>
                                <span className="text-label-lg tabular-nums text-ter">
                                  {campaignForm.minScore}%
                                </span>
                              </div>
                              <input
                                id="campaign-score"
                                type="range"
                                min={0}
                                max={95}
                                step={5}
                                value={campaignForm.minScore}
                                onChange={(e) =>
                                  setCampaignForm((c) => ({ ...c, minScore: Number(e.target.value) }))
                                }
                                className="w-full accent-ter"
                              />
                            </div>

                            <fieldset className="flex flex-col gap-2">
                              <legend className="mb-1 text-body-md text-ter">Lead status</legend>
                              {(["NEW", "CONTACTED", "LOST"] as LeadStatus[]).map((status) => (
                                <label key={status} className="flex items-center gap-2 text-body-md text-ter">
                                  <input
                                    type="checkbox"
                                    checked={campaignForm.statuses.includes(status)}
                                    onChange={() =>
                                      setCampaignForm((c) => ({
                                        ...c,
                                        statuses: c.statuses.includes(status)
                                          ? c.statuses.filter((item) => item !== status)
                                          : [...c.statuses, status],
                                      }))
                                    }
                                    className="h-4 w-4 rounded border-border accent-ter"
                                  />
                                  {statusStyles[status].label}
                                </label>
                              ))}
                            </fieldset>

                            <div className="flex flex-col gap-1.5">
                              <label htmlFor="campaign-audience-product" className="text-body-md text-ter">
                                Interested in
                              </label>
                              <select
                                id="campaign-audience-product"
                                value={campaignForm.audienceProductId}
                                onChange={(e) =>
                                  setCampaignForm((c) => ({ ...c, audienceProductId: e.target.value }))
                                }
                                className="w-full rounded-lg border border-border bg-primary px-3 py-2 text-body-md text-ter focus:border-ter focus:outline-none"
                              >
                                <option value="all">Any product</option>
                                {products.map((product) => (
                                  <option key={product.id} value={product.id}>
                                    {product.name}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div className="flex flex-col gap-1.5">
                              <label htmlFor="campaign-signal" className="text-body-md text-ter">
                                Behavior
                              </label>
                              <select
                                id="campaign-signal"
                                value={campaignForm.signal}
                                onChange={(e) =>
                                  setCampaignForm((c) => ({
                                    ...c,
                                    signal: e.target.value as CampaignForm["signal"],
                                  }))
                                }
                                className="w-full rounded-lg border border-border bg-primary px-3 py-2 text-body-md text-ter focus:border-ter focus:outline-none"
                              >
                                <option value="any">Any activity</option>
                                <option value="cart">Has it in cart</option>
                                <option value="wishlist">Saved to wishlist</option>
                              </select>
                            </div>
                          </>
                        )}

                        {/* Live estimate */}
                        <div className="rounded-md bg-sub p-3" role="status">
                          <p className="text-label-sm text-on-sub-muted">Estimated recipients</p>
                          <p className="text-headline-md tabular-nums text-ter">{audience.sendable}</p>
                          <p className="text-label-sm tabular-nums text-on-sub-muted">
                            {audience.total} matching · {audience.optedOut} opted out · {audience.capped} over
                            the frequency limit
                          </p>
                        </div>
                      </div>

                      {/* Delivery */}
                      <fieldset className="flex flex-col gap-3 rounded-md border border-border p-4">
                        <legend className="sr-only">Delivery</legend>
                        <h3 className="text-label-lg text-ter">Delivery</h3>
                        <label className="flex items-center gap-2 text-body-md text-ter">
                          <input
                            type="radio"
                            name="schedule"
                            checked={campaignForm.schedule === "now"}
                            onChange={() => setCampaignForm((c) => ({ ...c, schedule: "now" }))}
                            className="h-4 w-4 accent-ter"
                          />
                          Send now
                        </label>
                        <label className="flex items-center gap-2 text-body-md text-ter">
                          <input
                            type="radio"
                            name="schedule"
                            checked={campaignForm.schedule === "later"}
                            onChange={() => setCampaignForm((c) => ({ ...c, schedule: "later" }))}
                            className="h-4 w-4 accent-ter"
                          />
                          Schedule for later
                        </label>
                        {campaignForm.schedule === "later" && (
                          <input
                            type="datetime-local"
                            aria-label="Schedule date and time"
                            value={campaignForm.scheduledAt}
                            onChange={(e) => setCampaignForm((c) => ({ ...c, scheduledAt: e.target.value }))}
                            className="w-full rounded-lg border border-border bg-primary px-3 py-2 text-body-md text-ter focus:border-ter focus:outline-none"
                          />
                        )}
                      </fieldset>

                      {/* Preview */}
                      <div className="flex flex-col gap-2.5 rounded-md border border-border p-4">
                        <h3 className="text-label-lg text-ter">Preview</h3>

                        {campaignForm.channel === "NOTIFICATION" ? (
                          <div className="flex items-start gap-3 rounded-md bg-sub p-3">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ter text-on-ter">
                              <Bell size={15} aria-hidden="true" />
                            </span>
                            <div className="min-w-0">
                              <p className="text-body-md font-medium text-ter">
                                {previewTitle || "Notification title"}
                              </p>
                              <p className="break-words text-label-sm text-on-sub-muted">
                                {previewBody || "Your message will appear here."}
                              </p>
                              <p className="mt-1 text-label-sm text-muted">Studio Shop · now</p>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col gap-1.5 rounded-md bg-sub p-3">
                            <p className="text-label-sm text-muted">Studio Shop</p>
                            <div className="max-w-[90%] rounded-md border border-border bg-primary p-3">
                              <p className="text-body-md font-medium text-ter">
                                {previewTitle || "Message title"}
                              </p>
                              <p className="break-words text-label-sm text-on-sub-muted">
                                {previewBody || "Your message will appear here."}
                              </p>
                            </div>
                          </div>
                        )}
                        <p className="text-label-sm text-muted">Sample data: Ana, {previewProduct}.</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="flex shrink-0 flex-col gap-3 border-t border-border p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                  <p className="text-label-sm text-on-sub-muted" role="status">
                    {campaignIssue ??
                      `Ready to ${campaignForm.schedule === "later" ? "schedule for" : "send to"} ${audience.sendable} ${
                        audience.sendable === 1 ? "lead" : "leads"
                      }.`}
                  </p>
                  <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
                    <button
                      type="button"
                      onClick={() => {
                        setIsCampaignOpen(false);
                        setSendPhase("idle");
                      }}
                      className="inline-flex items-center justify-center rounded-full border border-border bg-primary px-5 py-2.5 text-label-lg text-ter transition-colors duration-state-change hover:bg-hover"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleSendCampaign}
                      disabled={campaignIssue !== null}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-ter px-5 py-2.5 text-label-lg text-on-ter transition-colors duration-state-change hover:bg-on-sub-muted disabled:cursor-not-allowed disabled:bg-disabled disabled:text-on-sub-muted"
                    >
                      <Megaphone size={16} aria-hidden="true" />
                      {campaignForm.schedule === "later" ? "Schedule campaign" : "Send campaign"}
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
}