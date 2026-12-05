import type { ConcertFormValues } from "./types";

export const emptyConcertForm: ConcertFormValues = {
  artist: "",
  tour: "",
  genre: "Indie",
  venue: "",
  address: "",
  city: "",
  date: "",
  time: "7:00 PM",
  doorsOpen: "5:30 PM",
  ageLimit: "All ages",
  language: "Hindi",
  colorFrom: "#3B1C8C",
  colorTo: "#E8285F",
  about: "",
  image: null,
  tiers: [{ key: "new-1", name: "General", price: "1499", capacity: "500", sold: 0, held: 0, locked: false }],
};