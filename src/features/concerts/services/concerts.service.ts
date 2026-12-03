import "server-only";
import { db } from "@/shared/lib/db";
import type { Concert } from "../types";
import { concertInclude, toConcert } from "../mappers";

export async function getConcerts(): Promise<Concert[]> {
  const rows = await db.concert.findMany({ include: concertInclude, orderBy: { date: "asc" } });
  return rows.map(toConcert);
}

export async function getFeaturedConcert(): Promise<Concert | null> {
  const row = await db.concert.findFirst({ include: concertInclude, orderBy: { date: "asc" } });
  return row ? toConcert(row) : null;
}

export async function getConcertById(id: string): Promise<Concert | undefined> {
  const row = await db.concert.findUnique({ where: { id }, include: concertInclude });
  return row ? toConcert(row) : undefined;
}