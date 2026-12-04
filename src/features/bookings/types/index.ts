export type ActionResult<T> = { ok: true; data: T } | { ok: false; error: string };

export interface CreatedBooking {
  bookingId: string;
  reference: string;
  total: number;
  expiresAt: string;
}

export interface ConfirmedBooking {
  reference: string;
  total: number;
}