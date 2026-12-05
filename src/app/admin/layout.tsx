import { AdminNav } from "@/features/admin";
import { requireAdmin } from "@/features/auth/server";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-display text-4xl font-extrabold">Admin</h1>
      <AdminNav />
      {children}
    </div>
  );
}