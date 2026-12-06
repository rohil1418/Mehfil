"use client";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search } from "lucide-react";
import { GENRES, type Genre, type Listing } from "../types";
import { ConcertCard } from "./ConcertCard";
import { cn } from "@/shared/lib/utils";
import { ease } from "@/shared/lib/motion";

export function ConcertExplorer({ listings }: { listings: Listing[] }) {
  const [genre, setGenre] = useState<Genre | "All">("All");
  const [city, setCity] = useState("All");
  const [query, setQuery] = useState("");

  const cities = useMemo(() => ["All", ...Array.from(new Set(listings.flatMap((l) => l.cities)))], [listings]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return listings.filter(
      (l) =>
        (genre === "All" || l.genre === genre) &&
        (city === "All" || l.cities.includes(city)) &&
        (!q || `${l.artist} ${l.title} ${l.cities.join(" ")}`.toLowerCase().includes(q))
    );
  }, [listings, genre, city, query]);

  return (
    <section className="mx-auto max-w-6xl px-4 pt-14">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="font-display text-3xl font-extrabold">Upcoming concerts</h2>
          <p className="text-sm text-muted" aria-live="polite">
            {filtered.length} {filtered.length === 1 ? "event" : "events"} found
          </p>
        </div>
        <div className="flex gap-2">
          <label className="relative flex-1 md:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search artist, city or tour"
              aria-label="Search concerts"
              className="w-full rounded-xl border border-line bg-surface py-2.5 pl-9 pr-3 text-sm outline-none focus:border-primary"
            />
          </label>
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            aria-label="City"
            className="rounded-xl border border-line bg-surface px-3 text-sm outline-none focus:border-primary"
          >
            {cities.map((c) => (
              <option key={c} value={c}>
                {c === "All" ? "All cities" : c}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="my-6 flex flex-wrap gap-2" role="group" aria-label="Genre">
        {(["All", ...GENRES] as const).map((g) => (
          <button
            key={g}
            onClick={() => setGenre(g)}
            className={cn(
              "relative rounded-full border border-line bg-surface px-4 py-1.5 text-sm transition-colors",
              genre === g ? "border-transparent text-white" : "hover:border-primary"
            )}
          >
            {genre === g && (
              <motion.span
                layoutId="genre-pill"
                className="absolute inset-0 rounded-full bg-primary"
                transition={{ type: "spring", stiffness: 500, damping: 35 }}
              />
            )}
            <span className="relative">{g}</span>
          </button>
        ))}
      </div>

      <motion.div layout className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence>
          {filtered.map((l) => (
            <motion.div
              key={l.id}
              layout
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.35, ease }}
            >
              <ConcertCard listing={l} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {filtered.length === 0 && (
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-16 text-center text-muted">
          No concerts match your search. Try another city or genre.
        </motion.p>
      )}
    </section>
  );
}