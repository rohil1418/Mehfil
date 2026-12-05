import type { Metadata } from "next";
import { BookingsTable } from "@/features/admin";
import { getAdminBookings } from "@/features/admin/server";
import { requireAdmin } from "@/features/auth/server";

export const metadata: Metadata = { title: "Bookings | Mehfil admin" };
export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ q?: string }> };

export default async function AdminBookingsPage({ searchParams }: Props) {
  await requireAdmin("/admin/bookings");
  const { q } = await searchParams;
  const rows = await getAdminBookings(q);

  return (
    <div>
      <form action="/admin/bookings" className="mb-4 flex gap-2">
        <input
          name="q"
          defaultValue={q}
          placeholder="Search reference, name or email"
          aria-label="Search bookings"
          className="w-full max-w-md rounded-xl border border-line bg-surface px-3 py-2.5 text-sm outline-none focus:border-primary"
        />
        <button className="rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-white">Search</button>
      </form>
      <BookingsTable rows={rows} />
      <p className="mt-3 text-xs text-muted">Showing the latest 100 matching bookings.</p>
    </div>
  );
}