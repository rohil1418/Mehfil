import type { Concert } from "../types";
import { concerts } from "./mock-data";

export async function getConcerts(): Promise<Concert[]> {
  return concerts;
}

export async function getFeaturedConcert(): Promise<Concert> {
  return concerts[0];
}