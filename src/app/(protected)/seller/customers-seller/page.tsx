
"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { Customer } from "@/features/customer-sellers/interfaces/customers";
import CustomerTable from "@/features/customer-sellers/components/customer-table";
import TablePagination from "@/features/customer-sellers/components/table-pagination";
import CustomerDetail from "@/features/customer-sellers/components/customer-detail";


type SortOption = "spent" | "orders" | "lastOrder";

const customers: Customer[] = [
  {
    id: "1",
    name: "Clara Vance",
    email: "clara.vance@studio.co",
    orders: 4,
    totalSpent: 1180,
    lastOrder: "2025-05-18",
    lastOrderLabel: "May 18, 2025",
    since: "Jan 2024",
    history: [
      { id: "#ST-4821", date: "May 18, 2025", items: 2, total: 340, status: "To pack" },
      { id: "#ST-4510", date: "Mar 28, 2025", items: 1, total: 280, status: "Delivered" },
      { id: "#ST-4192", date: "Dec 12, 2024", items: 2, total: 365, status: "Delivered" },
      { id: "#ST-3804", date: "Jan 19, 2024", items: 1, total: 195, status: "Delivered" },
    ],
  },
  {
    id: "2",
    name: "Marcus Thorne",
    email: "m.thorne@arch.org",
    orders: 3,
    totalSpent: 745,
    lastOrder: "2025-05-16",
    lastOrderLabel: "May 16, 2025",
    since: "Feb 2024",
    history: [
      { id: "#ST-4815", date: "May 16, 2025", items: 2, total: 420, status: "Delivered" },
      { id: "#ST-4201", date: "Feb 10, 2025", items: 1, total: 325, status: "Delivered" },
    ],
  },
  {
    id: "3",
    name: "Elena Rostova",
    email: "elena@rostova.design",
    orders: 2,
    totalSpent: 520,
    lastOrder: "2025-05-14",
    lastOrderLabel: "May 14, 2025",
    since: "Mar 2024",
    history: [
      { id: "#ST-4802", date: "May 14, 2025", items: 1, total: 320, status: "Delivered" },
      { id: "#ST-4020", date: "Jan 08, 2025", items: 1, total: 200, status: "Delivered" },
    ],
  },
  {
    id: "4",
    name: "Julian Mercer",
    email: "julian.mercer@kanso.io",
    orders: 5,
    totalSpent: 1490,
    lastOrder: "2025-05-11",
    lastOrderLabel: "May 11, 2025",
    since: "Nov 2023",
    history: [
      { id: "#ST-4788", date: "May 11, 2025", items: 3, total: 490, status: "Delivered" },
      { id: "#ST-4302", date: "Mar 02, 2025", items: 2, total: 350, status: "Delivered" },
    ],
  },
  {
    id: "5",
    name: "Sora Takahashi",
    email: "sora@monolith.jp",
    orders: 2,
    totalSpent: 410,
    lastOrder: "2025-05-09",
    lastOrderLabel: "May 9, 2025",
    since: "Apr 2024",
    history: [
      { id: "#ST-4770", date: "May 9, 2025", items: 1, total: 260, status: "Delivered" },
      { id: "#ST-4100", date: "Feb 14, 2025", items: 1, total: 150, status: "Delivered" },
    ],
  },
  {
    id: "6",
    name: "Liam O'Connor",
    email: "liam@northward.co",
    orders: 1,
    totalSpent: 280,
    lastOrder: "2025-05-04",
    lastOrderLabel: "May 4, 2025",
    since: "May 2025",
    history: [
      { id: "#ST-4750", date: "May 4, 2025", items: 1, total: 280, status: "Delivered" },
    ],
  },
  {
    id: "7",
    name: "Nadia Lindqvist",
    email: "nadia@forma.se",
    orders: 3,
    totalSpent: 860,
    lastOrder: "2025-04-29",
    lastOrderLabel: "Apr 29, 2025",
    since: "Dec 2023",
    history: [
      { id: "#ST-4701", date: "Apr 29, 2025", items: 2, total: 360, status: "Delivered" },
      { id: "#ST-4300", date: "Feb 20, 2025", items: 1, total: 500, status: "Delivered" },
    ],
  },
  {
    id: "8",
    name: "Arthur Pendelton",
    email: "arthur@atelier.uk",
    orders: 1,
    totalSpent: 195,
    lastOrder: "2025-04-22",
    lastOrderLabel: "Apr 22, 2025",
    since: "Apr 2025",
    history: [
      { id: "#ST-4650", date: "Apr 22, 2025", items: 1, total: 195, status: "Delivered" },
    ],
  },
];

const PAGE_SIZE = 5;

export default function CustomersPage() {
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("spent");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
    customers[0]
  );

  // Search and sort
  const filteredCustomers = customers
    .filter((customer) => {
      const value = search.toLowerCase();

      return (
        customer.name.toLowerCase().includes(value) ||
        customer.email.toLowerCase().includes(value)
      );
    })
    .sort((a, b) => {
      if (sortBy === "spent") return b.totalSpent - a.totalSpent;
      if (sortBy === "orders") return b.orders - a.orders;

      return b.lastOrder.localeCompare(a.lastOrder);
    });

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredCustomers.length / PAGE_SIZE)
  );

  const paginatedCustomers = filteredCustomers.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const handleSearch = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleSort = (value: SortOption) => {
    setSortBy(value);
    setCurrentPage(1);
  };

  return (
    <main className="min-w-0 flex-1 bg-sub p-6 lg:p-8">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-6">

        {/* Header */}
        <div>
          <h1 className="text-headline-lg-mobile text-ter md:text-headline-lg">
            Customers
          </h1>
          <p className="mt-1 text-body-md text-muted">
            People who have ordered from your store
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative min-w-[220px] max-w-sm flex-1">
            <label htmlFor="customer-search" className="sr-only">
              Search customers
            </label>

            <Search
              size={18}
              aria-hidden="true"
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
            />

            <input
              id="customer-search"
              type="search"
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search by name or email..."
              className="w-full rounded-lg border border-border bg-primary py-2 pl-10 pr-4 text-body-md text-ter placeholder:text-muted focus:border-ter focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-3">
            <label
              htmlFor="customer-sort"
              className="text-label-sm text-muted"
            >
              Sort by
            </label>

            <select
              id="customer-sort"
              value={sortBy}
              onChange={(e) => handleSort(e.target.value as SortOption)}
              className="rounded-lg border border-border bg-primary px-3.5 py-2 text-body-md text-ter focus:border-ter focus:outline-none"
            >
              <option value="spent">Total spent</option>
              <option value="orders">Orders</option>
              <option value="lastOrder">Last order</option>
            </select>
          </div>
        </div>

        {/* Table and detail */}
        <div className="flex flex-col items-start gap-6 xl:flex-row">
          <div className="flex w-full min-w-0 flex-1 flex-col gap-4">
            <CustomerTable
              customers={paginatedCustomers}
              selectedCustomer={selectedCustomer}
              onSelect={setSelectedCustomer}
            />

            <TablePagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filteredCustomers.length}
              pageSize={PAGE_SIZE}
              itemLabel="customers"
              onPageChange={setCurrentPage}
            />
          </div>

          <CustomerDetail
            customer={selectedCustomer}
            onClose={() => setSelectedCustomer(null)}
          />
        </div>
      </div>
    </main>
  );
}
