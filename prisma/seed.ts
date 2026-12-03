import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { concerts } from "../src/features/concerts/services/mock-data";

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

async function main() {
  for (const c of concerts) {
    const artist = await db.artist.upsert({
      where: { slug: slugify(c.artist) },
      update: {},
      create: { name: c.artist, slug: slugify(c.artist) },
    });

    const venue = await db.venue.upsert({
      where: { name_city: { name: c.venue, city: c.city } },
      update: {},
      create: { name: c.venue, address: c.address, city: c.city },
    });

    await db.concert.upsert({
      where: { id: c.id },
      update: {},
      create: {
        id: c.id,
        artistId: artist.id,
        venueId: venue.id,
        tour: c.tour,
        genre: c.genre,
        date: new Date(`${c.date}T00:00:00Z`),
        time: c.time,
        doorsOpen: c.doorsOpen,
        ageLimit: c.ageLimit,
        language: c.language,
        colorFrom: c.colors[0],
        colorTo: c.colors[1],
        about: c.about,
        tiers: {
          create: c.tiers.map((t) => ({ name: t.name, price: t.price, capacity: t.available })),
        },
      },
    });
  }
  console.log(`Seeded ${concerts.length} concerts`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());