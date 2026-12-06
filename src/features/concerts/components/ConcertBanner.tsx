"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import type { Concert } from "../types";
import { formatDate } from "@/shared/lib/format";
import { fadeUp, stagger } from "@/shared/lib/motion";
import { ConcertPoster } from "./ConcertPoster";

export function ConcertBanner({ concert: c }: { concert: Concert }) {
  return (
    <ConcertPoster image={c.image} colors={c.colors} priority sizes="100vw" className="text-white">
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
      <motion.div
        aria-hidden
        className="absolute -right-16 top-0 h-80 w-80 rounded-full bg-white/20 blur-3xl"
        animate={{ x: [0, -50, 0], y: [0, 40, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="relative mx-auto max-w-6xl px-4 pb-10 pt-6 md:pb-14">
        <Link
          href={c.tourId ? `/tours/${c.tourId}` : "/"}
          className="inline-flex items-center gap-1 text-sm text-white/80 transition-colors hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden /> {c.tourId ? "All shows" : "All concerts"}
        </Link>

        <motion.div variants={stagger} initial="hidden" animate="show" className="mt-16 md:mt-24">
          <motion.span
            variants={fadeUp}
            className="inline-block rounded-full bg-white/20 px-3 py-1 text-sm font-medium backdrop-blur"
          >
            {c.genre}
          </motion.span>
          <motion.h1 variants={fadeUp} className="mt-3 font-display text-5xl font-extrabold leading-none md:text-8xl">
            {c.artist}
          </motion.h1>
          <motion.p variants={fadeUp} className="mt-3 text-xl md:text-2xl">
            {c.tour}
          </motion.p>
          <motion.p variants={fadeUp} className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-white/90">
            <span>
              {formatDate(c.date, { weekday: "short", day: "numeric", month: "long", year: "numeric" })}
            </span>
            <span>
              {c.venue}, {c.city}
            </span>
          </motion.p>
        </motion.div>
      </div>
    </ConcertPoster>
  );
}