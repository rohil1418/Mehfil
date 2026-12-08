"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, CalendarDays, Hourglass, Languages, MapPin, Music2, Users, type LucideIcon } from "lucide-react";
import { ConcertPoster } from "@/features/concerts";
import { formatDate } from "@/shared/lib/format";
import { fadeUp, stagger } from "@/shared/lib/motion";
import type { Tour } from "../types";
import { ShareButton } from "@/shared/components/ShareButton";

export function TourHeader({ tour: t }: { tour: Tour }) {
  const first = t.shows[0];
  const multiVenue = new Set(t.shows.map((s) => s.venue)).size > 1;

  const rows: { icon: LucideIcon; text: string }[] = [];
  if (first) {
    const date = formatDate(first.date, { weekday: "short", day: "numeric", month: "short", year: "numeric" });
    rows.push({ icon: CalendarDays, text: t.shows.length > 1 ? `${date} onwards` : date });
  }
  rows.push({ icon: Users, text: `Age limit – ${t.ageLimit}` });
  rows.push({ icon: Languages, text: t.language });
  rows.push({ icon: Music2, text: [t.genre, ...t.tags].join(", ") });
  if (t.duration) rows.push({ icon: Hourglass, text: t.duration });
  if (first) rows.push({ icon: MapPin, text: multiVenue ? "Multiple venues" : first.venue });

  return (
    <motion.section variants={stagger} initial="hidden" animate="show" className="mx-auto max-w-6xl px-4 pt-8">
      <motion.div variants={fadeUp}>
        <Link href="/" className="inline-flex items-center gap-1 text-sm text-muted transition-colors hover:text-primary">
          <ArrowLeft className="h-4 w-4" aria-hidden /> All concerts
        </Link>
        <div className="mt-3 flex items-start justify-between gap-4">
          <h1 className="font-display text-3xl font-extrabold md:text-5xl">
            {t.artist} – {t.title}
          </h1>
          <ShareButton
            path={`/tours/${t.id}`}
            title={`${t.artist} – ${t.title}`}
            text={`Book tickets for ${t.artist} – ${t.title} on Mehfil.`}
          />
        </div>
      </motion.div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
        <motion.div variants={fadeUp}>
          <ConcertPoster
            image={t.image}
            colors={t.colors}
            priority
            sizes="(min-width: 1024px) 780px, 100vw"
            className="flex aspect-video items-end rounded-3xl p-6 text-white"
          >
            <span className="relative font-display text-4xl font-extrabold md:text-6xl">{t.artist}</span>
          </ConcertPoster>
        </motion.div>

        <motion.aside variants={fadeUp} className="self-start rounded-2xl border border-line bg-surface p-5">
          <ul className="space-y-4">
            {rows.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3 text-sm">
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />
                <span>{text}</span>
              </li>
            ))}
          </ul>
          <a
            href="#shows"
            className="mt-5 block rounded-xl bg-accent px-5 py-3 text-center font-bold text-white transition-transform hover:scale-[1.02] active:scale-95"
          >
            Select a show
          </a>
        </motion.aside>
      </div>
    </motion.section>
  );
}