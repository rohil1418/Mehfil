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

export interface BookingSummary {
  reference: string;
  total: number;
  customerName: string;
  createdAt: string;
  concert: {
    id: string;
    artist: string;
    tour: string;
    venue: string;
    address: string;
    city: string;
    date: string;
    time: string;
    doorsOpen: string;
    colors: [string, string];
  };
  items: { tier: string; quantity: number; unitPrice: number }[];
}