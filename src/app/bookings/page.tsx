import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/features/auth/server";
import { BookingList } from "@/features/bookings";
import { getUserBookings } from "@/features/bookings/server";

export const metadata: Metadata = { title: "My Bookings | Mehfil" };
export const dynamic = "force-dynamic";

export default async function BookingsPage() {
  const session = await getSession();
  if (!session) redirect("/login?next=/bookings");

  const bookings = await getUserBookings(session.user.id);
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = bookings.filter((b) => b.concert.date >= today);
  const past = bookings.filter((b) => b.concert.date < today);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="mb-8 font-display text-4xl font-extrabold">My Bookings</h1>
      <BookingList upcoming={upcoming} past={past} />
    </div>
  );
}