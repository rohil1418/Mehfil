import type { Concert } from "../types";
import { getAvailabilityLabel, getStartingPrice } from "../utils";
import { Reveal } from "@/shared/components/Reveal";
import { formatPrice } from "@/shared/lib/format";
import { cn } from "@/shared/lib/utils";

export function TicketPreview({ concert: c }: { concert: Concert }) {
  return (
    <aside className="order-first lg:order-none">
      <Reveal className="rounded-2xl border border-line bg-surface p-5 lg:sticky lg:top-24">
        <p className="text-sm text-muted">Tickets from</p>
        <p className="font-display text-4xl font-extrabold">{formatPrice(getStartingPrice(c))}</p>

        <ul className="mt-4 divide-y divide-line">
          {c.tiers.map((t) => (
            <li key={t.name} className="flex items-center justify-between py-3">
              <div>
                <p className="font-bold">{t.name}</p>
                <p className={cn("text-sm", t.available === 0 || t.available < 50 ? "text-accent" : "text-muted")}>
                  {getAvailabilityLabel(t.available)}
                </p>
              </div>
              <p className="font-bold">{formatPrice(t.price)}</p>
            </li>
          ))}
        </ul>

        <button
          disabled
          className="mt-4 w-full cursor-not-allowed rounded-xl bg-accent px-5 py-3 font-bold text-white opacity-60"
        >
          Select tickets
        </button>
      </Reveal>
    </aside>
  );
}