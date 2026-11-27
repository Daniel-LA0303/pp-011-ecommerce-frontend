
"use client";

import { useState } from "react";
import {
  Truck,
  MessageCircle,
  Tag,
  Package,
  Info,
  Bell,
  CheckCheck,
} from "lucide-react";

type NotificationCategory = "Orders" | "Messages" | "Promotions" | "System";

interface Notification {
  id: string;
  title: string;
  description: string;
  date: string;
  category: NotificationCategory;
  icon: typeof Bell;
  unread: boolean;
}

const initialNotifications: Notification[] = [
  {
    id: "1",
    title: "Order #ST-8971 shipped",
    description: "Your parcel is in transit with DHL Express and arrives Thursday.",
    date: "2h ago",
    category: "Orders",
    icon: Truck,
    unread: true,
  },
  {
    id: "2",
    title: "New message from Krono Atelier",
    description: "Replied to your question about Field Chrono 38 strap sizing.",
    date: "4h ago",
    category: "Messages",
    icon: MessageCircle,
    unread: true,
  },
  {
    id: "3",
    title: "Price drop on a saved item",
    description: "Monolith Desk Speaker is now 15% off at $289.00.",
    date: "6h ago",
    category: "Promotions",
    icon: Tag,
    unread: true,
  },
  {
    id: "4",
    title: "Back in stock",
    description: "Canvas Weekender Tote in sand is available again in limited numbers.",
    date: "1d ago",
    category: "Orders",
    icon: Package,
    unread: false,
  },
  {
    id: "5",
    title: "Autumn workspace edit ending soon",
    description: "Seasonal pricing on desk audio and lighting closes Sunday.",
    date: "2d ago",
    category: "Promotions",
    icon: Tag,
    unread: false,
  },
  {
    id: "6",
    title: "Order #ST-8814 delivered",
    description: "Signed for at your front desk on Mercer St.",
    date: "Nov 2",
    category: "Orders",
    icon: Package,
    unread: false,
  },
  {
    id: "7",
    title: "Payment method expired",
    description: "Your Amex ending 1004 has expired. Update it in Payment methods.",
    date: "Oct 24",
    category: "System",
    icon: Info,
    unread: false,
  },
  {
    id: "8",
    title: "Welcome to Studio Shop",
    description: "Your account is verified and ready for quiet discovery.",
    date: "Oct 10",
    category: "System",
    icon: Info,
    unread: false,
  },
];

const filters = ["All", "Orders", "Messages", "Promotions", "System"] as const;

type Filter = (typeof filters)[number];

export default function NotificationsPage() {
  const [activeFilter, setActiveFilter] = useState<Filter>("All");
  const [notifications, setNotifications] = useState(initialNotifications);

  const filteredNotifications = notifications.filter(
    (notification) =>
      activeFilter === "All" || notification.category === activeFilter
  );

  const markAllAsRead = () => {
    setNotifications((prev) =>
      prev.map((notification) => ({ ...notification, unread: false }))
    );
  };

  return (
    <main className="flex-1">
      <section className="bg-primary py-12 lg:py-16">
        <div className="mx-auto flex max-w-7xl flex-col items-start gap-10 px-6 lg:flex-row lg:px-8">

          {/* Right content */}
          <div className="flex w-full min-w-0 flex-1 flex-col gap-6">

            {/* Notification actions */}
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-body-md text-muted">
                <Bell size={18} />
                <span>
                  {notifications.filter((n) => n.unread).length} unread notifications
                </span>
              </div>

              <button
                type="button"
                onClick={markAllAsRead}
                className="inline-flex shrink-0 items-center gap-2 rounded-full border border-border bg-sub px-4 py-2 text-label-lg text-ter transition-colors duration-200 hover:bg-hover"
              >
                <CheckCheck size={16} />
                Mark all as read
              </button>
            </div>

            {/* Filter chips */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {filters.map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setActiveFilter(filter)}
                  className={`shrink-0 rounded-full px-4 py-2 text-body-md transition-colors duration-200 ${
                    activeFilter === filter
                      ? "bg-ter text-primary"
                      : "bg-sub text-ter hover:bg-hover"
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>

            {/* Notifications list */}
            <div className="overflow-hidden rounded-2xl border border-border bg-sub divide-y divide-border">
              {filteredNotifications.length === 0 ? (
                <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
                  <Bell size={32} className="text-muted" />
                  <p className="text-title-md text-ter">
                    No notifications
                  </p>
                  <p className="text-body-md text-muted">
                    There are no notifications in this category.
                  </p>
                </div>
              ) : (
                filteredNotifications.map((notification) => {
                  const Icon = notification.icon;

                  return (
                    <article
                      key={notification.id}
                      className={`flex items-start gap-4 p-5 transition-colors duration-200 ${
                        notification.unread ? "bg-primary" : "bg-sub"
                      }`}
                    >
                      {/* Notification icon */}
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border ${
                          notification.unread ? "bg-sub" : "bg-primary"
                        }`}
                      >
                        <Icon size={18} className="text-ter" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-3">
                          <p className="text-title-md text-ter">
                            {notification.title}
                          </p>

                          <div className="flex shrink-0 items-center gap-2">
                            <span
                              className={`text-label-sm tabular-nums ${
                                notification.unread
                                  ? "text-muted"
                                  : "text-muted"
                              }`}
                            >
                              {notification.date}
                            </span>

                            {notification.unread && (
                              <span
                                className="h-2 w-2 rounded-full bg-ter"
                                aria-label="Unread"
                              />
                            )}
                          </div>
                        </div>

                        <p
                          className={`mt-0.5 truncate text-body-md ${
                            notification.unread
                              ? "text-muted"
                              : "text-muted"
                          }`}
                        >
                          {notification.description}
                        </p>
                      </div>
                    </article>
                  );
                })
              )}
            </div>

            {/* Load more */}
            <div className="flex justify-center pt-2">
              <button
                type="button"
                className="rounded-full bg-sub px-7 py-3 text-label-lg text-ter transition-colors duration-200 hover:bg-hover"
              >
                Load more
              </button>
            </div>

          </div>
        </div>
      </section>
    </main>
  );
}
