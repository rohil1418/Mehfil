import { ConcertExplorer, ConcertHero, getConcerts, getFeaturedConcert } from "@/features/concerts";

export default async function Home() {
  const [concerts, featured] = await Promise.all([getConcerts(), getFeaturedConcert()]);

  return (
    <>
      <ConcertHero concert={featured} />
      <ConcertExplorer concerts={concerts} />
    </>
  );
}