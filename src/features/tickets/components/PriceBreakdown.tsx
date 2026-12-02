"use client";
import { motion } from "framer-motion";
import { formatPrice } from "@/shared/lib/format";
import type { Pricing } from "../utils";

export function PriceBreakdown({ pricing }: { pricing: Pricing }) {
  return (
    <dl className="space-y-1.5 text-sm">
      <div className="flex justify-between">
        <dt>Tickets ({pricing.count})</dt>
        <dd>{formatPrice(pricing.subtotal)}</dd>
      </div>
      <div className="flex justify-between text-muted">
        <dt>Convenience fee</dt>
        <dd>{formatPrice(pricing.fee)}</dd>
      </div>
      <div className="flex justify-between text-muted">
        <dt>GST on fee</dt>
        <dd>{formatPrice(pricing.gst)}</dd>
      </div>
      <div className="flex justify-between border-t border-line pt-3 text-lg font-bold">
        <dt>Total</dt>
        <dd>
          <motion.span
            key={pricing.total}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="inline-block"
          >
            {formatPrice(pricing.total)}
          </motion.span>
        </dd>
      </div>
    </dl>
  );
}