export interface ConcertStat {
  id: string;
  artist: string;
  tour: string;
  city: string;
  date: string;
  sold: number;
  capacity: number;
  bookings: number;
  revenue: number;
}

export interface DashboardData {
  revenue: number;
  bookings: number;
  tickets: number;
  upcoming: number;
  concerts: ConcertStat[];
}

export interface AdminBookingRow {
  id: string;
  reference: string;
  customerName: string;
  customerEmail: string;
  concert: string;
  date: string;
  tickets: string;
  total: number;
  status: string;
  createdAt: string;
  checkedInAt: string | null;
}

interface CheckInDetail {
  reference: string;
  name: string;
  concert: string;
  date: string;
  admit: number;
  tickets: string;
}

export type CheckInResult =
  | ({ kind: "ok" } & CheckInDetail)
  | ({ kind: "already"; checkedInAt: string } & CheckInDetail)
  | { kind: "invalid" };