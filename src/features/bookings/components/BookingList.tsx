"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { fadeUp, stagger } from "@/shared/lib/motion";
import type { BookingSummary } from "../types";
import { BookingCard } from "./BookingCard";

function Section({ title, bookings, past }: { title: string; bookings: BookingSummary[]; past?: boolean }) {
  if (bookings.length === 0) return null;
  return (
    <section>
      <motion.h2 variants={fadeUp} className="font-display text-2xl font-bold">
        {title}
      </motion.h2>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {bookings.map((b) => (
          <motion.div key={b.reference} variants={fadeUp}>
            <BookingCard booking={b} past={past} />
          </motion.div>
        ))}
      </div>
    </section>
  );
}

export function BookingList({ upcoming, past }: { upcoming: BookingSummary[]; past: BookingSummary[] }) {
  if (upcoming.length + past.length === 0) {
    return (
      <div className="py-20 text-center">
        <h2 className="font-display text-3xl font-extrabold">No bookings yet</h2>
        <p className="mt-2 text-muted">Your tickets will show up here once you book a concert.</p>
        <Link href="/" className="mt-6 inline-block rounded-xl bg-accent px-6 py-3 font-bold text-white">
          Browse concerts
        </Link>
      </div>
    );
  }

  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-10">
      <Section title="Upcoming" bookings={upcoming} />
      <Section title="Past" bookings={past} past />
    </motion.div>
  );
}