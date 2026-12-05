import type { Genre } from "@/features/concerts";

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

  export interface AdminConcertRow {
  id: string;
  artist: string;
  tour: string;
  genre: string;
  city: string;
  venue: string;
  date: string;
  sold: number;
  capacity: number;
  bookings: number;
}

export interface TierInput {
  id?: string;
  name: string;
  price: number;
  capacity: number;
}

export interface ConcertInput {
  artist: string;
  tour: string;
  genre: Genre;
  venue: string;
  address: string;
  city: string;
  date: string;
  time: string;
  doorsOpen: string;
  ageLimit: string;
  language: string;
  colorFrom: string;
  colorTo: string;
  about: string;
  image: ConcertImage | null;
  tiers: TierInput[];
}

export interface ConcertFormTier {
  key: string;
  id?: string;
  name: string;
  price: string;
  capacity: string;
  sold: number;
  held: number;
  locked: boolean;
}

export interface ConcertFormValues {
  artist: string;
  tour: string;
  genre: Genre;
  venue: string;
  address: string;
  city: string;
  date: string;
  time: string;
  doorsOpen: string;
  ageLimit: string;
  language: string;
  colorFrom: string;
  colorTo: string;
  about: string;
  image: ConcertImage | null;
  tiers: ConcertFormTier[];
}

export interface ConcertImage {
  url: string;
  publicId: string;
}

export interface UploadSignature {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
  allowedFormats: string;
}