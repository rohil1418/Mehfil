"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import type { Listing } from "../types";
import { summarizeCities } from "../utils";
import { formatDateRange, formatPrice } from "@/shared/lib/format";
import { fadeUp, stagger } from "@/shared/lib/motion";
import { ConcertPoster } from "./ConcertPoster";

export function ConcertHero({ listing: l }: { listing: Listing }) {
  return (
    <motion.section variants={stagger} initial="hidden" animate="show" className="mx-auto max-w-6xl px-4 pt-10">
      <motion.h1
        variants={fadeUp}
        className="max-w-[14ch] font-display text-5xl font-extrabold leading-[1.05] md:text-7xl"
      >
        Live music, up close.
      </motion.h1>
      <motion.p variants={fadeUp} className="mb-8 mt-4 max-w-xl text-muted">
        Book tickets for singers and bands touring your city. Pick your zone, pay with UPI or card, and get your QR
        ticket instantly.
      </motion.p>

      <motion.div variants={fadeUp}>
        <Link
          href={l.href}
          className="group relative flex flex-col overflow-hidden rounded-3xl border border-line bg-surface md:flex-row"
        >
          <ConcertPoster
            image={l.image}
            colors={l.colors}
            priority
            sizes="(min-width: 1152px) 880px, 100vw"
            className="flex min-h-64 flex-1 flex-col justify-end p-6 text-white md:p-8"
          >
            <motion.div
              aria-hidden
              className="absolute -right-10 -top-10 h-64 w-64 rounded-full bg-white/20 blur-3xl"
              animate={{ x: [0, -40, 0], y: [0, 30, 0] }}
              transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
            />
            <span className="relative text-sm font-medium opacity-90">Now booking</span>
            <h2 className="relative font-display text-4xl font-extrabold md:text-6xl">{l.artist}</h2>
            <span className="relative mt-1 text-lg">{l.title}</span>
          </ConcertPoster>

          <div className="relative flex flex-col justify-center gap-1.5 border-t-2 border-dashed border-line p-6 md:w-64 md:border-l-2 md:border-t-0">
            <span className="absolute -left-3 -top-3 h-6 w-6 rounded-full border border-line bg-background" />
            <span className="absolute -right-3 -top-3 h-6 w-6 rounded-full border border-line bg-background md:-bottom-3 md:left-[-12px] md:right-auto md:top-auto" />
            <span className="text-sm text-muted">{summarizeCities(l.cities)}</span>
            <span className="font-display text-3xl font-extrabold leading-tight">
              {formatDateRange(l.firstDate, l.lastDate)}
            </span>
            <span className="text-sm">
              {l.shows} {l.shows === 1 ? "show" : "shows"}
            </span>
            <span className="text-sm text-muted">
              {l.fromPrice === null ? "Sold out" : `from ${formatPrice(l.fromPrice)}`}
            </span>
            <span className="mt-3 rounded-xl bg-accent px-5 py-3 text-center font-bold text-white transition group-hover:scale-[1.03]">
              {l.shows > 1 ? "View shows" : "Book tickets"}
            </span>
          </div>
        </Link>
      </motion.div>
    </motion.section>
  );
}