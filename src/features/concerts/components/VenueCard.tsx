import { ExternalLink, MapPin } from "lucide-react";
import type { Concert } from "../types";
import { Reveal } from "@/shared/components/Reveal";

export function VenueCard({ concert: c }: { concert: Concert }) {
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${c.venue} ${c.address}`)}`;

  return (
    <Reveal className="rounded-2xl border border-line bg-surface p-5">
      <h2 className="font-display text-2xl font-bold">Venue</h2>
      <div className="mt-4 flex items-start gap-3">
        <span className="rounded-lg bg-background p-2 text-accent">
          <MapPin className="h-5 w-5" aria-hidden />
        </span>
        <div>
          <p className="font-bold">{c.venue}</p>
          <p className="text-sm text-muted">{c.address}</p>
        </div>
      </div>
      <a
        href={mapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 inline-flex items-center gap-2 rounded-xl border border-line px-4 py-2.5 text-sm font-bold text-primary transition-colors hover:bg-background"
      >
        Open in Google Maps <ExternalLink className="h-4 w-4" aria-hidden />
      </a>
    </Reveal>
  );
}