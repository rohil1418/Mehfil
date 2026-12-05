import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/features/auth/server";
import { TicketView } from "@/features/bookings";
import { createTicketCode, getBookingByReference } from "@/features/bookings/server";

export const metadata: Metadata = { title: "Your ticket | Mehfil" };
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ reference: string }> };

export default async function TicketPage({ params }: Props) {
  const { reference } = await params;

  const session = await getSession();
  if (!session) redirect(`/login?next=${encodeURIComponent(`/bookings/${reference}`)}`);

  const booking = await getBookingByReference(reference, session.user.id);
  if (!booking) notFound();

  return <TicketView booking={booking} qrValue={createTicketCode(booking.reference)} />;
}