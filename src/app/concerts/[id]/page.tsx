import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ConcertBanner, ConcertInfo, VenueCard } from "@/features/concerts";
import { getConcertById } from "@/features/concerts/server";
import { TicketSelector } from "@/features/tickets";
import { releaseExpiredHolds } from "@/features/bookings/server";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const c = await getConcertById(id);
  if (!c) return { title: "Concert not found" };
  return {
    title: `${c.artist} – ${c.tour} | Mehfil`,
    description: `${c.tour} live in ${c.city} at ${c.venue}.`,
  };
}

export default async function ConcertPage({ params }: Props) {
  const { id } = await params;
  await releaseExpiredHolds();
  const concert = await getConcertById(id);
  if (!concert) notFound();

  return (
    <>
      <ConcertBanner concert={concert} />
      <div className="mx-auto grid max-w-6xl gap-6 px-4 pt-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <ConcertInfo concert={concert} />
          <VenueCard concert={concert} />
        </div>
        <TicketSelector concert={concert} />
      </div>
    </>
  );
}

export const dynamic = "force-dynamic";