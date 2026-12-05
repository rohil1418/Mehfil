import Link from "next/link";
import { formatDate } from "@/shared/lib/format";
import type { AdminConcertRow } from "../types";
import { DeleteConcertButton } from "./DeleteConcertButton";

export function ConcertsTable({ rows }: { rows: AdminConcertRow[] }) {
  if (rows.length === 0) return <p className="py-12 text-center text-muted">No concerts yet. Create the first one.</p>;

  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
      <table className="w-full min-w-[820px] text-left text-sm">
        <thead className="border-b border-line text-xs uppercase tracking-wide text-muted">
          <tr>
            <th className="px-4 py-3">Concert</th>
            <th className="px-4 py-3">Date</th>
            <th className="px-4 py-3">Venue</th>
            <th className="px-4 py-3">Sold</th>
            <th className="px-4 py-3">Bookings</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((c) => (
            <tr key={c.id}>
              <td className="px-4 py-3">
                <Link href={`/concerts/${c.id}`} className="font-bold hover:text-primary">
                  {c.artist}
                </Link>
                <p className="text-xs text-muted">
                  {c.tour} · {c.genre}
                </p>
              </td>
              <td className="px-4 py-3">{formatDate(c.date, { day: "numeric", month: "short", year: "numeric" })}</td>
              <td className="px-4 py-3">
                {c.venue}
                <p className="text-xs text-muted">{c.city}</p>
              </td>
              <td className="px-4 py-3">
                {c.sold}/{c.capacity}
              </td>
              <td className="px-4 py-3">{c.bookings}</td>
              <td className="px-4 py-3">
                <div className="flex items-center justify-end gap-4">
                  <Link href={`/admin/concerts/${c.id}/edit`} className="text-sm font-bold text-primary">
                    Edit
                  </Link>
                  <DeleteConcertButton
                    id={c.id}
                    name={c.artist}
                    blockedReason={c.bookings > 0 ? "Has bookings, can't be deleted" : undefined}
                  />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}