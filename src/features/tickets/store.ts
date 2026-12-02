"use client";
import { create } from "zustand";
import { MAX_PER_BOOKING, MAX_PER_TIER } from "./constants";

interface TicketState {
  concertId: string | null;
  quantities: Record<string, number>;
  change: (concertId: string, tier: string, delta: number, tierMax: number) => void;
  clear: () => void;
}

export const useTicketStore = create<TicketState>((set) => ({
  concertId: null,
  quantities: {},
  change: (concertId, tier, delta, tierMax) =>
    set((state) => {
      const base = state.concertId === concertId ? state.quantities : {};
      const next = (base[tier] ?? 0) + delta;
      const total = Object.values(base).reduce((a, b) => a + b, 0);

      if (next < 0 || next > Math.min(tierMax, MAX_PER_TIER)) return state;
      if (delta > 0 && total >= MAX_PER_BOOKING) return state;

      return { concertId, quantities: { ...base, [tier]: next } };
    }),
  clear: () => set({ concertId: null, quantities: {} }),
}));