import type { Metadata } from "next";
import { ConcertForm, emptyConcertForm } from "@/features/admin";
import { getTourOptions } from "@/features/admin/server";
import { requireAdmin } from "@/features/auth/server";

export const metadata: Metadata = { title: "New concert | Mehfil admin" };
export const dynamic = "force-dynamic";

export default async function NewConcertPage() {
  await requireAdmin("/admin/concerts/new");
  const tours = await getTourOptions();

  return (
    <div>
      <h2 className="mb-4 font-display text-2xl font-bold">New concert</h2>
      <ConcertForm initial={emptyConcertForm} tours={tours} />
    </div>
  );
}