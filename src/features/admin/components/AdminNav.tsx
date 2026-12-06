"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { cn } from "@/shared/lib/utils";

const tabs = [
    { href: "/admin", label: "Dashboard" },
    { href: "/admin/concerts", label: "Concerts" },
    { href: "/admin/tours", label: "Tours" },
    { href: "/admin/bookings", label: "Bookings" },
    { href: "/admin/check-in", label: "Check-in" },
];

export function AdminNav() {
    const pathname = usePathname();

    return (
        <nav aria-label="Admin" className="my-6 flex gap-2 overflow-x-auto">
            {tabs.map((t) => {
                const active = t.href === "/admin" ? pathname === t.href : pathname.startsWith(t.href);
                return (
                    <Link
                        key={t.href}
                        href={t.href}
                        className={cn(
                            "relative rounded-full border border-line bg-surface px-4 py-1.5 text-sm font-medium transition-colors",
                            active ? "border-transparent text-white" : "hover:border-primary"
                        )}
                    >
                        {active && (
                            <motion.span
                                layoutId="admin-tab"
                                className="absolute inset-0 rounded-full bg-primary"
                                transition={{ type: "spring", stiffness: 500, damping: 35 }}
                            />
                        )}
                        <span className="relative">{t.label}</span>
                    </Link>
                );
            })}
        </nav>
    );
}