"use server";
import { z } from "zod";
import type { ActionResult, ConfirmedBooking } from "@/features/bookings";
import { BookingError } from "@/features/bookings/server";
import { PaymentError, createPaymentOrder, verifyAndConfirm } from "./services/payment.service";
import type { PaymentOrder } from "./types";

const verifySchema = z.object({
  bookingId: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
});

function fail(e: unknown): { ok: false; error: string } {
  if (e instanceof BookingError || e instanceof PaymentError) return { ok: false, error: e.message };
  console.error(e);
  return { ok: false, error: "Something went wrong. Please try again." };
}

export async function createPaymentOrderAction(bookingId: string): Promise<ActionResult<PaymentOrder>> {
  try {
    return { ok: true, data: await createPaymentOrder(bookingId) };
  } catch (e) {
    return fail(e);
  }
}

export async function verifyPaymentAction(raw: unknown): Promise<ActionResult<ConfirmedBooking>> {
  const parsed = verifySchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Invalid payment response." };

  try {
    const result = await verifyAndConfirm({
      bookingId: parsed.data.bookingId,
      razorpayPaymentId: parsed.data.razorpay_payment_id,
      razorpaySignature: parsed.data.razorpay_signature,
    });
    return { ok: true, data: result };
  } catch (e) {
    return fail(e);
  }
}