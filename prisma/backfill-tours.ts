import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

async function main() {
  const concerts = await db.concert.findMany({
    where: { tourId: null },
    include: { artist: true },
    orderBy: { date: "asc" },
  });

  const groups = new Map<string, typeof concerts>();
  for (const c of concerts) {
    const key = `${c.artistId}|${c.tour}`;
    groups.set(key, [...(groups.get(key) ?? []), c]);
  }

  for (const shows of groups.values()) {
    const first = shows[0];
    const ids = shows.map((s) => s.id);

    const existing = await db.tour.findFirst({ where: { artistId: first.artistId, title: first.tour } });
    if (existing) {
      await db.concert.updateMany({ where: { id: { in: ids } }, data: { tourId: existing.id } });
      console.log(`Added ${ids.length} show(s) to existing tour "${existing.title}"`);
      continue;
    }

    const base = slugify(`${first.artist.name} ${first.tour}`);
    let id = base;
    for (let n = 2; await db.tour.findUnique({ where: { id } }); n++) id = `${base}-${n}`;

    await db.$transaction(async (tx) => {
      await tx.tour.create({
        data: {
          id,
          artistId: first.artistId,
          title: first.tour,
          genre: first.genre,
          language: first.language,
          ageLimit: first.ageLimit,
          about: first.about,
          colorFrom: first.colorFrom,
          colorTo: first.colorTo,
        },
      });
      await tx.concert.updateMany({ where: { id: { in: ids } }, data: { tourId: id } });
    });
    console.log(`Created tour "${first.tour}" with ${ids.length} show(s)`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());