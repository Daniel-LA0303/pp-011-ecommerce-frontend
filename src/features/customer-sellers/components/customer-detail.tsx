
import Link from "next/link";
import { X } from "lucide-react";
import { Customer } from "../interfaces/customers";

interface CustomerDetailProps {
  customer: Customer | null;
  onClose: () => void;
}

const currency = (amount: number) =>
  amount.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });

export default function CustomerDetail({
  customer,
  onClose,
}: CustomerDetailProps) {
  if (!customer) return null;

  const averageOrder =
    customer.orders > 0 ? customer.totalSpent / customer.orders : 0;

  return (
    <aside
      aria-label="Customer detail"
      className="flex w-full shrink-0 flex-col gap-6 rounded-lg border border-border bg-primary p-6 xl:w-[380px]"
    >
      {/* Customer information */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3.5">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-border bg-sub font-medium text-title-lg text-ter">
            {customer.name.charAt(0)}
          </div>

          <div className="min-w-0">
            <h2 className="truncate text-title-md font-medium text-ter">
              {customer.name}
            </h2>
            <p className="truncate text-sm text-muted">{customer.email}</p>
            <p className="mt-0.5 text-label-sm text-muted">
              Customer since {customer.since}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close customer detail"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-hover hover:text-ter"
        >
          <X size={18} />
        </button>
      </div>

      {/* Customer statistics */}
      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-lg bg-sub p-3">
          <p className="text-label-sm text-muted">Orders</p>
          <p className="mt-0.5 text-title-md font-medium tabular-nums text-ter">
            {customer.orders}
          </p>
        </div>

        <div className="rounded-lg bg-sub p-3">
          <p className="text-label-sm text-muted">Total spent</p>
          <p className="mt-0.5 text-title-md font-medium tabular-nums text-ter">
            {currency(customer.totalSpent)}
          </p>
        </div>

        <div className="rounded-lg bg-sub p-3">
          <p className="text-label-sm text-muted">Avg. order</p>
          <p className="mt-0.5 text-title-md font-medium tabular-nums text-ter">
            {currency(averageOrder)}
          </p>
        </div>
      </div>

      {/* Order history */}
      <div className="flex flex-col gap-3">
        <h3 className="text-label-sm font-medium text-muted">
          Order history
        </h3>

        <ul className="divide-y divide-border border-y border-border">
          {customer.history.map((order: any) => (
            <li
              key={order.id}
              className="flex items-center justify-between gap-3 py-3"
            >
              <div>
                <p className="text-body-md font-medium tabular-nums text-ter">
                  {order.id}
                </p>
                <p className="text-label-sm text-muted">
                  {order.date} · {order.items} items
                </p>
              </div>

              <div className="text-right">
                <p className="text-body-md font-medium tabular-nums text-ter">
                  {currency(order.total)}
                </p>

                <span
                  className={`mt-0.5 inline-flex rounded-full px-2 py-0.5 text-label-sm ${
                    order.status === "To pack"
                      ? "bg-badge-limited text-on-badge-limited"
                      : "bg-badge-popular text-on-badge-popular"
                  }`}
                >
                  {order.status}
                </span>
              </div>
            </li>
          ))}

          {customer.history.length === 0 && (
            <li className="py-6 text-center text-body-md text-muted">
              No orders yet
            </li>
          )}
        </ul>
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-2.5">
        <Link
          href="/messages"
          className="inline-flex items-center justify-center rounded-full bg-ter px-5 py-2.5 text-label-lg font-medium text-primary transition-colors hover:opacity-90"
        >
          Send message
        </Link>

        <Link
          href="/seller/orders-to-fulfill"
          className="inline-flex items-center justify-center rounded-full bg-sub px-5 py-2.5 text-label-lg font-medium text-ter transition-colors hover:bg-hover"
        >
          View all orders
        </Link>
      </div>
    </aside>
  );
}
