import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { Concert } from "@/features/concerts";
import { formatDate } from "@/shared/lib/format";

export function ShowsList({ shows }: { shows: Concert[] }) {
  if (shows.length === 0) return null;

  return (
    <section>
      <h2 className="font-display text-2xl font-bold">All shows</h2>
      <ul className="mt-2 divide-y divide-line border-y border-line">
        {shows.map((c) => (
          <li key={c.id}>
            <Link
              href={`/concerts/${c.id}`}
              className="flex items-center justify-between gap-3 py-4 transition-colors hover:text-primary"
            >
              <span>
                <span className="font-bold">
                  {formatDate(c.date, { day: "numeric", month: "long" })}, {c.city}
                </span>
                <span className="block text-sm text-muted">
                  {c.venue} · {c.time}
                </span>
              </span>
              <ChevronRight className="h-5 w-5 shrink-0" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}