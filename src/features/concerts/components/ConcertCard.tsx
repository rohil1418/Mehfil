import Link from "next/link";
import { MapPin, CalendarDays } from "lucide-react";
import type { Concert } from "../types";
import { getStartingPrice } from "../utils";
import { formatDate, formatPrice } from "@/shared/lib/format";
import { ConcertPoster } from "./ConcertPoster";

export function ConcertCard({ concert: c }: { concert: Concert }) {
  return (
    <Link
      href={`/concerts/${c.id}`}
      className="group block overflow-hidden rounded-2xl border border-line bg-surface transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10"
    >
      <ConcertPoster
        image={c.image}
        colors={c.colors}
        sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
        className="flex h-44 items-end p-4"
      >
        <div className="absolute inset-0 bg-black/0 transition group-hover:bg-black/10" />
        <span className="relative font-display text-3xl font-extrabold leading-none text-white">{c.artist}</span>
        <span className="absolute right-3 top-3 rounded-lg bg-white/90 px-2.5 py-1 text-xs font-bold text-primary">
          {formatDate(c.date)}
        </span>
      </ConcertPoster>
      <div className="space-y-1.5 p-4">
        <h3 className="font-display text-lg font-bold">{c.tour}</h3>
        <p className="flex items-center gap-1.5 text-sm text-muted">
          <MapPin className="h-4 w-4" aria-hidden /> {c.venue}, {c.city}
        </p>
        <p className="flex items-center gap-1.5 text-sm text-muted">
          <CalendarDays className="h-4 w-4" aria-hidden /> {c.time}
        </p>
        <div className="flex items-center justify-between pt-3">
          <span className="rounded-md bg-background px-2 py-0.5 text-xs text-muted">{c.genre}</span>
          <span className="text-sm">
            from <b>{formatPrice(getStartingPrice(c))}</b>
          </span>
        </div>
      </div>
    </Link>
  );
}