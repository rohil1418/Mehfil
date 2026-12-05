import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { db } from "@/shared/lib/db";
import { BookingError, confirmBooking } from "@/features/bookings/server";
import { getKeys, getRazorpay } from "./razorpay";

export class PaymentError extends Error {}

export async function createPaymentOrder(bookingId: string) {
  const booking = await db.booking.findUnique({ where: { id: bookingId }, include: { payment: true } });
  if (!booking) throw new BookingError("Booking not found.");
  if (booking.status !== "PENDING") throw new BookingError("This booking is no longer active. Please try again.");
  if (booking.expiresAt && booking.expiresAt < new Date()) {
    throw new BookingError("Your ticket hold expired. Please try again.");
  }

  let orderId = booking.payment?.providerOrderId;
  if (!orderId) {
    const order = await getRazorpay().orders.create({
      amount: booking.total * 100,
      currency: "INR",
      receipt: booking.reference,
    });
    orderId = order.id;
    await db.payment.create({ data: { bookingId, providerOrderId: orderId, amount: booking.total } });
  }

  return { orderId, amount: booking.total * 100, currency: "INR" as const, keyId: getKeys().keyId };
}

export async function verifyAndConfirm(input: {
  bookingId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}) {
  const payment = await db.payment.findUnique({ where: { bookingId: input.bookingId } });
  if (!payment?.providerOrderId) throw new PaymentError("Payment not found.");

  const expected = createHmac("sha256", getKeys().keySecret)
    .update(`${payment.providerOrderId}|${input.razorpayPaymentId}`)
    .digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(input.razorpaySignature);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    await db.payment.updateMany({ where: { id: payment.id, status: "CREATED" }, data: { status: "FAILED" } });
    throw new PaymentError("Payment verification failed.");
  }

  await db.payment.updateMany({
    where: { id: payment.id, status: "CREATED" },
    data: {
      status: "PAID",
      providerPaymentId: input.razorpayPaymentId,
      providerSignature: input.razorpaySignature,
    },
  });

  try {
    const booking = await confirmBooking(payment.bookingId);
    return { reference: booking.reference, total: booking.total };
  } catch (e) {
    try {
      await getRazorpay().payments.refund(input.razorpayPaymentId, { amount: payment.amount * 100 });
      await db.payment.update({ where: { id: payment.id }, data: { status: "REFUNDED" } });
    } catch (refundError) {
      console.error("Refund failed, refund manually from the Razorpay dashboard:", refundError);
    }
    if (e instanceof BookingError) {
      throw new BookingError("Your ticket hold expired, so your payment is being refunded. Please book again.");
    }
    throw e;
  }
}