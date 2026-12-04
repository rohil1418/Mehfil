"use server";
import { z } from "zod";
import { getSession } from "@/features/auth/server";
import { MAX_PER_TIER } from "@/features/tickets";
import { BookingError, cancelBooking, confirmBooking, createBooking } from "./services/booking.service";
import type { ActionResult, ConfirmedBooking, CreatedBooking } from "./types";

const createSchema = z.object({
  concertId: z.string().min(1),
  customer: z.object({
    name: z.string().trim().min(2).max(100),
    email: z.string().trim().regex(/^\S+@\S+\.\S+$/),
    phone: z.string().regex(/^[6-9]\d{9}$/),
  }),
  items: z
    .array(z.object({ tier: z.string().min(1), quantity: z.number().int().min(1).max(MAX_PER_TIER) }))
    .min(1),
});

function fail(e: unknown): { ok: false; error: string } {
  if (e instanceof BookingError) return { ok: false, error: e.message };
  console.error(e);
  return { ok: false, error: "Something went wrong. Please try again." };
}

export async function createBookingAction(raw: unknown): Promise<ActionResult<CreatedBooking>> {
  const parsed = createSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Please check your details and tickets." };

  try {
    const session = await getSession();
    const b = await createBooking(parsed.data, session?.user.id);
    return {
      ok: true,
      data: { bookingId: b.id, reference: b.reference, total: b.total, expiresAt: b.expiresAt!.toISOString() },
    };
  } catch (e) {
    return fail(e);
  }
}

export async function confirmBookingAction(bookingId: string): Promise<ActionResult<ConfirmedBooking>> {
  try {
    const b = await confirmBooking(bookingId);
    return { ok: true, data: { reference: b.reference, total: b.total } };
  } catch (e) {
    return fail(e);
  }
}

export async function cancelBookingAction(bookingId: string): Promise<ActionResult<null>> {
  try {
    await cancelBooking(bookingId);
    return { ok: true, data: null };
  } catch (e) {
    return fail(e);
  }
}