import type { Metadata } from "next";
import { CheckInForm } from "@/features/admin";
import { requireAdmin } from "@/features/auth/server";

export const metadata: Metadata = { title: "Check-in | Mehfil admin" };
export const dynamic = "force-dynamic";

export default async function CheckInPage() {
  await requireAdmin("/admin/check-in");
  return <CheckInForm />;
}