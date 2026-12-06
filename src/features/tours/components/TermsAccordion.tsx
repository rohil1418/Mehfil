import { ChevronDown } from "lucide-react";

export function TermsAccordion() {
  return (
    <details className="group rounded-2xl border border-line bg-surface p-5">
      <summary className="flex cursor-pointer list-none items-center justify-between font-display text-xl font-bold [&::-webkit-details-marker]:hidden">
        Terms &amp; Conditions
        <ChevronDown className="h-5 w-5 transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-muted">
        <li>Carry a valid photo ID and your QR ticket to the venue.</li>
        <li>Outside food, bottles, cameras with detachable lenses and sharp objects are not allowed.</li>
        <li>Tickets are non-transferable and entry is allowed once per ticket.</li>
        <li>Refunds are available only if the show is cancelled.</li>
        <li>Show timings, line-up and venue rules may change at the organiser&apos;s discretion.</li>
      </ul>
    </details>
  );
}