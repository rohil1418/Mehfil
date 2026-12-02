"use client";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus } from "lucide-react";
import { getAvailabilityLabel, getStartingPrice, type Concert } from "@/features/concerts";
import { Reveal } from "@/shared/components/Reveal";
import { formatPrice } from "@/shared/lib/format";
import { cn } from "@/shared/lib/utils";
import { MAX_PER_BOOKING, MAX_PER_TIER } from "../constants";
import { useTicketSelection } from "../hooks/useTicketSelection";
import { calculatePricing } from "../utils";
import { PriceBreakdown } from "./PriceBreakdown";

function StepButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled: boolean;
  children: React.ReactNode;
}) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.85 }}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="grid h-8 w-8 place-items-center rounded-full border border-line bg-background transition-colors enabled:hover:border-primary disabled:opacity-40"
    >
      {children}
    </motion.button>
  );
}

export function TicketSelector({ concert }: { concert: Concert }) {
  const { quantities, change } = useTicketSelection(concert.id);
  const pricing = calculatePricing(concert, quantities);

  return (
    <aside className="order-first lg:order-none">
      <Reveal className="rounded-2xl border border-line bg-surface p-5 lg:sticky lg:top-24">
        <p className="text-sm text-muted">Tickets from</p>
        <p className="font-display text-4xl font-extrabold">{formatPrice(getStartingPrice(concert))}</p>

        <ul className="mt-4 divide-y divide-line">
          {concert.tiers.map((t) => {
            const qty = quantities[t.name] ?? 0;
            const canAdd =
              t.available > 0 && qty < Math.min(t.available, MAX_PER_TIER) && pricing.count < MAX_PER_BOOKING;

            return (
              <li key={t.name} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <p className="font-bold">{t.name}</p>
                  <p className={cn("text-sm", t.available < 50 ? "text-accent" : "text-muted")}>
                    {getAvailabilityLabel(t.available)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold">{formatPrice(t.price)}</span>
                  <div className="flex items-center gap-2">
                    <StepButton label={`Remove ${t.name} ticket`} disabled={qty === 0} onClick={() => change(t.name, -1, t.available)}>
                      <Minus className="h-4 w-4" aria-hidden />
                    </StepButton>
                    <span className="grid h-6 w-5 place-items-center overflow-hidden" aria-live="polite">
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.span
                          key={qty}
                          initial={{ y: 10, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          exit={{ y: -10, opacity: 0 }}
                          transition={{ duration: 0.12 }}
                          className="font-bold tabular-nums"
                        >
                          {qty}
                        </motion.span>
                      </AnimatePresence>
                    </span>
                    <StepButton label={`Add ${t.name} ticket`} disabled={!canAdd} onClick={() => change(t.name, 1, t.available)}>
                      <Plus className="h-4 w-4" aria-hidden />
                    </StepButton>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <AnimatePresence initial={false}>
          {pricing.count > 0 && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="border-t border-line pt-4">
                <PriceBreakdown pricing={pricing} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {pricing.count > 0 ? (
          <Link
            href={`/checkout?concert=${concert.id}`}
            className="mt-4 block w-full rounded-xl bg-accent px-5 py-3 text-center font-bold text-white transition-transform hover:scale-[1.02] active:scale-95"
          >
            Continue to payment
          </Link>
        ) : (
          <button disabled className="mt-4 w-full cursor-not-allowed rounded-xl bg-accent px-5 py-3 font-bold text-white opacity-50">
            Select tickets
          </button>
        )}
        <p className="mt-2 text-xs text-muted">
          Maximum {MAX_PER_TIER} per category and {MAX_PER_BOOKING} per booking.
        </p>
      </Reveal>
    </aside>
  );
}