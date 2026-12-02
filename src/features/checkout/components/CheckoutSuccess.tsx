"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { formatPrice } from "@/shared/lib/format";
import { fadeUp, stagger } from "@/shared/lib/motion";

export function CheckoutSuccess({ email, amount }: { email: string; amount: number }) {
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
        Payment successful
      </motion.h1>
      <motion.p variants={fadeUp} className="mt-2 text-muted">
        We received {formatPrice(amount)}. Your tickets will be sent to {email}.
      </motion.p>
      <motion.p variants={fadeUp} className="mt-1 text-xs text-muted">
        Demo screen: the real booking record and QR ticket come in later steps.
      </motion.p>
      <motion.div variants={fadeUp}>
        <Link href="/" className="mt-6 inline-block rounded-xl bg-accent px-6 py-3 font-bold text-white">
          Browse more concerts
        </Link>
      </motion.div>
    </motion.div>
  );
}