import type { Metadata } from "next";
import { ConcertExplorer } from "@/features/concerts";
import { releaseExpiredHolds } from "@/features/bookings/server";
import { getListings } from "@/features/tours/server";

export const metadata: Metadata = { title: "All concerts | Mehfil" };
export const dynamic = "force-dynamic";

export default async function ConcertsPage() {
  await releaseExpiredHolds();
  const listings = await getListings();

  return (
    <div className="pt-8">
      <ConcertExplorer listings={listings} />
    </div>
  );
}