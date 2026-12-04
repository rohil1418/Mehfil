import type { TicketTier } from "@/features/concerts";
import { FEE_RATE, GST_RATE } from "./constants";

export function calculatePricing(
  concert: { tiers: Pick<TicketTier, "name" | "price">[] },
  quantities: Record<string, number>
) {
  const lines = concert.tiers
    .filter((t) => (quantities[t.name] ?? 0) > 0)
    .map((t) => {
      const quantity = quantities[t.name];
      return { name: t.name, price: t.price, quantity, amount: t.price * quantity };
    });

  const count = lines.reduce((s, l) => s + l.quantity, 0);
  const subtotal = lines.reduce((s, l) => s + l.amount, 0);
  const fee = Math.round(subtotal * FEE_RATE);
  const gst = Math.round(fee * GST_RATE);

  return { lines, count, subtotal, fee, gst, total: subtotal + fee + gst };
}

export type Pricing = ReturnType<typeof calculatePricing>;