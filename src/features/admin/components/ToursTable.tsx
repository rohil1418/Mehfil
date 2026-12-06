import Link from "next/link";
import type { AdminTourRow } from "../types";
import { DeleteConcertButton } from "./DeleteConcertButton";

export function ToursTable({ rows }: { rows: AdminTourRow[] }) {
  if (rows.length === 0) return <p className="py-12 text-center text-muted">No tours yet. Create the first one.</p>;

  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="border-b border-line text-xs uppercase tracking-wide text-muted">
          <tr>
            <th className="px-4 py-3">Tour</th>
            <th className="px-4 py-3">Genre</th>
            <th className="px-4 py-3">Shows</th>
            <th className="px-4 py-3">Photos</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((t) => (
            <tr key={t.id}>
              <td className="px-4 py-3">
                <Link href={`/tours/${t.id}`} className="font-bold hover:text-primary">
                  {t.artist}
                </Link>
                <p className="text-xs text-muted">{t.title}</p>
              </td>
              <td className="px-4 py-3">{t.genre}</td>
              <td className="px-4 py-3">{t.shows}</td>
              <td className="px-4 py-3">{t.photos}</td>
              <td className="px-4 py-3">
                <div className="flex items-center justify-end gap-4">
                  <Link href={`/admin/tours/${t.id}/edit`} className="text-sm font-bold text-primary">
                    Edit
                  </Link>
                  <DeleteConcertButton
                    kind="tour"
                    id={t.id}
                    name={t.title}
                    blockedReason={t.shows > 0 ? "Has shows, can't be deleted" : undefined}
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