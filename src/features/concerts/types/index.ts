export const GENRES = ["Punjabi", "Bollywood", "Indie", "Rock", "Classical", "EDM"] as const;
export type Genre = (typeof GENRES)[number];

export interface TicketTier {
  name: string;
  price: number;
  available: number;
}

export interface Concert {
  id: string;
  artist: string;
  tour: string;
  genre: Genre;
  city: string;
  venue: string;
  address: string;
  date: string;
  time: string;
  doorsOpen: string;
  ageLimit: string;
  language: string;
  colors: [string, string];
  tiers: TicketTier[];
  about: string;
  image?: string | null;
  tourId?: string | null;
}

export interface Listing {
  id: string;
  href: string;
  artist: string;
  title: string;
  genre: Genre;
  image?: string | null;
  colors: [string, string];
  cities: string[];
  shows: number;
  firstDate: string;
  lastDate: string;
  fromPrice: number | null;
}