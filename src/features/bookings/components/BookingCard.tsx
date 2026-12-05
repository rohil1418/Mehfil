import Link from "next/link";
import { CalendarDays, MapPin, QrCode } from "lucide-react";
import { formatDate, formatPrice } from "@/shared/lib/format";
import { cn } from "@/shared/lib/utils";
import type { BookingSummary } from "../types";

export function BookingCard({ booking: b, past }: { booking: BookingSummary; past?: boolean }) {
  const c = b.concert;
  const tickets = b.items.map((i) => `${i.quantity} × ${i.tier}`).join(", ");

  return (
    <Link
      href={`/bookings/${b.reference}`}
      className={cn(
        "group flex overflow-hidden rounded-2xl border border-line bg-surface transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/10",
        past && "opacity-70"
      )}
    >
      <div
        className="flex w-28 shrink-0 flex-col justify-end p-3 text-white"
        style={{ background: `linear-gradient(135deg, ${c.colors[0]}, ${c.colors[1]})` }}
      >
        <span className="font-display text-4xl font-extrabold leading-none">{formatDate(c.date, { day: "numeric" })}</span>
        <span className="text-sm">{formatDate(c.date, { month: "short", year: "numeric" })}</span>
      </div>
      <div className="min-w-0 flex-1 space-y-1 p-4">
        <h3 className="truncate font-display text-xl font-bold">{c.artist}</h3>
        <p className="truncate text-sm text-muted">{c.tour}</p>
        <p className="flex items-center gap-1.5 text-sm text-muted">
          <MapPin className="h-4 w-4 shrink-0" aria-hidden />
          <span className="truncate">
            {c.venue}, {c.city}
          </span>
        </p>
        <p className="flex items-center gap-1.5 text-sm text-muted">
          <CalendarDays className="h-4 w-4 shrink-0" aria-hidden /> {c.time}
        </p>
        <div className="flex items-center justify-between gap-3 pt-2 text-sm">
          <span className="truncate">{tickets}</span>
          <span className="shrink-0 font-bold">{formatPrice(b.total)}</span>
        </div>
        <p className="flex items-center gap-1.5 pt-1 text-sm font-bold text-primary">
          <QrCode className="h-4 w-4" aria-hidden /> View ticket
        </p>
      </div>
    </Link>
  );
}