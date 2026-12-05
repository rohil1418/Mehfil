import type { Metadata } from "next";
import { DashboardView } from "@/features/admin";
import { getDashboard } from "@/features/admin/server";
import { requireAdmin } from "@/features/auth/server";

export const metadata: Metadata = { title: "Admin dashboard | Mehfil" };
export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  await requireAdmin("/admin");
  const data = await getDashboard();
  return <DashboardView data={data} />;
}