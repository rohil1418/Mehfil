import type { Concert } from "../types";
import { concerts } from "./mock-data";

export async function getConcerts(): Promise<Concert[]> {
  return concerts;
}

export async function getFeaturedConcert(): Promise<Concert> {
  return concerts[0];
}

export async function getConcertById(id: string): Promise<Concert | undefined> {
  return concerts.find((c) => c.id === id);
}