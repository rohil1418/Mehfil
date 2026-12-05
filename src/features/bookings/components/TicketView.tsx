"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Printer } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { formatDate, formatPrice } from "@/shared/lib/format";
import { fadeUp, stagger } from "@/shared/lib/motion";
import type { BookingSummary } from "../types";

export function TicketView({ booking: b, qrValue }: { booking: BookingSummary; qrValue: string }) {
  const c = b.concert;
  const admit = b.items.reduce((s, i) => s + i.quantity, 0);
  const rows = [
    ["Date", formatDate(c.date, { weekday: "short", day: "numeric", month: "long", year: "numeric" })],
    ["Show time", c.time],
    ["Gates open", c.doorsOpen],
    ["Venue", `${c.venue}, ${c.city}`],
    ["Tickets", b.items.map((i) => `${i.quantity} × ${i.tier}`).join(", ")],
    ["Booked by", b.customerName],
  ];

  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className="mx-auto max-w-3xl px-4 py-8">
      <motion.div variants={fadeUp} className="print:hidden">
        <Link
          href="/bookings"
          className="inline-flex items-center gap-1 text-sm text-muted transition-colors hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden /> My bookings
        </Link>
      </motion.div>

      <motion.div variants={fadeUp} className="mt-4 overflow-hidden rounded-3xl border border-line bg-surface md:flex">
        <div
          className="flex-1 p-6 text-white [-webkit-print-color-adjust:exact] [print-color-adjust:exact] md:p-8"
          style={{ background: `linear-gradient(135deg, ${c.colors[0]}, ${c.colors[1]})` }}
        >
          <p className="text-sm opacity-90">{c.tour}</p>
          <h1 className="font-display text-4xl font-extrabold leading-tight md:text-5xl">{c.artist}</h1>
          <dl className="mt-6 grid gap-x-6 gap-y-4 sm:grid-cols-2">
            {rows.map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs uppercase tracking-wide opacity-75">{label}</dt>
                <dd className="font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative flex flex-col items-center justify-center gap-3 border-t-2 border-dashed border-line p-6 text-center md:w-72 md:border-l-2 md:border-t-0">
          <span className="absolute -left-3 -top-3 h-6 w-6 rounded-full border border-line bg-background" />
          <span className="absolute -right-3 -top-3 h-6 w-6 rounded-full border border-line bg-background md:-bottom-3 md:left-[-12px] md:right-auto md:top-auto" />
          <div className="rounded-xl bg-white p-3">
            <QRCodeSVG value={qrValue} size={168} level="M" bgColor="#ffffff" fgColor="#000000" />
          </div>
          <p className="font-mono text-lg font-bold tracking-wider">{b.reference}</p>
          <p className="text-sm font-bold">Admit {admit}</p>
          <p className="text-xs text-muted">Show this QR code at the gate with a valid photo ID.</p>
          <p className="text-xs text-muted">Paid {formatPrice(b.total)}</p>
        </div>
      </motion.div>

      <motion.div variants={fadeUp} className="mt-6 print:hidden">
        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-5 py-3 text-sm font-bold text-primary transition-colors hover:bg-background"
        >
          <Printer className="h-4 w-4" aria-hidden /> Print or save as PDF
        </button>
      </motion.div>
    </motion.div>
  );
}