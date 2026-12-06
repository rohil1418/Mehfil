import type { Concert } from "@/features/concerts";
import { ShowCard } from "./ShowCard";

export function ShowsGrid({ shows }: { shows: Concert[] }) {
  return (
    <section id="shows" className="scroll-mt-24">
      <h2 className="font-display text-2xl font-bold">Select a show</h2>
      {shows.length === 0 ? (
        <p className="mt-3 text-muted">No upcoming shows right now.</p>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
          {shows.map((s) => (
            <ShowCard key={s.id} show={s} />
          ))}
        </div>
      )}
    </section>
  );
}