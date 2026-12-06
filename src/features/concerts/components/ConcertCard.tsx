import Link from "next/link";
import { CalendarDays, MapPin } from "lucide-react";
import type { Listing } from "../types";
import { summarizeCities } from "../utils";
import { formatDateRange, formatPrice } from "@/shared/lib/format";
import { ConcertPoster } from "./ConcertPoster";

export function ConcertCard({ listing: l }: { listing: Listing }) {
  return (
    <Link
      href={l.href}
      className="group block overflow-hidden rounded-2xl border border-line bg-surface transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10"
    >
      <ConcertPoster
        image={l.image}
        colors={l.colors}
        sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
        className="flex h-44 items-end p-4"
      >
        <div className="absolute inset-0 bg-black/0 transition group-hover:bg-black/10" />
        <span className="relative font-display text-3xl font-extrabold leading-none text-white">{l.artist}</span>
        <span className="absolute right-3 top-3 rounded-lg bg-white/90 px-2.5 py-1 text-xs font-bold text-primary">
          {formatDateRange(l.firstDate, l.lastDate)}
        </span>
      </ConcertPoster>
      <div className="space-y-1.5 p-4">
        <h3 className="font-display text-lg font-bold">{l.title}</h3>
        <p className="flex items-center gap-1.5 text-sm text-muted">
          <MapPin className="h-4 w-4" aria-hidden /> {summarizeCities(l.cities)}
        </p>
        <p className="flex items-center gap-1.5 text-sm text-muted">
          <CalendarDays className="h-4 w-4" aria-hidden /> {l.shows} {l.shows === 1 ? "show" : "shows"}
        </p>
        <div className="flex items-center justify-between pt-3">
          <span className="rounded-md bg-background px-2 py-0.5 text-xs text-muted">{l.genre}</span>
          <span className="text-sm">
            {l.fromPrice === null ? (
              <b className="text-accent">Sold out</b>
            ) : (
              <>
                from <b>{formatPrice(l.fromPrice)}</b>
              </>
            )}
          </span>
        </div>
      </div>
    </Link>
  );
}