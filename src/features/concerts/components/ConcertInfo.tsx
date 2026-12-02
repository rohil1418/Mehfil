import { CalendarDays, Clock, DoorOpen, Languages, Users } from "lucide-react";
import type { Concert } from "../types";
import { Reveal } from "@/shared/components/Reveal";
import { formatDate } from "@/shared/lib/format";

export function ConcertInfo({ concert: c }: { concert: Concert }) {
  const items = [
    {
      icon: CalendarDays,
      label: "Date",
      value: formatDate(c.date, { weekday: "short", day: "numeric", month: "long", year: "numeric" }),
    },
    { icon: Clock, label: "Show time", value: c.time },
    { icon: DoorOpen, label: "Gates open", value: c.doorsOpen },
    { icon: Languages, label: "Language", value: c.language },
    { icon: Users, label: "Age limit", value: c.ageLimit },
  ];

  return (
    <>
      <Reveal className="rounded-2xl border border-line bg-surface p-5">
        <h2 className="font-display text-2xl font-bold">Event details</h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          {items.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-start gap-3">
              <span className="rounded-lg bg-background p-2 text-primary">
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <div>
                <dt className="text-xs text-muted">{label}</dt>
                <dd className="font-medium">{value}</dd>
              </div>
            </div>
          ))}
        </dl>
      </Reveal>

      <Reveal className="rounded-2xl border border-line bg-surface p-5">
        <h2 className="font-display text-2xl font-bold">About the show</h2>
        <p className="mt-3 text-muted">{c.about}</p>
      </Reveal>

      <Reveal className="rounded-2xl border border-line bg-surface p-5">
        <h2 className="font-display text-2xl font-bold">Good to know</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-muted">
          <li>Carry a valid photo ID and your QR ticket.</li>
          <li>Outside food, bottles, cameras with detachable lenses and sharp objects are not allowed.</li>
          <li>Tickets are non-transferable.</li>
          <li>Refunds are available only if the event is cancelled.</li>
        </ul>
      </Reveal>
    </>
  );
}