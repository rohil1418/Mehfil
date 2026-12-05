"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { formatPrice } from "@/shared/lib/format";
import { fadeUp, stagger } from "@/shared/lib/motion";

interface Props {
  amount: number;
  reference: string;
}

export function CheckoutSuccess({ amount, reference }: Props) {
  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className="mx-auto max-w-md py-16 text-center">
      <motion.svg viewBox="0 0 52 52" className="mx-auto h-24 w-24 text-emerald-500" initial="hidden" animate="show">
        <motion.circle
          cx="26"
          cy="26"
          r="24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          variants={{ hidden: { pathLength: 0 }, show: { pathLength: 1, transition: { duration: 0.6 } } }}
        />
        <motion.path
          d="M14 27l8 8 16-16"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          variants={{ hidden: { pathLength: 0 }, show: { pathLength: 1, transition: { duration: 0.4, delay: 0.5 } } }}
        />
      </motion.svg>
      <motion.h1 variants={fadeUp} className="mt-6 font-display text-4xl font-extrabold">
        Booking confirmed
      </motion.h1>
      <motion.p
        variants={fadeUp}
        className="mt-3 inline-block rounded-xl border border-dashed border-line bg-surface px-4 py-2 font-mono font-bold tracking-wider"
      >
        {reference}
      </motion.p>
      <motion.p variants={fadeUp} className="mt-3 text-muted">
        We received {formatPrice(amount)}. Your e-ticket with QR code is ready.
      </motion.p>
      <motion.div variants={fadeUp} className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href={`/bookings/${reference}`} className="rounded-xl bg-accent px-6 py-3 font-bold text-white">
          View ticket
        </Link>
        <Link href="/" className="rounded-xl border border-line px-6 py-3 font-bold text-primary">
          Browse more concerts
        </Link>
      </motion.div>
    </motion.div>
  );
}