"use client";
import { useCallback } from "react";
import { useTicketStore } from "../store";

const EMPTY: Record<string, number> = {};

export function useTicketSelection(concertId: string) {
  const quantities = useTicketStore((s) => (s.concertId === concertId ? s.quantities : EMPTY));
  const changeQuantity = useTicketStore((s) => s.change);
  const clear = useTicketStore((s) => s.clear);

  const change = useCallback(
    (tier: string, delta: number, tierMax: number) => changeQuantity(concertId, tier, delta, tierMax),
    [changeQuantity, concertId]
  );

  return { quantities, change, clear };
}