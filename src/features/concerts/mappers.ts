import type { Prisma } from "@/generated/prisma/client";
import type { Concert } from "./types";

export const concertInclude = {
  artist: true,
  venue: true,
  tiers: { orderBy: { price: "asc" } },
} satisfies Prisma.ConcertInclude;

type ConcertRow = Prisma.ConcertGetPayload<{ include: typeof concertInclude }>;

export const toConcert = (r: ConcertRow): Concert => ({
  id: r.id,
  artist: r.artist.name,
  tour: r.tour,
  genre: r.genre,
  city: r.venue.city,
  venue: r.venue.name,
  address: r.venue.address,
  date: r.date.toISOString().slice(0, 10),
  time: r.time,
  doorsOpen: r.doorsOpen,
  ageLimit: r.ageLimit,
  language: r.language,
  colors: [r.colorFrom, r.colorTo],
  tiers: r.tiers.map((t) => ({
    name: t.name,
    price: t.price,
    available: Math.max(t.capacity - t.sold - t.held, 0),
  })),
  about: r.about,
  image: r.imageUrl,
  tourId: r.tourId,
});