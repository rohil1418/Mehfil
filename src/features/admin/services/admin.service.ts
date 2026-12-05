import "server-only";
import { db } from "@/shared/lib/db";
import { verifyTicketCode } from "@/features/bookings/server";
import type { AdminBookingRow, CheckInResult, DashboardData } from "../types";

const isoDate = (d: Date) => d.toISOString().slice(0, 10);

export async function getDashboard(): Promise<DashboardData> {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const [totals, ticketTotals, concerts, perConcert] = await Promise.all([
    db.booking.aggregate({ where: { status: "CONFIRMED" }, _sum: { total: true }, _count: { _all: true } }),
    db.bookingItem.aggregate({ where: { booking: { status: "CONFIRMED" } }, _sum: { quantity: true } }),
    db.concert.findMany({ include: { artist: true, venue: true, tiers: true }, orderBy: { date: "asc" } }),
    db.booking.groupBy({
      by: ["concertId"],
      where: { status: "CONFIRMED" },
      _sum: { total: true },
      _count: { _all: true },
    }),
  ]);

  const byConcert = new Map(perConcert.map((p) => [p.concertId, p]));

  return {
    revenue: totals._sum.total ?? 0,
    bookings: totals._count._all,
    tickets: ticketTotals._sum.quantity ?? 0,
    upcoming: concerts.filter((c) => c.date >= today).length,
    concerts: concerts.map((c) => ({
      id: c.id,
      artist: c.artist.name,
      tour: c.tour,
      city: c.venue.city,
      date: isoDate(c.date),
      sold: c.tiers.reduce((s, t) => s + t.sold, 0),
      capacity: c.tiers.reduce((s, t) => s + t.capacity, 0),
      bookings: byConcert.get(c.id)?._count._all ?? 0,
      revenue: byConcert.get(c.id)?._sum.total ?? 0,
    })),
  };
}

export async function getAdminBookings(q?: string): Promise<AdminBookingRow[]> {
  const term = q?.trim();
  const rows = await db.booking.findMany({
    where: term
      ? {
          OR: [
            { reference: { contains: term, mode: "insensitive" } },
            { customerEmail: { contains: term, mode: "insensitive" } },
            { customerName: { contains: term, mode: "insensitive" } },
          ],
        }
      : undefined,
    include: { concert: { include: { artist: true } }, items: { include: { tier: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return rows.map((b) => ({
    id: b.id,
    reference: b.reference,
    customerName: b.customerName,
    customerEmail: b.customerEmail,
    concert: `${b.concert.artist.name} – ${b.concert.tour}`,
    date: isoDate(b.concert.date),
    tickets: b.items.map((i) => `${i.quantity} × ${i.tier.name}`).join(", "),
    total: b.total,
    status: b.status,
    createdAt: b.createdAt.toISOString(),
    checkedInAt: b.checkedInAt?.toISOString() ?? null,
  }));
}

export async function checkIn(code: string): Promise<CheckInResult> {
  const reference = verifyTicketCode(code);
  if (!reference) return { kind: "invalid" };

  const booking = await db.booking.findUnique({
    where: { reference },
    include: { concert: { include: { artist: true } }, items: { include: { tier: true } } },
  });
  if (!booking || booking.status !== "CONFIRMED") return { kind: "invalid" };

  const detail = {
    reference: booking.reference,
    name: booking.customerName,
    concert: `${booking.concert.artist.name} – ${booking.concert.tour}`,
    date: isoDate(booking.concert.date),
    admit: booking.items.reduce((s, i) => s + i.quantity, 0),
    tickets: booking.items.map((i) => `${i.quantity} × ${i.tier.name}`).join(", "),
  };

  const claimed = await db.booking.updateMany({
    where: { id: booking.id, checkedInAt: null },
    data: { checkedInAt: new Date() },
  });
  if (claimed.count === 1) return { kind: "ok", ...detail };

  const fresh = await db.booking.findUnique({ where: { id: booking.id }, select: { checkedInAt: true } });
  return { kind: "already", checkedInAt: (fresh?.checkedInAt ?? new Date()).toISOString(), ...detail };
}