"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { Ticket } from "lucide-react";
import { fadeUp, stagger } from "@/shared/lib/motion";

const cols = [
  { title: "Explore", items: [["Concerts", "/concerts"], ["My Bookings", "/bookings"], ["Login", "/login"]] },
  { title: "Support", items: [["Help centre", "#"], ["Refund policy", "#"], ["Contact us", "#"]] },
  { title: "Legal", items: [["Terms of use", "#"], ["Privacy policy", "#"]] },
];

export function Footer() {
  return (
    <footer className="mt-20 border-t border-line bg-surface print:hidden">
      <motion.div
        variants={stagger}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-60px" }}
        className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-[2fr_1fr_1fr_1fr]"
      >
        <motion.div variants={fadeUp}>
          <div className="flex items-center gap-2 font-display text-2xl font-extrabold text-primary">
            <Ticket className="h-6 w-6 text-accent" aria-hidden />
            Meh<span className="text-accent">fil</span>
          </div>
          <p className="mt-3 max-w-xs text-sm text-muted">
            Book tickets for live concerts across India. Pick your zone, pay securely and get your QR ticket instantly.
          </p>
        </motion.div>

        {cols.map((c) => (
          <motion.div key={c.title} variants={fadeUp}>
            <h3 className="font-display text-lg font-bold">{c.title}</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              {c.items.map(([label, href]) => (
                <li key={label}>
                  <Link href={href} className="transition-colors hover:text-primary">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>
        ))}
      </motion.div>

      <div className="border-t border-line py-4 text-center text-xs text-muted">
        © Mehfil. Demo project, payments are simulated.
      </div>
    </footer>
  );
}