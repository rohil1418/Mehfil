import type { Metadata } from "next";
import { TourForm, emptyTourForm } from "@/features/admin";
import { requireAdmin } from "@/features/auth/server";

export const metadata: Metadata = { title: "New tour | Mehfil admin" };
export const dynamic = "force-dynamic";

export default async function NewTourPage() {
  await requireAdmin("/admin/tours/new");

  return (
    <div>
      <h2 className="mb-4 font-display text-2xl font-bold">New tour</h2>
      <TourForm initial={emptyTourForm} />
    </div>
  );
}