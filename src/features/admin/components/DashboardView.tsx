"use client";
import { motion } from "framer-motion";
import { CalendarDays, IndianRupee, ReceiptText, Ticket, type LucideIcon } from "lucide-react";
import { formatDate, formatPrice } from "@/shared/lib/format";
import { ease, fadeUp, stagger } from "@/shared/lib/motion";
import type { DashboardData } from "../types";

function StatCard({ icon: Icon, label, value, hint }: { icon: LucideIcon; label: string; value: string; hint?: string }) {
  return (
    <motion.div variants={fadeUp} className="rounded-2xl border border-line bg-surface p-5">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-background text-primary">
        <Icon className="h-5 w-5" aria-hidden />
      </span>
      <p className="mt-3 text-sm text-muted">{label}</p>
      <p className="font-display text-3xl font-extrabold">{value}</p>
      {hint && <p className="text-xs text-muted">{hint}</p>}
    </motion.div>
  );
}

export function DashboardView({ data }: { data: DashboardData }) {
  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={IndianRupee}
          label="Total collected"
          value={formatPrice(data.revenue)}
          hint="Includes convenience fee and GST"
        />
        <StatCard icon={ReceiptText} label="Confirmed bookings" value={String(data.bookings)} />
        <StatCard icon={Ticket} label="Tickets sold" value={String(data.tickets)} />
        <StatCard icon={CalendarDays} label="Upcoming concerts" value={String(data.upcoming)} />
      </div>

      <motion.section variants={fadeUp}>
        <h2 className="font-display text-2xl font-bold">Concert performance</h2>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-line bg-surface">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-line text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3">Concert</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Tickets sold</th>
                <th className="px-4 py-3">Bookings</th>
                <th className="px-4 py-3 text-right">Collected</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.concerts.map((c) => {
                const pct = c.capacity ? Math.round((c.sold / c.capacity) * 100) : 0;
                return (
                  <tr key={c.id}>
                    <td className="px-4 py-3">
                      <p className="font-bold">{c.artist}</p>
                      <p className="text-xs text-muted">
                        {c.tour} · {c.city}
                      </p>
                    </td>
                    <td className="px-4 py-3">{formatDate(c.date, { day: "numeric", month: "short", year: "numeric" })}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-2 w-32 overflow-hidden rounded-full bg-background">
                          <motion.div
                            className="h-full rounded-full bg-accent"
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{ duration: 0.8, ease }}
                          />
                        </div>
                        <span className="text-xs text-muted">
                          {c.sold}/{c.capacity} ({pct}%)
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">{c.bookings}</td>
                    <td className="px-4 py-3 text-right font-bold">{formatPrice(c.revenue)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </motion.section>
    </motion.div>
  );
}