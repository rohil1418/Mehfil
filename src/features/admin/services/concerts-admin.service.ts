import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/shared/lib/db";
import type { AdminConcertRow, ConcertFormValues, ConcertImage, ConcertInput } from "../types";
import { destroyImage, isOurImage } from "./cloudinary";

export class AdminError extends Error { }

const slugify = (s: string) =>
    s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const isoDate = (d: Date) => d.toISOString().slice(0, 10);
const toDate = (s: string) => new Date(`${s}T00:00:00Z`);

function assertImage(image: ConcertImage | null) {
    if (image && !isOurImage(image.url, image.publicId)) throw new AdminError("Invalid poster image.");
}

export async function getAdminConcerts(): Promise<AdminConcertRow[]> {
    const rows = await db.concert.findMany({
        include: { artist: true, venue: true, tiers: true, _count: { select: { bookings: true } } },
        orderBy: { date: "asc" },
    });

    return rows.map((c) => ({
        id: c.id,
        artist: c.artist.name,
        tour: c.tour,
        genre: c.genre,
        city: c.venue.city,
        venue: c.venue.name,
        date: isoDate(c.date),
        sold: c.tiers.reduce((s, t) => s + t.sold, 0),
        capacity: c.tiers.reduce((s, t) => s + t.capacity, 0),
        bookings: c._count.bookings,
    }));
}

export async function getConcertForEdit(id: string): Promise<ConcertFormValues | null> {
    const c = await db.concert.findUnique({
        where: { id },
        include: {
            artist: true,
            venue: true,
            tiers: { include: { _count: { select: { items: true } } }, orderBy: { price: "asc" } },
        },
    });
    if (!c) return null;

    return {
        artist: c.artist.name,
        tour: c.tour,
        genre: c.genre,
        venue: c.venue.name,
        address: c.venue.address,
        city: c.venue.city,
        date: isoDate(c.date),
        time: c.time,
        doorsOpen: c.doorsOpen,
        ageLimit: c.ageLimit,
        language: c.language,
        colorFrom: c.colorFrom,
        colorTo: c.colorTo,
        about: c.about,
        image: c.imageUrl && c.imagePublicId ? { url: c.imageUrl, publicId: c.imagePublicId } : null,
        tiers: c.tiers.map((t) => ({
            key: t.id,
            id: t.id,
            name: t.name,
            price: String(t.price),
            capacity: String(t.capacity),
            sold: t.sold,
            held: t.held,
            locked: t.sold > 0 || t.held > 0 || t._count.items > 0,
        })),
    };
}

async function upsertArtistAndVenue(tx: Prisma.TransactionClient, input: ConcertInput) {
    const slug = slugify(input.artist);
    if (!slug) throw new AdminError("Artist name must contain English letters or numbers.");

    const artist = await tx.artist.upsert({
        where: { slug },
        update: { name: input.artist },
        create: { name: input.artist, slug },
    });
    const venue = await tx.venue.upsert({
        where: { name_city: { name: input.venue, city: input.city } },
        update: { address: input.address },
        create: { name: input.venue, address: input.address, city: input.city },
    });
    return { artist, venue };
}

export async function createConcert(input: ConcertInput): Promise<string> {
    assertImage(input.image);

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    if (toDate(input.date) < today) throw new AdminError("Concert date can't be in the past.");

    return db.$transaction(async (tx) => {
        const { artist, venue } = await upsertArtistAndVenue(tx, input);

        const base = `${slugify(input.artist)}-${slugify(input.city)}`.replace(/-$/, "");
        let id = base;
        for (let n = 2; await tx.concert.findUnique({ where: { id } }); n++) {
            if (n > 50) throw new AdminError("Could not create a unique URL for this concert.");
            id = `${base}-${n}`;
        }

        await tx.concert.create({
            data: {
                id,
                artistId: artist.id,
                venueId: venue.id,
                tour: input.tour,
                genre: input.genre,
                date: toDate(input.date),
                time: input.time,
                doorsOpen: input.doorsOpen,
                ageLimit: input.ageLimit,
                language: input.language,
                colorFrom: input.colorFrom,
                colorTo: input.colorTo,
                about: input.about,
                imageUrl: input.image?.url ?? null,
                imagePublicId: input.image?.publicId ?? null,
                tiers: { create: input.tiers.map((t) => ({ name: t.name, price: t.price, capacity: t.capacity })) },
            },
        });
        return id;
    });
}

export async function updateConcert(id: string, input: ConcertInput): Promise<void> {
    assertImage(input.image);

    const oldPublicId = await db.$transaction(async (tx) => {
        const existing = await tx.concert.findUnique({
            where: { id },
            include: { tiers: { include: { _count: { select: { items: true } } } } },
        });
        if (!existing) throw new AdminError("Concert not found.");

        const { artist, venue } = await upsertArtistAndVenue(tx, input);
        const current = new Map(existing.tiers.map((t) => [t.id, t]));
        const keptIds = new Set(input.tiers.flatMap((t) => (t.id ? [t.id] : [])));

        for (const t of existing.tiers) {
            if (keptIds.has(t.id)) continue;
            if (t.sold > 0 || t.held > 0 || t._count.items > 0) {
                throw new AdminError(`"${t.name}" already has bookings, so it can't be removed.`);
            }
            await tx.ticketTier.delete({ where: { id: t.id } });
        }

        for (const t of input.tiers) {
            if (!t.id) {
                await tx.ticketTier.create({
                    data: { concertId: id, name: t.name, price: t.price, capacity: t.capacity },
                });
                continue;
            }

            if (!current.has(t.id)) throw new AdminError("Unknown ticket category.");

            const updated = await tx.$executeRaw`
        UPDATE "TicketTier"
        SET "name" = ${t.name}, "price" = ${t.price}, "capacity" = ${t.capacity}
        WHERE "id" = ${t.id} AND "sold" + "held" <= ${t.capacity}`;
            if (updated === 0) {
                throw new AdminError(`"${t.name}" capacity can't be lower than the tickets already sold or held.`);
            }
        }

        await tx.concert.update({
            where: { id },
            data: {
                artist: { connect: { id: artist.id } },
                venue: { connect: { id: venue.id } },
                tour: input.tour,
                genre: input.genre,
                date: toDate(input.date),
                time: input.time,
                doorsOpen: input.doorsOpen,
                ageLimit: input.ageLimit,
                language: input.language,
                colorFrom: input.colorFrom,
                colorTo: input.colorTo,
                about: input.about,
                imageUrl: input.image?.url ?? null,
                imagePublicId: input.image?.publicId ?? null,
            },
        });

        return existing.imagePublicId;
    });

    if (oldPublicId && oldPublicId !== input.image?.publicId) await destroyImage(oldPublicId);
}

export async function deleteConcert(id: string): Promise<void> {
    const concert = await db.concert.findUnique({ where: { id }, select: { imagePublicId: true } });
    if (!concert) throw new AdminError("Concert not found.");

    const bookings = await db.booking.count({ where: { concertId: id } });
    if (bookings > 0) {
        throw new AdminError(`This concert has ${bookings} booking(s), so it can't be deleted.`);
    }

    try {
        await db.concert.delete({ where: { id } });
    } catch {
        throw new AdminError("Concert could not be deleted. It may have just received a booking.");
    }

    if (concert.imagePublicId) await destroyImage(concert.imagePublicId);
}