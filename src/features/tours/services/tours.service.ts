import "server-only";
import { db } from "@/shared/lib/db";
import { getStartingPrice, type Concert, type Listing } from "@/features/concerts";
import { concertInclude, toConcert } from "@/features/concerts/server";
import type { Tour } from "../types";

const todayUtc = () => {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  return d;
};

function lowestPrice(shows: Concert[]) {
  const prices = shows.map(getStartingPrice).filter((p) => Number.isFinite(p));
  return prices.length ? Math.min(...prices) : null;
}

const uniqueCities = (shows: Concert[]) => [...new Set(shows.map((s) => s.city))];

export async function getListings(): Promise<Listing[]> {
  const today = todayUtc();

  const [tours, standalone] = await Promise.all([
    db.tour.findMany({
      include: {
        artist: true,
        shows: { where: { date: { gte: today } }, orderBy: { date: "asc" }, include: concertInclude },
      },
    }),
    db.concert.findMany({
      where: { tourId: null, date: { gte: today } },
      include: concertInclude,
      orderBy: { date: "asc" },
    }),
  ]);

  const fromTours = tours.flatMap((t): Listing[] => {
    const shows = t.shows.map(toConcert);
    if (shows.length === 0) return [];
    return [
      {
        id: t.id,
        href: `/tours/${t.id}`,
        artist: t.artist.name,
        title: t.title,
        genre: t.genre,
        image: t.bannerUrl ?? shows.find((s) => s.image)?.image ?? null,
        colors: [t.colorFrom, t.colorTo],
        cities: uniqueCities(shows),
        shows: shows.length,
        firstDate: shows[0].date,
        lastDate: shows[shows.length - 1].date,
        fromPrice: lowestPrice(shows),
      },
    ];
  });

  const fromStandalone = standalone.map(toConcert).map(
    (c): Listing => ({
      id: c.id,
      href: `/concerts/${c.id}`,
      artist: c.artist,
      title: c.tour,
      genre: c.genre,
      image: c.image,
      colors: c.colors,
      cities: [c.city],
      shows: 1,
      firstDate: c.date,
      lastDate: c.date,
      fromPrice: lowestPrice([c]),
    })
  );

  return [...fromTours, ...fromStandalone].sort((a, b) => a.firstDate.localeCompare(b.firstDate));
}

export async function getTourById(id: string): Promise<Tour | null> {
  const t = await db.tour.findUnique({
    where: { id },
    include: {
      artist: true,
      gallery: { orderBy: [{ position: "asc" }, { id: "asc" }] },
      shows: { where: { date: { gte: todayUtc() } }, orderBy: { date: "asc" }, include: concertInclude },
    },
  });
  if (!t) return null;

  const shows = t.shows.map(toConcert);
  return {
    id: t.id,
    artist: t.artist.name,
    title: t.title,
    genre: t.genre,
    language: t.language,
    ageLimit: t.ageLimit,
    duration: t.duration,
    about: t.about,
    tags: t.tags,
    colors: [t.colorFrom, t.colorTo],
    image: t.bannerUrl ?? shows.find((s) => s.image)?.image ?? null,
    gallery: t.gallery.map((g) => ({ id: g.id, url: g.url })),
    shows,
  };
}