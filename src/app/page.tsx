import { ConcertExplorer, ConcertHero } from "@/features/concerts";
import { releaseExpiredHolds } from "@/features/bookings/server";
import { getListings } from "@/features/tours/server";

export const dynamic = "force-dynamic";

export default async function Home() {
  await releaseExpiredHolds();
  const listings = await getListings();

  return (
    <>
      {listings[0] && <ConcertHero listing={listings[0]} />}
      <ConcertExplorer listings={listings} />
    </>
  );
}