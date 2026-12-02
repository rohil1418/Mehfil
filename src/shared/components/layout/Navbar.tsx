"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, Ticket } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { ease } from "@/shared/lib/motion";

const links = [
  { href: "/", label: "Home" },
  { href: "/concerts", label: "Concerts" },
  { href: "/bookings", label: "My Bookings" },
];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease }}
      className={cn(
        "sticky top-0 z-50 border-b bg-surface/90 backdrop-blur transition-shadow",
        scrolled ? "border-line shadow-md shadow-primary/5" : "border-transparent"
      )}
    >
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-display text-2xl font-extrabold text-primary">
          <Ticket className="h-6 w-6 text-accent" aria-hidden />
          <span>
            Meh<span className="text-accent">fil</span>
          </span>
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {links.map((l) => {
            const active = pathname === l.href;
            return (
              <li key={l.href} className="relative">
                <Link
                  href={l.href}
                  className={cn(
                    "block rounded-lg px-4 py-2 text-sm font-medium transition-colors hover:text-primary",
                    active ? "text-primary" : "text-muted"
                  )}
                >
                  {l.label}
                </Link>
                {active && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-x-4 -bottom-0.5 h-0.5 rounded bg-accent"
                    transition={{ type: "spring", stiffness: 500, damping: 35 }}
                  />
                )}
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2">
          <Link
            href="/login"
            className="rounded-xl bg-accent px-5 py-2 text-sm font-bold text-white transition-transform hover:scale-105 active:scale-95"
          >
            Login
          </Link>
          <button
            className="rounded-lg p-2 text-foreground md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.ul
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease }}
            className="border-t border-line bg-surface px-4 pb-4 md:hidden"
          >
            {links.map((l, i) => (
              <motion.li
                key={l.href}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05, duration: 0.3, ease }}
              >
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "block border-b border-line py-3 font-medium",
                    pathname === l.href ? "text-accent" : "text-foreground"
                  )}
                >
                  {l.label}
                </Link>
              </motion.li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </motion.header>
  );
}