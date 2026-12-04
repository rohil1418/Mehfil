"use client";
import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { confirmBookingAction, createBookingAction } from "@/features/bookings";
import type { Concert } from "@/features/concerts";
import { calculatePricing, useTicketSelection } from "@/features/tickets";
import { fadeUp, stagger } from "@/shared/lib/motion";
import type { CustomerValues, FormErrors, PaymentMethod, PaymentValues } from "../types";
import { validateCustomer, validatePayment } from "../validation";
import { CheckoutSuccess } from "./CheckoutSuccess";
import { CustomerDetails } from "./CustomerDetails";
import { OrderSummary } from "./OrderSummary";
import { PaymentMethods } from "./PaymentMethods";

const emptyPayment: PaymentValues = { upiId: "", cardNumber: "", cardName: "", expiry: "", cvv: "", bank: "", wallet: "" };
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function CheckoutView({ concert }: { concert: Concert }) {
  const { quantities, clear } = useTicketSelection(concert.id);
  const pricing = calculatePricing(concert, quantities);

  const [customer, setCustomer] = useState<CustomerValues>({ name: "", email: "", phone: "" });
  const [method, setMethod] = useState<PaymentMethod>("upi");
  const [payment, setPayment] = useState<PaymentValues>(emptyPayment);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState("");
  const [status, setStatus] = useState<"idle" | "processing" | "done">("idle");
  const [paid, setPaid] = useState(0);
  const [reference, setReference] = useState("");

  const updateCustomer = (field: keyof CustomerValues, value: string) => {
    setCustomer((c) => ({ ...c, [field]: value }));
    setErrors((e) => ({ ...e, [field]: undefined }));
  };
  const updatePayment = (field: keyof PaymentValues, value: string) => {
    setPayment((p) => ({ ...p, [field]: value }));
    setErrors((e) => ({ ...e, [field]: undefined }));
  };

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (status === "processing") return;

    const found = { ...validateCustomer(customer), ...validatePayment(method, payment) };
    setErrors(found);
    if (Object.keys(found).length > 0) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }

    setSubmitError("");
    setStatus("processing");

    try {
      const created = await createBookingAction({
        concertId: concert.id,
        customer,
        items: pricing.lines.map((l) => ({ tier: l.name, quantity: l.quantity })),
      });
      if (!created.ok) {
        setSubmitError(created.error);
        setStatus("idle");
        return;
      }

      await wait(1600);

      const confirmed = await confirmBookingAction(created.data.bookingId);
      if (!confirmed.ok) {
        setSubmitError(confirmed.error);
        setStatus("idle");
        return;
      }

      setReference(confirmed.data.reference);
      setPaid(confirmed.data.total);
      clear();
      setStatus("done");
    } catch {
      setSubmitError("Something went wrong. Please try again.");
      setStatus("idle");
    }
  }

  if (status === "done") return <CheckoutSuccess email={customer.email} amount={paid} reference={reference} />;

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
          <motion.div variants={fadeUp}>
            <PaymentMethods
              method={method}
              onMethodChange={setMethod}
              values={payment}
              errors={errors}
              onChange={updatePayment}
            />
          </motion.div>
        </form>
        <motion.div variants={fadeUp}>
          <OrderSummary concert={concert} pricing={pricing} processing={status === "processing"} />
        </motion.div>
      </div>
    </motion.div>
  );
}