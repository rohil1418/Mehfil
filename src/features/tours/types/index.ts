import type { Concert, Genre } from "@/features/concerts";

export interface TourImage {
  id: string;
  url: string;
}

export interface Tour {
  id: string;
  artist: string;
  title: string;
  genre: Genre;
  language: string;
  ageLimit: string;
  duration: string | null;
  about: string;
  tags: string[];
  colors: [string, string];
  image: string | null;
  gallery: TourImage[];
  shows: Concert[];
}