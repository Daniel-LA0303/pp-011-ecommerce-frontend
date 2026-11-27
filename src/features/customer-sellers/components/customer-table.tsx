import { Customer } from "../interfaces/customers";

interface CustomerTableProps {
  customers: Customer[];
  selectedCustomer: Customer | null;
  onSelect: (customer: Customer) => void;
}

const currency = (amount: number) =>
  amount.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });

export default function CustomerTable({
  customers,
  selectedCustomer,
  onSelect,
}: CustomerTableProps) {
  return (
    <div className="w-full min-w-0 flex-1 overflow-hidden rounded-lg border border-border bg-primary">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="text-label-sm text-muted">
              <th className="px-5 py-3.5 font-normal">Customer</th>
              <th className="px-4 py-3.5 text-right font-normal">Orders</th>
              <th className="px-4 py-3.5 text-right font-normal">Total spent</th>
              <th className="px-5 py-3.5 text-right font-normal">Last order</th>
            </tr>
          </thead>

          <tbody className="text-body-md">
            {customers.map((customer) => {
              const isSelected = selectedCustomer?.id === customer.id;

              return (
                <tr
                  key={customer.id}
                  className={`border-t border-border transition-colors duration-200 ${
                    isSelected ? "bg-sub" : "hover:bg-sub"
                  }`}
                >
                  <td className="px-5 py-3.5">
                    <button
                      type="button"
                      onClick={() => onSelect(customer)}
                      className="flex min-w-0 items-center gap-3 text-left"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-primary text-label-lg text-ter">
                        {customer.name.charAt(0)}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate font-medium text-ter">
                          {customer.name}
                        </p>
                        <p className="truncate text-label-sm text-muted">
                          {customer.email}
                        </p>
                      </div>
                    </button>
                  </td>

                  <td className="px-4 py-3.5 text-right tabular-nums text-ter">
                    {customer.orders}
                  </td>

                  <td className="px-4 py-3.5 text-right tabular-nums text-ter">
                    {currency(customer.totalSpent)}
                  </td>

                  <td className="px-5 py-3.5 text-right tabular-nums text-muted">
                    {customer.lastOrderLabel}
                  </td>
                </tr>
              );
            })}

            {customers.length === 0 && (
              <tr>
                <td
                  colSpan={4}
                  className="px-5 py-12 text-center text-body-md text-muted"
                >
                  No customers found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
