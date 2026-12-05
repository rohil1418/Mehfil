import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { ConcertsTable } from "@/features/admin";
import { getAdminConcerts } from "@/features/admin/server";
import { requireAdmin } from "@/features/auth/server";

export const metadata: Metadata = { title: "Concerts | Mehfil admin" };
export const dynamic = "force-dynamic";

export default async function AdminConcertsPage() {
  await requireAdmin("/admin/concerts");
  const rows = await getAdminConcerts();

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-2xl font-bold">Concerts</h2>
        <Link
          href="/admin/concerts/new"
          className="inline-flex items-center gap-1 rounded-xl bg-accent px-4 py-2 text-sm font-bold text-white"
        >
          <Plus className="h-4 w-4" aria-hidden /> New concert
        </Link>
      </div>
      <ConcertsTable rows={rows} />
    </div>
  );
}