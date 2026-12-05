import "server-only";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { db } from "@/shared/lib/db";
import { auth } from "./services/auth";

export { auth };

export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}

async function hasAdminRole(userId: string) {
  const user = await db.user.findUnique({ where: { id: userId }, select: { role: true } });
  return user?.role === "admin";
}

export async function getAdminSession() {
  const session = await getSession();
  return session && (await hasAdminRole(session.user.id)) ? session : null;
}

export async function requireAdmin(redirectTo = "/admin") {
  const session = await getSession();
  if (!session) redirect(`/login?next=${encodeURIComponent(redirectTo)}`);
  if (!(await hasAdminRole(session.user.id))) notFound();
  return session;
}