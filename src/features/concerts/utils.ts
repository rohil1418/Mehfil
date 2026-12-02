import type { Concert } from "./types";

export const getStartingPrice = (c: Concert) =>
  Math.min(...c.tiers.filter((t) => t.available > 0).map((t) => t.price));