import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { releaseExpiredHolds } from "@/features/bookings/server";
import {
  ExpandableText,
  ShowsGrid,
  ShowsList,
  TermsAccordion,
  TourGallery,
  TourHeader,
} from "@/features/tours";
import { getTourById } from "@/features/tours/server";
import { cloudinaryOgImage } from "@/shared/lib/cloudinary";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const tour = await getTourById(id);
  if (!tour) return { title: "Event not found" };

  const cities = [...new Set(tour.shows.map((s) => s.city))].join(", ");
  const title = `${tour.artist} – ${tour.title} | Mehfil`;
  const description = `Book tickets for ${tour.artist} – ${tour.title}${cities ? ` in ${cities}` : ""}.`;
  const image = tour.image ? cloudinaryOgImage(tour.image) : undefined;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      url: `/tours/${tour.id}`,
      images: image ? [{ url: image, width: 1200, height: 630 }] : undefined,
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function TourPage({ params }: Props) {
  const { id } = await params;
  await releaseExpiredHolds();

  const tour = await getTourById(id);
  if (!tour) notFound();

  return (
    <>
      <TourHeader tour={tour} />
      <div className="mx-auto max-w-6xl space-y-12 px-4 pt-10">
        <section>
          <h2 className="font-display text-2xl font-bold">About the event</h2>
          <div className="mt-3 max-w-3xl">
            <ExpandableText text={tour.about} />
          </div>
        </section>
        <ShowsGrid shows={tour.shows} />
        <TourGallery images={tour.gallery} title={`${tour.artist} – ${tour.title}`} />
        <ShowsList shows={tour.shows} />
        <TermsAccordion />
      </div>
    </>
  );
}