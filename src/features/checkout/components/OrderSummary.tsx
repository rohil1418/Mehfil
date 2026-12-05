import { Loader2, Lock } from "lucide-react";
import type { Concert } from "@/features/concerts";
import { PriceBreakdown, type Pricing } from "@/features/tickets";
import { formatDate, formatPrice } from "@/shared/lib/format";

interface Props {
  concert: Concert;
  pricing: Pricing;
  processing: boolean;
}

export function OrderSummary({ concert: c, pricing, processing }: Props) {
  return (
    <aside className="rounded-2xl border border-line bg-surface p-5 lg:sticky lg:top-24">
      <div className="flex gap-3">
        <div
          className="h-16 w-16 shrink-0 rounded-xl"
          style={{ background: `linear-gradient(135deg, ${c.colors[0]}, ${c.colors[1]})` }}
          aria-hidden
        />
        <div>
          <h2 className="font-display text-xl font-bold leading-tight">{c.artist}</h2>
          <p className="text-sm text-muted">{c.tour}</p>
          <p className="text-sm text-muted">
            {formatDate(c.date, { day: "numeric", month: "short", year: "numeric" })} · {c.venue}, {c.city}
          </p>
        </div>
      </div>

      <ul className="my-4 divide-y divide-line border-y border-line text-sm">
        {pricing.lines.map((l) => (
          <li key={l.name} className="flex justify-between py-2.5">
            <span>
              {l.quantity} × {l.name}
            </span>
            <span>{formatPrice(l.amount)}</span>
          </li>
        ))}
      </ul>

      <PriceBreakdown pricing={pricing} />

      <button
        type="submit"
        form="checkout-form"
        disabled={processing}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 font-bold text-white transition-transform enabled:hover:scale-[1.02] enabled:active:scale-95 disabled:opacity-70"
      >
        {processing ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Processing payment…
          </>
        ) : (
          <>
            <Lock className="h-4 w-4" aria-hidden /> Pay {formatPrice(pricing.total)}
          </>
        )}
      </button>
      <p className="mt-2 text-center text-xs text-muted">Secure payment by Razorpay (test mode).</p>
    </aside>
  );
}