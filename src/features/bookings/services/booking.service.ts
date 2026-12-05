import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/shared/lib/db";
import type { BookingSummary } from "../types";
import { MAX_PER_BOOKING, MAX_PER_TIER, calculatePricing } from "@/features/tickets";

export const HOLD_MINUTES = 10;

export class BookingError extends Error {}

export interface CreateBookingInput {
  concertId: string;
  customer: { name: string; email: string; phone: string };
  items: { tier: string; quantity: number }[];
}

export async function createBooking(input: CreateBookingInput, userId?: string) {
  await releaseExpiredHolds();

  const concert = await db.concert.findUnique({
    where: { id: input.concertId },
    include: { tiers: true },
  });
  if (!concert) throw new BookingError("Concert not found.");

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  if (concert.date < today) throw new BookingError("This concert has already happened.");

  const quantities: Record<string, number> = {};
  for (const { tier, quantity } of input.items) {
    if (!concert.tiers.some((t) => t.name === tier)) throw new BookingError(`Unknown ticket category: ${tier}.`);
    quantities[tier] = (quantities[tier] ?? 0) + quantity;
  }

  const counts = Object.values(quantities);
  if (counts.some((q) => q > MAX_PER_TIER) || counts.reduce((a, b) => a + b, 0) > MAX_PER_BOOKING) {
    throw new BookingError("Ticket limit exceeded.");
  }

  const pricing = calculatePricing(concert, quantities);
  const tierId = (name: string) => concert.tiers.find((t) => t.name === name)!.id;
  const expiresAt = new Date(Date.now() + HOLD_MINUTES * 60_000);

  return db.$transaction(async (tx) => {
    for (const line of pricing.lines) {
      const updated = await tx.$executeRaw`
        UPDATE "TicketTier"
        SET "held" = "held" + ${line.quantity}
        WHERE "id" = ${tierId(line.name)}
          AND "capacity" - "sold" - "held" >= ${line.quantity}`;
      if (updated === 0) throw new BookingError(`Not enough ${line.name} tickets left. Please choose fewer tickets.`);
    }

    return tx.booking.create({
      data: {
        reference: `MEH-${randomBytes(4).toString("hex").toUpperCase()}`,
        userId: userId ?? null,
        concertId: concert.id,
        customerName: input.customer.name,
        customerEmail: input.customer.email,
        customerPhone: input.customer.phone,
        subtotal: pricing.subtotal,
        fee: pricing.fee,
        gst: pricing.gst,
        total: pricing.total,
        expiresAt,
        items: {
          create: pricing.lines.map((l) => ({
            tierId: tierId(l.name),
            quantity: l.quantity,
            unitPrice: l.price,
          })),
        },
      },
    });
  });
}

export async function confirmBooking(bookingId: string) {
  return db.$transaction(async (tx) => {
    const claimed = await tx.booking.updateMany({
      where: { id: bookingId, status: "PENDING" },
      data: { status: "CONFIRMED", expiresAt: null },
    });

    const booking = await tx.booking.findUnique({ where: { id: bookingId }, include: { items: true } });
    if (!booking) throw new BookingError("Booking not found.");

    if (claimed.count === 0) {
      if (booking.status === "CONFIRMED") return booking;
      throw new BookingError("This booking has expired. Please try again.");
    }

    for (const item of booking.items) {
      await tx.ticketTier.update({
        where: { id: item.tierId },
        data: { held: { decrement: item.quantity }, sold: { increment: item.quantity } },
      });
    }
    return booking;
  });
}

async function release(id: string, status: "EXPIRED" | "CANCELLED", onlyIfExpired: boolean) {
  await db.$transaction(async (tx) => {
    const claimed = await tx.booking.updateMany({
      where: { id, status: "PENDING", ...(onlyIfExpired ? { expiresAt: { lt: new Date() } } : {}) },
      data: { status },
    });
    if (claimed.count === 0) return;

    const items = await tx.bookingItem.findMany({ where: { bookingId: id } });
    for (const item of items) {
      await tx.ticketTier.update({
        where: { id: item.tierId },
        data: { held: { decrement: item.quantity } },
      });
    }
  });
}

export const cancelBooking = (id: string) => release(id, "CANCELLED", false);

export async function releaseExpiredHolds() {
  const expired = await db.booking.findMany({
    where: { status: "PENDING", expiresAt: { lt: new Date() } },
    select: { id: true },
  });
  for (const { id } of expired) await release(id, "EXPIRED", true);
}

const bookingInclude = {
  concert: { include: { artist: true, venue: true } },
  items: { include: { tier: true } },
} satisfies Prisma.BookingInclude;

type BookingRow = Prisma.BookingGetPayload<{ include: typeof bookingInclude }>;

const toSummary = (b: BookingRow): BookingSummary => ({
  reference: b.reference,
  total: b.total,
  customerName: b.customerName,
  createdAt: b.createdAt.toISOString(),
  concert: {
    id: b.concert.id,
    artist: b.concert.artist.name,
    tour: b.concert.tour,
    venue: b.concert.venue.name,
    address: b.concert.venue.address,
    city: b.concert.venue.city,
    date: b.concert.date.toISOString().slice(0, 10),
    time: b.concert.time,
    doorsOpen: b.concert.doorsOpen,
    colors: [b.concert.colorFrom, b.concert.colorTo],
  },
  items: b.items.map((i) => ({ tier: i.tier.name, quantity: i.quantity, unitPrice: i.unitPrice })),
});

export async function getUserBookings(userId: string): Promise<BookingSummary[]> {
  const rows = await db.booking.findMany({
    where: { userId, status: "CONFIRMED" },
    include: bookingInclude,
    orderBy: { createdAt: "desc" },
  });
  return rows.map(toSummary);
}

export async function getBookingByReference(reference: string, userId: string) {
  const row = await db.booking.findFirst({
    where: { reference, userId, status: "CONFIRMED" },
    include: bookingInclude,
  });
  return row ? toSummary(row) : null;
}

export function createTicketCode(reference: string) {
  const secret = process.env.TICKET_SECRET;
  if (!secret) throw new Error("Missing TICKET_SECRET in .env");
  const signature = createHmac("sha256", secret).update(reference).digest("base64url").slice(0, 16);
  return `${reference}.${signature}`;
}

export function verifyTicketCode(code: string): string | null {
  const [reference, signature, ...rest] = code.trim().split(".");
  if (!reference || !signature || rest.length > 0) return null;

  const expected = Buffer.from(createTicketCode(reference).split(".")[1]);
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given) ? reference : null;
}