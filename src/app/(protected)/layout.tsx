"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import {
    Receipt,
    Heart,
    CreditCard,
    User,
    MessageCircle,
    Bell,
    LayoutDashboard,
    Package,
    Users,
    ClipboardList,
    Store,
    Star,
    UsersRound,
    Target
} from "lucide-react";
import { useAuth } from "@/features/contexts/auth/hook/useAuth";
import { Guard } from "@/shared/helpers/guard";

const userLinks = [
    { href: "/orders", label: "Orders", icon: Receipt },
    { href: "/wishlist", label: "Saved items", icon: Heart },
    { href: "/payment-methods", label: "Payment methods", icon: CreditCard },
    { href: "/notifications", label: "Notifications", icon: Bell },
    { href: "/reviews", label: "My Reviews", icon: Star },
    { href: "/messages", label: "Messages", icon: MessageCircle },
    { href: "/profile", label: "Profile", icon: User },
];

const sellerLinks = [
    { href: "/seller/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/seller/inventory", label: "Inventory", icon: Package },
    { href: "/seller/leads", label: "Leads", icon: Target },
    { href: "/seller/customers-seller", label: "Customers", icon: Users },
    { href: "/seller/orders", label: "Orders to fulfill", icon: ClipboardList },
    { href: "/seller/team", label: "Team", icon: UsersRound },
];

export default function UserLayout({
    children
}: {
    children: ReactNode;
}) {
    return (
        <Suspense fallback={<div className="min-h-screen bg-primary" />}>
            <Guard>
                <UserLayoutContent>
                    {children}
                </UserLayoutContent>
            </Guard>
        </Suspense>
    );
}

function UserLayoutContent({
    children
}: {
    children: ReactNode;
}) {
    const pathname = usePathname();

    const isActive = (href: string) =>
        pathname === href || pathname.startsWith(`${href}/`);

    const { hasRole } = useAuth();
    const isSeller = hasRole('ROLE_SELLER', 'ROLE_ADMIN');



    return (
        <main className="flex-1">

            {/* Sidebar + content */}
            <section className="bg-primary py-12 lg:py-16">
                <div className="mx-auto flex max-w-9xl flex-col items-start gap-10 px-6 lg:flex-row lg:px-8">

                    {/* Account navigation */}
                    <aside
                        aria-label="Account navigation"
                        className="w-full shrink-0 lg:w-[220px]"
                    >
                        <nav className="flex flex-col gap-6">

                            {/* Seller section */}
                            {isSeller && (
                                <div>
                                    <div className="mb-3 flex items-center gap-2 px-4">
                                        <Store size={16} className="text-muted" />
                                        <span className="text-label-sm uppercase tracking-wider text-muted">
                                            Seller
                                        </span>
                                    </div>

                                    <div className="flex gap-1 overflow-x-auto lg:flex-col">
                                        {sellerLinks.map(({ href, label, icon: Icon }) => (
                                            <Link
                                                key={href}
                                                href={href}
                                                className={`inline-flex shrink-0 items-center gap-3 rounded-full px-4 py-2 text-body-md transition-colors duration-200 ${isActive(href)
                                                    ? "bg-selected"
                                                    : "hover:bg-hover"
                                                    }`}
                                            >
                                                <Icon size={18} aria-hidden="true" />
                                                {label}
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Separator */}
                            <div className="border-t border-border" />

                            {/* User section */}
                            <div>
                                <div className="mb-3 flex items-center gap-2 px-4">
                                    <User size={16} className="text-muted" />
                                    <span className="text-label-sm uppercase tracking-wider text-muted">
                                        User
                                    </span>
                                </div>

                                <div className="flex gap-1 overflow-x-auto lg:flex-col">
                                    {userLinks.map(({ href, label, icon: Icon }) => (
                                        <Link
                                            key={href}
                                            href={href}
                                            className={`inline-flex shrink-0 items-center gap-3 rounded-full px-4 py-2 text-body-md transition-colors duration-200 ${isActive(href)
                                                ? "bg-selected"
                                                : "hover:bg-hover"
                                                }`}
                                        >
                                            <Icon size={18} aria-hidden="true" />
                                            {label}
                                        </Link>
                                    ))}
                                </div>
                            </div>

                        </nav>
                    </aside>

                    {/* Page content */}
                    <div className="w-full min-w-0 flex-1">
                        {children}
                    </div>

                </div>
            </section>
        </main>
    );
}