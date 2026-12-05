"use client";
import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { cancelBookingAction, createBookingAction } from "@/features/bookings";
import type { Concert } from "@/features/concerts";
import { createPaymentOrderAction, loadRazorpay, openCheckout, verifyPaymentAction } from "@/features/payments";
import { calculatePricing, useTicketSelection } from "@/features/tickets";
import { fadeUp, stagger } from "@/shared/lib/motion";
import type { CustomerValues, FormErrors } from "../types";
import { validateCustomer } from "../validation";
import { CheckoutSuccess } from "./CheckoutSuccess";
import { CustomerDetails } from "./CustomerDetails";
import { OrderSummary } from "./OrderSummary";

export function CheckoutView({ concert, user }: { concert: Concert; user: { name: string; email: string } }) {  const { quantities, clear } = useTicketSelection(concert.id);
  const pricing = calculatePricing(concert, quantities);

  const [customer, setCustomer] = useState<CustomerValues>({ name: user.name, email: user.email, phone: "" });  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState("");
  const [status, setStatus] = useState<"idle" | "processing" | "done">("idle");
  const [paid, setPaid] = useState(0);
  const [reference, setReference] = useState("");

  const updateCustomer = (field: keyof CustomerValues, value: string) => {
    setCustomer((c) => ({ ...c, [field]: value }));
    setErrors((e) => ({ ...e, [field]: undefined }));
  };

  function stop(message: string) {
    setSubmitError(message);
    setStatus("idle");
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (status === "processing") return;

    const found = validateCustomer(customer);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }

    setSubmitError("");
    setStatus("processing");

    let bookingId = "";
    try {
      const created = await createBookingAction({
        concertId: concert.id,
        customer,
        items: pricing.lines.map((l) => ({ tier: l.name, quantity: l.quantity })),
      });
      if (!created.ok) return stop(created.error);
      bookingId = created.data.bookingId;

      const order = await createPaymentOrderAction(bookingId);
      if (!order.ok) {
        await cancelBookingAction(bookingId);
        return stop(order.error);
      }

      if (!(await loadRazorpay())) {
        await cancelBookingAction(bookingId);
        return stop("Could not load the payment window. Check your internet and try again.");
      }

      const secondsLeft = Math.floor((new Date(created.data.expiresAt).getTime() - Date.now()) / 1000) - 20;
      const outcome = await openCheckout({
        order: order.data,
        description: `${concert.artist} – ${concert.tour}`,
        prefill: { name: customer.name, email: customer.email, contact: customer.phone },
        timeoutSeconds: Math.max(secondsLeft, 60),
        onFailure: (message) => setSubmitError(message),
      });

      if (outcome.status === "dismissed") {
        await cancelBookingAction(bookingId);
        return stop("Payment cancelled. Your tickets were released, you can try again.");
      }

      const verified = await verifyPaymentAction({
        bookingId,
        razorpay_payment_id: outcome.paymentId,
        razorpay_signature: outcome.signature,
      });
      if (!verified.ok) return stop(verified.error);

      setSubmitError("");
      setReference(verified.data.reference);
      setPaid(verified.data.total);
      clear();
      setStatus("done");
    } catch {
      if (bookingId) await cancelBookingAction(bookingId).catch(() => {});
      stop("Something went wrong. Please try again.");
    }
  }

  if (status === "done") return <CheckoutSuccess amount={paid} reference={reference} />;
  
  if (pricing.count === 0) {
    return (
      <div className="py-20 text-center">
        <h1 className="font-display text-3xl font-extrabold">No tickets selected</h1>
        <p className="mt-2 text-muted">Pick your tickets first, then come back to pay.</p>
        <Link
          href={`/concerts/${concert.id}`}
          className="mt-6 inline-block rounded-xl bg-accent px-6 py-3 font-bold text-white"
        >
          Select tickets
        </Link>
      </div>
    );
  }

  return (
    <motion.div variants={stagger} initial="hidden" animate="show">
      <motion.div variants={fadeUp}>
        <Link
          href={`/concerts/${concert.id}`}
          className="inline-flex items-center gap-1 text-sm text-muted transition-colors hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden /> Change tickets
        </Link>
        <h1 className="mt-2 font-display text-4xl font-extrabold">Checkout</h1>
      </motion.div>

      {submitError && (
        <p role="alert" className="mt-4 rounded-xl border border-accent bg-accent/10 p-3 text-sm text-accent">
          {submitError}
        </p>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
        <form id="checkout-form" noValidate onSubmit={onSubmit} className="space-y-6">
          <motion.div variants={fadeUp}>
            <CustomerDetails values={customer} errors={errors} onChange={updateCustomer} />
          </motion.div>
          <motion.section variants={fadeUp} className="rounded-2xl border border-line bg-surface p-5">
            <h2 className="font-display text-2xl font-bold">Payment</h2>
            <p className="mt-2 flex items-start gap-2 text-sm text-muted">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
              You will pay in a secure Razorpay window with UPI, cards, net banking or wallets. Your card details never
              touch our servers. Your tickets are held for 10 minutes once you start paying.
            </p>
          </motion.section>
        </form>
        <motion.div variants={fadeUp}>
          <OrderSummary concert={concert} pricing={pricing} processing={status === "processing"} />
        </motion.div>
      </div>
    </motion.div>
  );
}