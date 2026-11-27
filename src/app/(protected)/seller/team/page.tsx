"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ChevronDown,
  MoreHorizontal,
  Package,
  Search,
  UserPlus,
  Users,
  X,
  Zap,
} from "lucide-react";

/* -------------------------------------------------------------------------- */
/* Types (these match the backend enums: OrganizationRole, MemberStatus)      */
/* -------------------------------------------------------------------------- */

type MemberRole = "OWNER" | "MODERATOR";
type MemberStatus = "ACTIVE" | "SUSPENDED" | "REMOVED";
type RoleFilter = "all" | "OWNER" | "MODERATOR" | "SUSPENDED";
type ChartPeriod = "month" | "week";

interface Member {
  id: string;
  name: string;
  email: string;
  role: MemberRole;
  status: MemberStatus;
  ordersMonth: number;
  ordersWeek: number;
  avgFulfillmentDays: number | null;
  lastActive: string;
}

interface Invitation {
  id: string;
  email: string;
  role: "MODERATOR";
  invitedBy: string;
  sentAt: string; // YYYY-MM-DD
  expiresAt: string; // YYYY-MM-DD
}

/* -------------------------------------------------------------------------- */
/* Simulated data (replace with API calls later)                              */
/* -------------------------------------------------------------------------- */

// Id of the logged user. In the real app this comes from the auth session.
const CURRENT_USER_ID = "m1";

// Fixed "today" so the simulated data is stable. Replace with new Date() when connected to the API.
const TODAY = new Date("2026-11-26T12:00:00");
const TODAY_ISO = "2026-11-26";
const DAY_MS = 86_400_000;
const INVITATION_VALID_DAYS = 7;

const initialMembers: Member[] = [
  {
    id: "m1",
    name: "Camila Reyes",
    email: "camila.reyes@studioshop.co",
    role: "OWNER",
    status: "ACTIVE",
    ordersMonth: 41,
    ordersWeek: 11,
    avgFulfillmentDays: 1.2,
    lastActive: "Online now",
  },
  {
    id: "m2",
    name: "Diego Salgado",
    email: "diego.salgado@studioshop.co",
    role: "MODERATOR",
    status: "ACTIVE",
    ordersMonth: 38,
    ordersWeek: 10,
    avgFulfillmentDays: 1.5,
    lastActive: "2h ago",
  },
  {
    id: "m3",
    name: "Valeria Ortiz",
    email: "valeria.ortiz@studioshop.co",
    role: "MODERATOR",
    status: "ACTIVE",
    ordersMonth: 29,
    ordersWeek: 7,
    avgFulfillmentDays: 1.9,
    lastActive: "5h ago",
  },
  {
    id: "m4",
    name: "Mateo Herrera",
    email: "mateo.herrera@studioshop.co",
    role: "MODERATOR",
    status: "ACTIVE",
    ordersMonth: 22,
    ordersWeek: 5,
    avgFulfillmentDays: 2.4,
    lastActive: "Yesterday",
  },
  {
    id: "m5",
    name: "Renata Cruz",
    email: "renata.cruz@studioshop.co",
    role: "MODERATOR",
    status: "ACTIVE",
    ordersMonth: 18,
    ordersWeek: 4,
    avgFulfillmentDays: 2.1,
    lastActive: "3 days ago",
  },
  {
    id: "m6",
    name: "Jorge Ibarra",
    email: "jorge.ibarra@studioshop.co",
    role: "MODERATOR",
    status: "SUSPENDED",
    ordersMonth: 0,
    ordersWeek: 0,
    avgFulfillmentDays: null,
    lastActive: "3 weeks ago",
  },
];

const initialInvitations: Invitation[] = [
  {
    id: "i1",
    email: "lucia.mendez@email.com",
    role: "MODERATOR",
    invitedBy: "Camila Reyes",
    sentAt: "2026-11-24",
    expiresAt: "2026-12-01",
  },
  {
    id: "i2",
    email: "andres.paz@email.com",
    role: "MODERATOR",
    invitedBy: "Camila Reyes",
    sentAt: "2026-11-21",
    expiresAt: "2026-11-28",
  },
];

// Orders fulfilled per day, last 30 days (oldest first). The sum is 148.
const dailyOrders = [
  3, 4, 2, 5, 4, 3, 6, 5, 4, 3, 5, 6, 4, 5, 3, 5, 6, 4, 3, 5, 6, 7, 5, 8, 6, 7,
  6, 7, 6, 5,
];

// Chart data: the last 7 days go in a separate key so they get a darker color.
const chartData = dailyOrders.map((orders, index) => {
  const day = new Date(
    TODAY.getTime() - (dailyOrders.length - 1 - index) * DAY_MS,
  );
  const isRecent = index >= dailyOrders.length - 7;

  return {
    label: day.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    orders,
    earlier: isRecent ? 0 : orders,
    recent: isRecent ? orders : 0,
  };
});

// Only a few labels on the x-axis to keep it clean.
const chartTicks = [0, 10, 20, dailyOrders.length - 1].map(
  (index) => chartData[index].label,
);

// Orders handled by the team grouped by status (the sum is 148).
const statusBreakdown = [
  { label: "Delivered", count: 95, barClass: "bg-ter" },
  { label: "Shipped", count: 30, barClass: "bg-on-sub-muted" },
  { label: "Packed", count: 16, barClass: "bg-selected" },
  { label: "Received", count: 7, barClass: "bg-hover" },
];

const roleFilters: { value: RoleFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "OWNER", label: "Owner" },
  { value: "MODERATOR", label: "Moderator" },
  { value: "SUSPENDED", label: "Suspended" },
];

const formatDate = (date: string) =>
  new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

/* -------------------------------------------------------------------------- */
/* Page                                                                       */
/* -------------------------------------------------------------------------- */

export default function TeamPage() {
  const [members, setMembers] = useState<Member[]>(initialMembers);
  const [invitations, setInvitations] =
    useState<Invitation[]>(initialInvitations);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [chartPeriod, setChartPeriod] = useState<ChartPeriod>("month");

  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteError, setInviteError] = useState("");
  const [notice, setNotice] = useState("");

  // Removed members are a soft delete in the backend, so they stay in state but are never shown.
  const visibleMembers = members.filter((member) => member.status !== "REMOVED");
  const activeCount = visibleMembers.filter(
    (member) => member.status === "ACTIVE",
  ).length;
  const totalOrdersMonth = visibleMembers.reduce(
    (sum, member) => sum + member.ordersMonth,
    0,
  );
  const topMonthOrders = Math.max(
    ...visibleMembers.map((member) => member.ordersMonth),
    1,
  );
  const totalStatusOrders = statusBreakdown.reduce(
    (sum, item) => sum + item.count,
    0,
  );

  // Member grid: search by name or email + role/status filter.
  const filteredMembers = useMemo(() => {
    const value = search.toLowerCase();

    return members.filter((member) => {
      if (member.status === "REMOVED") return false;

      const matchesSearch =
        member.name.toLowerCase().includes(value) ||
        member.email.toLowerCase().includes(value);

      const matchesFilter =
        roleFilter === "all" ||
        (roleFilter === "SUSPENDED"
          ? member.status === "SUSPENDED"
          : member.role === roleFilter);

      return matchesSearch && matchesFilter;
    });
  }, [members, search, roleFilter]);

  // "Orders handled per member" chart: sorted by orders for the selected period.
  const chartRows = useMemo(() => {
    const rows = members
      .filter((member) => member.status !== "REMOVED")
      .map((member) => ({
        id: member.id,
        name: member.name,
        orders: chartPeriod === "month" ? member.ordersMonth : member.ordersWeek,
      }))
      .sort((a, b) => b.orders - a.orders);

    return { rows, max: Math.max(...rows.map((row) => row.orders), 1) };
  }, [members, chartPeriod]);

  // Top stat cards (this could be a component).
  const stats = [
    {
      label: "Total team",
      icon: Users,
      value: String(visibleMembers.length),
      suffix: "members",
      note: "+1 this month",
    },
    {
      label: "Active now",
      icon: Zap,
      value: `${activeCount} of ${visibleMembers.length}`,
      suffix: "",
      note: `${invitations.length} ${
        invitations.length === 1 ? "invitation" : "invitations"
      } pending`,
    },
    {
      label: "Orders handled",
      icon: Package,
      value: String(totalOrdersMonth),
      suffix: "this month",
      note: "+12% vs last month",
    },
  ];

  /* ------------------------------ Handlers -------------------------------- */

  // Validates the email and creates a pending invitation (simulated).
  const handleInviteSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const email = inviteEmail.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setInviteError("Enter a valid email address.");
      return;
    }

    if (visibleMembers.some((member) => member.email.toLowerCase() === email)) {
      setInviteError("This person is already a member of your team.");
      return;
    }

    if (invitations.some((invitation) => invitation.email === email)) {
      setInviteError("This email already has a pending invitation.");
      return;
    }

    const inviter = members.find((member) => member.id === CURRENT_USER_ID);

    setInvitations((current) => [
      {
        id: `inv-${Date.now()}`,
        email,
        role: "MODERATOR",
        invitedBy: inviter?.name ?? "You",
        sentAt: TODAY_ISO,
        expiresAt: new Date(TODAY.getTime() + INVITATION_VALID_DAYS * DAY_MS)
          .toISOString()
          .slice(0, 10),
      },
      ...current,
    ]);
    setNotice(`Invitation sent to ${email}.`);
    setIsInviteOpen(false);
  };

  // Suspend <-> reactivate (MemberStatus ACTIVE <-> SUSPENDED).
  const handleToggleSuspend = (memberId: string) => {
    const target = members.find((member) => member.id === memberId);
    if (!target) return;

    const nextStatus: MemberStatus =
      target.status === "SUSPENDED" ? "ACTIVE" : "SUSPENDED";

    setMembers((current) =>
      current.map((member) =>
        member.id === memberId ? { ...member, status: nextStatus } : member,
      ),
    );
    setNotice(
      nextStatus === "SUSPENDED"
        ? `${target.name} was suspended.`
        : `${target.name} was reactivated.`,
    );
    setOpenMenuId(null);
  };

  // Soft delete (MemberStatus REMOVED). window.confirm is a placeholder for a real confirmation dialog.
  const handleRemove = (memberId: string) => {
    const target = members.find((member) => member.id === memberId);
    if (!target) return;

    if (!window.confirm(`Remove ${target.name} from your team?`)) return;

    setMembers((current) =>
      current.map((member) =>
        member.id === memberId ? { ...member, status: "REMOVED" } : member,
      ),
    );
    setNotice(`${target.name} was removed from the team.`);
    setOpenMenuId(null);
  };

  // Resending renews the dates (a new token would be generated in the backend).
  const handleResend = (invitationId: string) => {
    setInvitations((current) =>
      current.map((invitation) =>
        invitation.id === invitationId
          ? {
              ...invitation,
              sentAt: TODAY_ISO,
              expiresAt: new Date(
                TODAY.getTime() + INVITATION_VALID_DAYS * DAY_MS,
              )
                .toISOString()
                .slice(0, 10),
            }
          : invitation,
      ),
    );
    setNotice("Invitation resent.");
  };

  // Revoked invitations disappear from the list (InvitationStatus REVOKED).
  const handleRevoke = (invitationId: string) => {
    setInvitations((current) =>
      current.filter((invitation) => invitation.id !== invitationId),
    );
    setNotice("Invitation revoked.");
  };

  return (
    <main className="min-w-0 flex-1 bg-sub p-6 lg:p-8">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-6">

        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-baseline gap-3">
            <h1 className="text-headline-lg-mobile text-ter md:text-headline-lg">
              Team
            </h1>
            <span className="text-body-md tabular-nums text-on-sub-muted">
              {visibleMembers.length} members
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              setInviteEmail("");
              setInviteError("");
              setIsInviteOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-ter px-5 py-2.5 text-label-lg text-on-ter transition-colors duration-state-change hover:bg-on-sub-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ter focus-visible:ring-offset-2"
          >
            <UserPlus size={18} aria-hidden="true" />
            Invite member
          </button>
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
              className="inline-flex h-6 w-6 items-center justify-center rounded-full hover:bg-primary"
            >
              <X size={14} aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Stat cards */}
        <section
          aria-label="Team summary metrics"
          className="grid grid-cols-1 gap-6 md:grid-cols-3"
        >
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              // This could be a component: StatCard
              <div
                key={stat.label}
                className="flex flex-col justify-between gap-4 rounded-lg border border-border bg-primary p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="text-label-sm text-muted">{stat.label}</span>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sub text-ter">
                    <Icon size={18} aria-hidden="true" />
                  </span>
                </div>

                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-headline-md tabular-nums text-ter">
                      {stat.value}
                    </span>
                    {stat.suffix && (
                      <span className="text-body-md text-muted">
                        {stat.suffix}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-label-sm tabular-nums text-muted">
                    {stat.note}
                  </p>
                </div>
              </div>
            );
          })}
        </section>

        {/* Charts */}
        <section
          aria-label="Team performance insights"
          className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-[1.5fr_1.1fr_1fr]"
        >
          {/* Orders handled per member (this could be a component) */}
          <div className="flex flex-col justify-between gap-5 rounded-lg border border-border bg-primary p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-title-md text-ter">
                Orders handled per member
              </h2>

              <div className="relative shrink-0">
                <select
                  aria-label="Select period"
                  value={chartPeriod}
                  onChange={(e) => setChartPeriod(e.target.value as ChartPeriod)}
                  className="appearance-none rounded-full border border-border bg-primary py-1 pl-3 pr-8 text-label-sm text-ter focus:border-ter focus:outline-none"
                >
                  <option value="month">This month</option>
                  <option value="week">This week</option>
                </select>
                <ChevronDown
                  size={14}
                  className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
              </div>
            </div>

            <div className="flex flex-col gap-3.5">
              {chartRows.rows.map((row) => (
                <div
                  key={row.id}
                  className="grid grid-cols-[112px_1fr_28px] items-center gap-3"
                >
                  <span
                    className={`truncate text-body-md ${
                      row.orders === 0 ? "text-muted" : "text-ter"
                    }`}
                  >
                    {row.name}
                  </span>

                  <div className="h-2 overflow-hidden rounded-full bg-sub">
                    <div
                      className="h-full rounded-full bg-ter transition-all duration-state-change"
                      style={{ width: `${(row.orders / chartRows.max) * 100}%` }}
                    />
                  </div>

                  <span
                    className={`text-right text-body-md font-medium tabular-nums ${
                      row.orders === 0 ? "text-muted" : "text-ter"
                    }`}
                  >
                    {row.orders}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Orders fulfilled, last 30 days (this could be a component) */}
          <div className="flex flex-col justify-between gap-5 rounded-lg border border-border bg-primary p-5">
            <div>
              <h2 className="text-title-md text-ter">
                Orders fulfilled · last 30 days
              </h2>
              <p className="mt-1 text-label-sm tabular-nums text-muted">
                {dailyOrders.reduce((sum, orders) => sum + orders, 0)} orders
                total
              </p>
            </div>

            {/* text-border colors the grid lines; each Bar sets its own color through className */}
            <div className="h-[160px] text-border">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 4, right: 0, left: 0, bottom: 0 }}
                  barCategoryGap={2}
                >
                  <CartesianGrid vertical={false} stroke="currentColor" />
                  <XAxis
                    dataKey="label"
                    ticks={chartTicks}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "currentColor", fontSize: 11 }}
                    className="text-muted"
                  />
                  <YAxis hide />
                  <Tooltip
                    cursor={false}
                    content={({ active, payload }) =>
                      active && payload?.length ? (
                        <div className="rounded-md border border-border bg-primary px-3 py-2 text-label-sm text-ter">
                          <p className="font-medium">
                            {payload[0].payload.label}
                          </p>
                          <p className="tabular-nums text-muted">
                            {payload[0].payload.orders} orders
                          </p>
                        </div>
                      ) : null
                    }
                  />
                  <Bar
                    dataKey="earlier"
                    stackId="orders"
                    fill="currentColor"
                    className="text-muted"
                    radius={[2, 2, 0, 0]}
                    isAnimationActive={false}
                  />
                  <Bar
                    dataKey="recent"
                    stackId="orders"
                    fill="currentColor"
                    className="text-ter"
                    radius={[2, 2, 0, 0]}
                    isAnimationActive={false}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="flex items-center gap-4 text-label-sm text-on-sub-muted">
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-muted" />
                Earlier
              </span>
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-ter" />
                Last 7 days
              </span>
            </div>
          </div>

          {/* Order status handled by the team (this could be a component) */}
          <div className="flex flex-col justify-between gap-5 rounded-lg border border-border bg-primary p-5">
            <div>
              <h2 className="text-title-md text-ter">
                Order status handled by team
              </h2>
              <p className="mt-1 text-label-sm tabular-nums text-muted">
                {totalStatusOrders} orders this month
              </p>
            </div>

            <div className="flex flex-col gap-5">
              <div
                className="flex h-3.5 w-full overflow-hidden rounded-full bg-sub"
                role="img"
                aria-label="Order status distribution"
              >
                {statusBreakdown.map((item, index) => (
                  <div
                    key={item.label}
                    className={`h-full ${item.barClass} ${
                      index > 0 ? "border-l border-primary" : ""
                    }`}
                    style={{
                      width: `${Math.round((item.count / totalStatusOrders) * 100)}%`,
                    }}
                    title={item.label}
                  />
                ))}
              </div>

              <div className="flex flex-col gap-2.5">
                {statusBreakdown.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between text-body-md"
                  >
                    <span className="flex items-center gap-2 text-ter">
                      <span
                        className={`h-2.5 w-2.5 shrink-0 rounded-full border border-border ${item.barClass}`}
                      />
                      {item.label}
                    </span>
                    <span className="font-medium tabular-nums text-ter">
                      {Math.round((item.count / totalStatusOrders) * 100)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Members */}
        <section aria-label="Team members" className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-title-lg text-ter">Members</h2>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative w-full sm:w-[220px]">
                <label htmlFor="member-search" className="sr-only">
                  Search members
                </label>
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
                <input
                  id="member-search"
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search members..."
                  className="w-full rounded-lg border border-border bg-primary py-2 pl-9 pr-3 text-body-md text-ter placeholder:text-muted focus:border-ter focus:outline-none"
                />
              </div>

              <div
                className="flex flex-wrap items-center gap-1.5"
                role="group"
                aria-label="Filter members"
              >
                {roleFilters.map((filter) => (
                  <button
                    key={filter.value}
                    type="button"
                    onClick={() => setRoleFilter(filter.value)}
                    aria-pressed={roleFilter === filter.value}
                    className={`rounded-full px-3.5 py-1.5 text-label-sm transition-colors duration-state-change ${
                      roleFilter === filter.value
                        ? "bg-ter text-on-ter"
                        : "border border-border bg-primary text-ter hover:bg-hover"
                    }`}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredMembers.map((member) => {
              const isSuspended = member.status === "SUSPENDED";
              const isYou = member.id === CURRENT_USER_ID;
              const isMenuOpen = openMenuId === member.id;
              const initials = member.name
                .split(" ")
                .map((word) => word[0])
                .join("")
                .slice(0, 2)
                .toUpperCase();

              return (
                // This could be a component: MemberCard
                <article
                  key={member.id}
                  className={`flex flex-col justify-between gap-4 rounded-lg border border-border p-5 ${
                    isSuspended ? "bg-sub" : "bg-primary"
                  }`}
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border text-label-lg ${
                            isSuspended
                              ? "bg-disabled text-on-sub-muted"
                              : "bg-sub text-ter"
                          }`}
                        >
                          {initials}
                        </div>

                        <div className="min-w-0">
                          <h3
                            className={`truncate text-title-md ${
                              isSuspended ? "text-on-sub-muted" : "text-ter"
                            }`}
                          >
                            {member.name}
                          </h3>
                          <p
                            className={`truncate text-label-sm ${
                              isSuspended ? "text-on-sub-muted" : "text-muted"
                            }`}
                          >
                            {member.email}
                          </p>
                        </div>
                      </div>

                      {/* The owner has no actions: ownership is only transferred explicitly */}
                      {member.role !== "OWNER" && (
                        <div
                          className={`relative shrink-0 ${isMenuOpen ? "z-20" : ""}`}
                        >
                          <button
                            type="button"
                            aria-label={`Actions for ${member.name}`}
                            aria-expanded={isMenuOpen}
                            onClick={() =>
                              setOpenMenuId(isMenuOpen ? null : member.id)
                            }
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-on-sub-muted transition-colors duration-state-change hover:bg-hover hover:text-ter"
                          >
                            <MoreHorizontal size={18} aria-hidden="true" />
                          </button>

                          {isMenuOpen && (
                            <div className="absolute right-0 top-9 w-44 rounded-md border border-border bg-primary p-1">
                              <button
                                type="button"
                                onClick={() => handleToggleSuspend(member.id)}
                                className="flex w-full items-center rounded-sm px-3 py-2 text-left text-body-md text-ter hover:bg-hover"
                              >
                                {isSuspended ? "Reactivate" : "Suspend"}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemove(member.id)}
                                className="flex w-full items-center rounded-sm px-3 py-2 text-left text-body-md text-ter hover:bg-hover"
                              >
                                Remove from team
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center rounded-full border border-border bg-primary px-2.5 py-0.5 text-label-sm ${
                          isSuspended ? "text-on-sub-muted" : "text-ter"
                        }`}
                      >
                        {member.role === "OWNER" ? "Owner" : "Moderator"}
                      </span>

                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-label-sm ${
                          isSuspended
                            ? "bg-primary text-on-sub-muted"
                            : "bg-badge-popular text-on-badge-popular"
                        }`}
                      >
                        {isSuspended ? "Suspended" : "Active"}
                      </span>

                      {isYou && (
                        <span className="inline-flex items-center rounded-full bg-badge-new px-2.5 py-0.5 text-label-sm text-on-badge-new">
                          You
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 border-t border-border pt-4">
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <p
                          className={`text-label-sm ${
                            isSuspended ? "text-on-sub-muted" : "text-muted"
                          }`}
                        >
                          Orders handled
                        </p>
                        <p
                          className={`mt-0.5 text-title-lg font-light tabular-nums ${
                            isSuspended ? "text-on-sub-muted" : "text-ter"
                          }`}
                        >
                          {member.ordersMonth}
                        </p>
                      </div>

                      <div>
                        <p
                          className={`text-label-sm ${
                            isSuspended ? "text-on-sub-muted" : "text-muted"
                          }`}
                        >
                          Avg. fulfillment
                        </p>
                        <p
                          className={`mt-1 text-label-lg tabular-nums ${
                            isSuspended ? "text-on-sub-muted" : "text-ter"
                          }`}
                        >
                          {member.avgFulfillmentDays === null
                            ? "—"
                            : `${member.avgFulfillmentDays} days`}
                        </p>
                      </div>

                      <div>
                        <p
                          className={`text-label-sm ${
                            isSuspended ? "text-on-sub-muted" : "text-muted"
                          }`}
                        >
                          Last active
                        </p>
                        <p
                          className={`mt-1 text-label-lg tabular-nums ${
                            isSuspended ? "text-on-sub-muted" : "text-ter"
                          }`}
                        >
                          {member.lastActive}
                        </p>
                      </div>
                    </div>

                    {/* Share of orders compared with the top member */}
                    <div
                      className={`h-1.5 w-full overflow-hidden rounded-full ${
                        isSuspended ? "bg-disabled" : "bg-sub"
                      }`}
                      title={`${Math.round((member.ordersMonth / topMonthOrders) * 100)}% of the top member's orders`}
                    >
                      <div
                        className={`h-full rounded-full ${
                          isSuspended ? "bg-on-sub-muted" : "bg-ter"
                        }`}
                        style={{
                          width: `${(member.ordersMonth / topMonthOrders) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {filteredMembers.length === 0 && (
            <div className="rounded-lg border border-border bg-primary px-6 py-12 text-center">
              <Users size={24} className="mx-auto mb-3 text-muted" />
              <p className="text-body-md font-medium text-ter">
                No members found
              </p>
              <p className="mt-1 text-body-md text-muted">
                Try changing your search or filters.
              </p>
            </div>
          )}

          <p className="text-label-sm text-muted">
            Showing {filteredMembers.length} of {visibleMembers.length} members
          </p>
        </section>

        {/* Pending invitations */}
        <section aria-label="Pending invitations" className="flex flex-col gap-4">
          <div className="flex items-baseline gap-2.5">
            <h2 className="text-title-lg text-ter">Pending invitations</h2>
            <span className="text-body-md tabular-nums text-on-sub-muted">
              {invitations.length} pending
            </span>
          </div>

          <div className="overflow-hidden rounded-lg border border-border bg-primary">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-border text-label-sm text-muted">
                    <th className="px-5 py-3.5 font-medium">Email</th>
                    <th className="px-5 py-3.5 font-medium">Role</th>
                    <th className="px-5 py-3.5 font-medium">Invited by</th>
                    <th className="px-5 py-3.5 font-medium">Sent</th>
                    <th className="px-5 py-3.5 font-medium">Expires</th>
                    <th className="px-5 py-3.5 text-right font-medium">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="text-body-md">
                  {invitations.map((invitation) => {
                    // Expiration is derived from expiresAt, it is never stored as a status.
                    const daysLeft = Math.ceil(
                      (new Date(`${invitation.expiresAt}T12:00:00`).getTime() -
                        TODAY.getTime()) /
                        DAY_MS,
                    );
                    const isExpired = daysLeft <= 0;

                    return (
                      // This could be a component: InvitationRow
                      <tr
                        key={invitation.id}
                        className="border-t border-border transition-colors duration-state-change first:border-t-0 hover:bg-sub"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2.5">
                            <span className="font-medium text-ter">
                              {invitation.email}
                            </span>
                            <span
                              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-label-sm ${
                                isExpired
                                  ? "bg-sub text-on-sub-muted"
                                  : "bg-badge-limited text-on-badge-limited"
                              }`}
                            >
                              {isExpired ? "Expired" : "Pending"}
                            </span>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <span className="inline-flex items-center rounded-full border border-border bg-primary px-2.5 py-0.5 text-label-sm text-ter">
                            Moderator
                          </span>
                        </td>

                        <td className="px-5 py-4 text-on-sub-muted">
                          {invitation.invitedBy}
                        </td>

                        <td className="px-5 py-4 tabular-nums text-muted">
                          {formatDate(invitation.sentAt)}
                        </td>

                        <td className="px-5 py-4 tabular-nums text-muted">
                          {isExpired
                            ? "Expired"
                            : `in ${daysLeft} ${daysLeft === 1 ? "day" : "days"}`}
                        </td>

                        <td className="px-5 py-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleResend(invitation.id)}
                              className="rounded-full border border-border bg-primary px-3.5 py-1.5 text-label-sm text-ter transition-colors duration-state-change hover:bg-hover"
                            >
                              Resend
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRevoke(invitation.id)}
                              className="rounded-full px-2.5 py-1.5 text-label-sm text-on-sub-muted transition-colors duration-state-change hover:bg-hover hover:text-ter"
                            >
                              Revoke
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}

                  {invitations.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-5 py-10 text-center text-body-md text-muted"
                      >
                        No pending invitations.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>

      {/* Closes the member action menu when clicking anywhere else */}
      {openMenuId && (
        <div
          className="fixed inset-0 z-10"
          onClick={() => setOpenMenuId(null)}
          aria-hidden="true"
        />
      )}

      {/* Invite member dialog (this could be a component: InviteMemberDialog) */}
      {isInviteOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="invite-title"
          className="fixed inset-0 z-30 flex items-center justify-center p-4"
          onKeyDown={(e) => {
            if (e.key === "Escape") setIsInviteOpen(false);
          }}
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-ter opacity-40"
            onClick={() => setIsInviteOpen(false)}
            aria-hidden="true"
          />

          <form
            onSubmit={handleInviteSubmit}
            noValidate
            className="relative flex w-full max-w-md flex-col gap-5 rounded-lg border border-border bg-primary p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="invite-title" className="text-title-lg text-ter">
                  Invite a team member
                </h2>
                <p className="mt-1 text-body-md text-muted">
                  They will receive an email with a link that expires in{" "}
                  {INVITATION_VALID_DAYS} days.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsInviteOpen(false)}
                aria-label="Close"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ter hover:bg-hover"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="invite-email" className="text-label-lg text-ter">
                Email address
              </label>
              <input
                id="invite-email"
                type="email"
                value={inviteEmail}
                onChange={(e) => {
                  setInviteEmail(e.target.value);
                  setInviteError("");
                }}
                placeholder="name@email.com"
                autoFocus
                className="w-full rounded-lg border border-border bg-primary px-3.5 py-2 text-body-md text-ter placeholder:text-muted focus:border-ter focus:outline-none"
              />
              {inviteError && (
                <p
                  role="alert"
                  className="rounded-md bg-badge-limited px-3 py-2 text-label-sm text-on-badge-limited"
                >
                  {inviteError}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-label-lg text-ter">Role</span>
              <div className="rounded-lg border border-border bg-sub px-3.5 py-2 text-body-md text-ter">
                Moderator
              </div>
              <p className="text-label-sm text-muted">
                Moderators can manage orders, inventory, customers and the
                dashboard. They cannot manage the team or payouts.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsInviteOpen(false)}
                className="rounded-full border border-border bg-primary px-4 py-2 text-label-lg text-ter transition-colors duration-state-change hover:bg-hover"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-ter px-5 py-2 text-label-lg text-on-ter transition-colors duration-state-change hover:bg-on-sub-muted"
              >
                Send invitation
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}