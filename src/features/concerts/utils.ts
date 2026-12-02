import type { Concert } from "./types";

export const getStartingPrice = (c: Concert) =>
  Math.min(...c.tiers.filter((t) => t.available > 0).map((t) => t.price));

export const getAvailabilityLabel = (available: number) =>
  available === 0 ? "Sold out" : available < 50 ? `Only ${available} left` : "Available";