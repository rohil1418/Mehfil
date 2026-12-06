import Link from "next/link";
import { ConcertPoster, getStartingPrice, type Concert } from "@/features/concerts";
import { formatDate, formatPrice } from "@/shared/lib/format";

export function ShowCard({ show: c }: { show: Concert }) {
  const price = getStartingPrice(c);
  const soldOut = !Number.isFinite(price);

  return (
    <Link href={`/concerts/${c.id}`} className="group block">
      <ConcertPoster
        image={c.image}
        colors={c.colors}
        sizes="(min-width: 1024px) 280px, (min-width: 640px) 33vw, 50vw"
        className="flex aspect-[4/3] items-end rounded-2xl p-4 text-white transition duration-300 group-hover:-translate-y-1 group-hover:shadow-xl group-hover:shadow-primary/20"
      >
        <span className="relative font-display text-2xl font-extrabold uppercase leading-tight">{c.city}</span>
      </ConcertPoster>
      <p className="mt-3 inline-block rounded-lg bg-surface px-2.5 py-1 text-xs font-medium text-muted ring-1 ring-line">
        {formatDate(c.date, { weekday: "short", day: "numeric", month: "short" })}
      </p>
      <h3 className="mt-2 font-bold leading-snug">
        {c.artist} – {c.tour}, {c.city}
      </h3>
      <p className="text-sm text-muted">{c.venue}</p>
      <p className="mt-1 text-sm font-bold">{soldOut ? "Sold out" : `${formatPrice(price)} onwards`}</p>
    </Link>
  );
}