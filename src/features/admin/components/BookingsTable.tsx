import { formatDate, formatDateTime, formatPrice } from "@/shared/lib/format";
import { cn } from "@/shared/lib/utils";
import type { AdminBookingRow } from "../types";

const badge: Record<string, string> = {
  CONFIRMED: "bg-emerald-500/15 text-emerald-600",
  PENDING: "bg-amber-500/15 text-amber-600",
  CANCELLED: "bg-line text-muted",
  EXPIRED: "bg-line text-muted",
};

export function BookingsTable({ rows }: { rows: AdminBookingRow[] }) {
  if (rows.length === 0) return <p className="py-12 text-center text-muted">No bookings found.</p>;

  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
      <table className="w-full min-w-[900px] text-left text-sm">
        <thead className="border-b border-line text-xs uppercase tracking-wide text-muted">
          <tr>
            <th className="px-4 py-3">Reference</th>
            <th className="px-4 py-3">Customer</th>
            <th className="px-4 py-3">Concert</th>
            <th className="px-4 py-3">Tickets</th>
            <th className="px-4 py-3">Total</th>
            <th className="px-4 py-3">Booked</th>
            <th className="px-4 py-3">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((b) => (
            <tr key={b.id}>
              <td className="px-4 py-3 font-mono font-bold">{b.reference}</td>
              <td className="px-4 py-3">
                <p className="font-medium">{b.customerName}</p>
                <p className="text-xs text-muted">{b.customerEmail}</p>
              </td>
              <td className="px-4 py-3">
                <p>{b.concert}</p>
                <p className="text-xs text-muted">
                  {formatDate(b.date, { day: "numeric", month: "short", year: "numeric" })}
                </p>
              </td>
              <td className="px-4 py-3">{b.tickets}</td>
              <td className="px-4 py-3 font-bold">{formatPrice(b.total)}</td>
              <td className="px-4 py-3 text-xs text-muted">{formatDateTime(b.createdAt)}</td>
              <td className="px-4 py-3">
                <span className={cn("rounded-md px-2 py-0.5 text-xs font-bold", badge[b.status] ?? "bg-line text-muted")}>
                  {b.status}
                </span>
                {b.checkedInAt && <p className="mt-1 text-xs text-muted">Checked in {formatDateTime(b.checkedInAt)}</p>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}