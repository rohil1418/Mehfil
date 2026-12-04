import { ConcertExplorer, ConcertHero } from "@/features/concerts";
import { getConcerts, getFeaturedConcert } from "@/features/concerts/server";
import { releaseExpiredHolds } from "@/features/bookings/server";

export const dynamic = "force-dynamic";

export default async function Home() {
  await releaseExpiredHolds();
  const [concerts, featured] = await Promise.all([getConcerts(), getFeaturedConcert()]);

  return (
    <>
      {featured && <ConcertHero concert={featured} />}
      <ConcertExplorer concerts={concerts} />
    </>
  );
}