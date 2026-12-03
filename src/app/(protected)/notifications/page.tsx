
"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import {
  Bell,
  CheckCheck,
  Truck,
  Package,
  CreditCard,
  Tag,
  ShieldAlert,
  Info,
} from "lucide-react";
import { ApiError } from "next/dist/server/api-utils";

import Spinner from "@/shared/components/Spinner";
import { useAuth } from "@/features/contexts/auth/hook/useAuth";
import { useApi } from "@/shared/hooks/useRequest";

import {
  NotificationResponse,
  NotificationCategory,
  NotificationType,
} from "@/features/notifications/notifications.interfaces";

interface NotificationsData {
  content: NotificationResponse[];
  last: boolean;
  totalElements: number;
}

const PAGE_SIZE = 20;

const SORT_OPTIONS = [
  { value: "createdAt,desc", label: "Newest" },
  { value: "createdAt,asc", label: "Oldest" },
  { value: "title,asc", label: "A → Z" },
  { value: "title,desc", label: "Z → A" },
];

export default function NotificationsPage() {
  const { session } = useAuth();

  if (!session?.id) return <Spinner />;

  return (
    <Notifications key={session.id} userId={session.id} />
  );
}

function Notifications({ userId }: { userId: string }) {
  const api = useApi({ getToken: () => localStorage.getItem("token") });

  const [sort, setSort] = useState(SORT_OPTIONS[0].value);
  const [page, setPage] = useState(0);
  const [attempt, setAttempt] = useState(0);

  const [items, setItems] = useState<NotificationResponse[]>([]);
  const [total, setTotal] = useState(0);
  const [last, setLast] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;

    const fetchNotifications = async () => {
      try {
        const data = await api.get<NotificationsData>(
          `/notifications/get-notifications-by-recipient/${userId}`,
          {
            auth: true,
            params: {
              unreadOnly: false,
              page,
              size: PAGE_SIZE,
              sort,
            },
          }
        );

        if (cancelled) return;

        setItems((prev) =>
          page === 0 ? data.content : [...prev, ...data.content]
        );

        setTotal(data.totalElements);
        setLast(data.last);
      } catch (e) {
        if (cancelled) return;

        setError(
          e instanceof ApiError
            ? e.message
            : "Could not load your notifications"
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchNotifications();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, page, sort, attempt]);

  useEffect(() => {
    const node = sentinelRef.current;

    if (!node || loading || last || error) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;

        observer.disconnect();
        setLoading(true);
        setPage((p) => p + 1);
      },
      { rootMargin: "300px" }
    );

    observer.observe(node);

    return () => observer.disconnect();
  }, [loading, last, error]);

  const handleSort = (value: string) => {
    if (value === sort) return;

    setSort(value);
    setPage(0);
    setItems([]);
    setTotal(0);
    setLast(false);
    setError(null);
    setLoading(true);
  };

  const handleRetry = () => {
    setError(null);
    setLoading(true);
    setAttempt((a) => a + 1);
  };

  const isEmpty = !loading && !error && last && items.length === 0;

  const unreadCount = items.filter((item) => !item.read).length;

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex w-full min-w-0 flex-col gap-6">

        {/* Filter */}
        <div className="flex w-full flex-col gap-3 rounded-2xl border border-border bg-sub p-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="px-2 text-label-lg tabular-nums text-ter">
            {total} {total === 1 ? "notification" : "notifications"}
          </p>

          <div
            role="group"
            aria-label="Sort notifications"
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
                      layoutId="notifications-sort-pill"
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 32,
                      }}
                      className="absolute inset-0 rounded-full bg-ter"
                    />
                  )}

                  <span className="relative">{option.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Unread information */}
        <div className="flex items-center gap-2 px-1 text-body-md text-muted">
          <Bell size={17} />
          <span>
            {unreadCount} unread in loaded notifications
          </span>
        </div>

        {/* Notifications */}
        <div className="overflow-hidden rounded-2xl border border-border bg-sub divide-y divide-border">
          <AnimatePresence mode="popLayout">
            {items.map((notification, index) => (
              <motion.div
                key={notification.id}
                layout
                initial={{ opacity: 0, y: 15 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  transition: { delay: (index % PAGE_SIZE) * 0.03 },
                }}
                exit={{ opacity: 0, scale: 0.98 }}
              >
                <NotificationCard notification={notification} />
              </motion.div>
            ))}
          </AnimatePresence>

          {isEmpty && (
            <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
              <Bell size={32} className="text-muted" />

              <p className="text-title-md text-ter">
                No notifications yet
              </p>

              <p className="text-body-md text-muted">
                You are all caught up. New notifications will appear here.
              </p>
            </div>
          )}
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex justify-center py-8">
            <Spinner />
          </div>
        )}

        {/* Error */}
        {error && (
          <div role="alert" className="text-center text-body-md text-ter">
            {error}{" "}
            <button
              type="button"
              onClick={handleRetry}
              className="underline"
            >
              Retry
            </button>
          </div>
        )}

        <div ref={sentinelRef} className="h-px" />
      </div>
    </MotionConfig>
  );
}

/* ---------- Notification Card ---------- */

function NotificationCard({
  notification: n,
}: {
  notification: NotificationResponse;
}) {
  const Icon = getNotificationIcon(n.type, n.category);

  const date = new Date(n.createdAt);

  const formattedDate = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);

  return (
    <article
      className={`flex items-start gap-4 p-5 transition-colors duration-200 ${
        !n.read ? "bg-primary" : "bg-sub"
      }`}
    >
      {/* Icon */}
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border ${
          !n.read ? "bg-sub" : "bg-primary"
        }`}
      >
        <Icon size={18} className="text-ter" />
      </div>

      {/* Content */}
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <p className="text-title-md text-ter">
              {n.title}
            </p>

            {n.important && (
              <span className="shrink-0 rounded-full bg-ter px-2 py-0.5 text-label-sm text-primary">
                Important
              </span>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="text-label-sm tabular-nums text-muted">
              {formattedDate}
            </span>

            {!n.read && (
              <span
                className="h-2 w-2 rounded-full bg-ter"
                aria-label="Unread"
              />
            )}
          </div>
        </div>

        <p className="mt-1 text-body-md text-muted">
          {n.message}
        </p>
      </div>
    </article>
  );
}

/* ---------- Icon mapping ---------- */

function getNotificationIcon(
  type: NotificationType,
  category: NotificationCategory
) {
  switch (type) {
    case NotificationType.ORDER_CREATED:
    case NotificationType.ORDER_DELIVERED:
    case NotificationType.ORDER_CANCELLED:
      return Package;

    case NotificationType.PAYMENT_SUCCESS:
    case NotificationType.PAYMENT_FAILED:
    case NotificationType.PAYMENT_REFUNDED:
      return CreditCard;

    case NotificationType.SHIPMENT_DISPATCHED:
    case NotificationType.SHIPMENT_DELIVERED:
      return Truck;

    case NotificationType.CAMPAIGN_DISCOUNT:
    case NotificationType.CAMPAIGN_PRODUCT_OFFER:
      return Tag;

    case NotificationType.ACCOUNT_ALERT:
      return ShieldAlert;

    default:
      switch (category) {
        case NotificationCategory.ORDER:
          return Package;
        case NotificationCategory.PAYMENT:
          return CreditCard;
        case NotificationCategory.SHIPMENT:
          return Truck;
        case NotificationCategory.CAMPAIGN:
          return Tag;
        case NotificationCategory.SECURITY:
          return ShieldAlert;
        default:
          return Info;
      }
  }
}
