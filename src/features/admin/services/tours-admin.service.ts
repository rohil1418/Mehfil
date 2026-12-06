import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/shared/lib/db";
import type { AdminTourRow, ConcertImage, TourFormValues, TourInput, TourOption } from "../types";
import { destroyImage, isOurImage } from "./cloudinary";
import { AdminError } from "./concerts-admin.service";

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

function assertImages(banner: ConcertImage | null, gallery: ConcertImage[]) {
  for (const img of [banner, ...gallery]) {
    if (img && !isOurImage(img.url, img.publicId)) throw new AdminError("Invalid image.");
  }
}

async function upsertArtist(tx: Prisma.TransactionClient, name: string) {
  const slug = slugify(name);
  if (!slug) throw new AdminError("Artist name must contain English letters or numbers.");
  return tx.artist.upsert({ where: { slug }, update: { name }, create: { name, slug } });
}

export async function getAdminTours(): Promise<AdminTourRow[]> {
  const rows = await db.tour.findMany({
    include: { artist: true, _count: { select: { shows: true, gallery: true } } },
    orderBy: { createdAt: "desc" },
  });
  return rows.map((t) => ({
    id: t.id,
    artist: t.artist.name,
    title: t.title,
    genre: t.genre,
    shows: t._count.shows,
    photos: t._count.gallery,
  }));
}

export async function getTourOptions(): Promise<TourOption[]> {
  const rows = await db.tour.findMany({ include: { artist: true }, orderBy: { createdAt: "desc" } });
  return rows.map((t) => ({
    id: t.id,
    artist: t.artist.name,
    title: t.title,
    genre: t.genre,
    language: t.language,
    ageLimit: t.ageLimit,
    about: t.about,
    colorFrom: t.colorFrom,
    colorTo: t.colorTo,
  }));
}

export async function getTourForEdit(id: string): Promise<TourFormValues | null> {
  const t = await db.tour.findUnique({
    where: { id },
    include: { artist: true, gallery: { orderBy: [{ position: "asc" }, { id: "asc" }] } },
  });
  if (!t) return null;

  return {
    artist: t.artist.name,
    title: t.title,
    genre: t.genre,
    language: t.language,
    ageLimit: t.ageLimit,
    duration: t.duration ?? "",
    about: t.about,
    tags: t.tags.join(", "),
    colorFrom: t.colorFrom,
    colorTo: t.colorTo,
    banner: t.bannerUrl && t.bannerPublicId ? { url: t.bannerUrl, publicId: t.bannerPublicId } : null,
    gallery: t.gallery.map((g) => ({ url: g.url, publicId: g.publicId })),
  };
}

export async function createTour(input: TourInput): Promise<string> {
  assertImages(input.banner, input.gallery);

  return db.$transaction(async (tx) => {
    const artist = await upsertArtist(tx, input.artist);

    const base = slugify(`${input.artist} ${input.title}`);
    let id = base;
    for (let n = 2; await tx.tour.findUnique({ where: { id } }); n++) {
      if (n > 50) throw new AdminError("Could not create a unique URL for this tour.");
      id = `${base}-${n}`;
    }

    await tx.tour.create({
      data: {
        id,
        artistId: artist.id,
        title: input.title,
        genre: input.genre,
        language: input.language,
        ageLimit: input.ageLimit,
        duration: input.duration || null,
        about: input.about,
        tags: input.tags,
        colorFrom: input.colorFrom,
        colorTo: input.colorTo,
        bannerUrl: input.banner?.url ?? null,
        bannerPublicId: input.banner?.publicId ?? null,
        gallery: {
          create: input.gallery.map((g, i) => ({ url: g.url, publicId: g.publicId, position: i })),
        },
      },
    });
    return id;
  });
}

export async function updateTour(id: string, input: TourInput): Promise<void> {
  assertImages(input.banner, input.gallery);

  const cleanup = await db.$transaction(async (tx) => {
    const existing = await tx.tour.findUnique({ where: { id }, include: { gallery: true } });
    if (!existing) throw new AdminError("Tour not found.");

    const artist = await upsertArtist(tx, input.artist);

    await tx.tour.update({
      where: { id },
      data: {
        artist: { connect: { id: artist.id } },
        title: input.title,
        genre: input.genre,
        language: input.language,
        ageLimit: input.ageLimit,
        duration: input.duration || null,
        about: input.about,
        tags: input.tags,
        colorFrom: input.colorFrom,
        colorTo: input.colorTo,
        bannerUrl: input.banner?.url ?? null,
        bannerPublicId: input.banner?.publicId ?? null,
      },
    });

    await tx.concert.updateMany({ where: { tourId: id }, data: { tour: input.title, artistId: artist.id } });

    const keep = new Set(input.gallery.map((g) => g.publicId));
    const removed = existing.gallery.filter((g) => !keep.has(g.publicId));
    if (removed.length > 0) {
      await tx.tourImage.deleteMany({ where: { id: { in: removed.map((g) => g.id) } } });
    }

    const current = new Map(existing.gallery.map((g) => [g.publicId, g]));
    for (const [i, g] of input.gallery.entries()) {
      const cur = current.get(g.publicId);
      if (!cur) {
        await tx.tourImage.create({ data: { tourId: id, url: g.url, publicId: g.publicId, position: i } });
      } else if (cur.position !== i) {
        await tx.tourImage.update({ where: { id: cur.id }, data: { position: i } });
      }
    }

    return { oldBanner: existing.bannerPublicId, removed: removed.map((g) => g.publicId) };
  });

  const unused = [...cleanup.removed];
  if (cleanup.oldBanner && cleanup.oldBanner !== input.banner?.publicId) unused.push(cleanup.oldBanner);
  await Promise.all(unused.map(destroyImage));
}

export async function deleteTour(id: string): Promise<void> {
  const tour = await db.tour.findUnique({
    where: { id },
    include: { gallery: true, _count: { select: { shows: true } } },
  });
  if (!tour) throw new AdminError("Tour not found.");

  if (tour._count.shows > 0) {
    throw new AdminError(
      `This tour still has ${tour._count.shows} show(s). Delete them or move them to another tour first.`
    );
  }

  try {
    await db.tour.delete({ where: { id } });
  } catch {
    throw new AdminError("Tour could not be deleted. A show may have just been added to it.");
  }

  const publicIds = tour.gallery.map((g) => g.publicId);
  if (tour.bannerPublicId) publicIds.push(tour.bannerPublicId);
  await Promise.all(publicIds.map(destroyImage));
}