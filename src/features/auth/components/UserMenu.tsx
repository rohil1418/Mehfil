"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { LogOut, Ticket } from "lucide-react";
import { authClient } from "../client";

export function UserMenu() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  async function logout() {
    await authClient.signOut();
    setOpen(false);
    router.push("/");
    router.refresh();
  }

  if (isPending) return <div className="h-9 w-20 animate-pulse rounded-xl bg-line" aria-hidden />;

  if (!session) {
    return (
      <Link
        href="/login"
        className="rounded-xl bg-accent px-5 py-2 text-sm font-bold text-white transition-transform hover:scale-105 active:scale-95"
      >
        Login
      </Link>
    );
  }

  const { name, email } = session.user;

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className="grid h-9 w-9 place-items-center rounded-full bg-primary font-bold text-white transition-transform hover:scale-105 active:scale-95"
      >
        {name.charAt(0).toUpperCase()}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-12 w-60 origin-top-right rounded-2xl border border-line bg-surface p-2 shadow-xl shadow-primary/10"
          >
            <div className="border-b border-line px-3 pb-2 pt-1">
              <p className="truncate font-bold">{name}</p>
              <p className="truncate text-xs text-muted">{email}</p>
            </div>
            <Link
              href="/bookings"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-background"
            >
              <Ticket className="h-4 w-4" aria-hidden /> My Bookings
            </Link>
            <button
              role="menuitem"
              onClick={logout}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-accent transition-colors hover:bg-background"
            >
              <LogOut className="h-4 w-4" aria-hidden /> Sign out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}