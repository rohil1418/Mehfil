import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ConcertForm } from "@/features/admin";
import { getConcertForEdit, getTourOptions } from "@/features/admin/server";
import { requireAdmin } from "@/features/auth/server";

export const metadata: Metadata = { title: "Edit concert | Mehfil admin" };
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export default async function EditConcertPage({ params }: Props) {
  const { id } = await params;
  await requireAdmin(`/admin/concerts/${id}/edit`);

  const [initial, tours] = await Promise.all([getConcertForEdit(id), getTourOptions()]);
  if (!initial) notFound();

  return (
    <div>
      <h2 className="mb-4 font-display text-2xl font-bold">Edit concert</h2>
      <ConcertForm initial={initial} concertId={id} tours={tours} />
    </div>
  );
}