import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TourForm } from "@/features/admin";
import { getTourForEdit } from "@/features/admin/server";
import { requireAdmin } from "@/features/auth/server";

export const metadata: Metadata = { title: "Edit tour | Mehfil admin" };
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export default async function EditTourPage({ params }: Props) {
  const { id } = await params;
  await requireAdmin(`/admin/tours/${id}/edit`);

  const initial = await getTourForEdit(id);
  if (!initial) notFound();

  return (
    <div>
      <h2 className="mb-4 font-display text-2xl font-bold">Edit tour</h2>
      <TourForm initial={initial} tourId={id} />
    </div>
  );
}