import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { ToursTable } from "@/features/admin";
import { getAdminTours } from "@/features/admin/server";
import { requireAdmin } from "@/features/auth/server";

export const metadata: Metadata = { title: "Tours | Mehfil admin" };
export const dynamic = "force-dynamic";

export default async function AdminToursPage() {
  await requireAdmin("/admin/tours");
  const rows = await getAdminTours();

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-2xl font-bold">Tours</h2>
        <Link
          href="/admin/tours/new"
          className="inline-flex items-center gap-1 rounded-xl bg-accent px-4 py-2 text-sm font-bold text-white"
        >
          <Plus className="h-4 w-4" aria-hidden /> New tour
        </Link>
      </div>
      <ToursTable rows={rows} />
    </div>
  );
}