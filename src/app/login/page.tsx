import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm, safeRedirect } from "@/features/auth";
import { getSession } from "@/features/auth/server";

export const metadata: Metadata = { title: "Login | Mehfil" };

type Props = { searchParams: Promise<{ next?: string }> };

export default async function LoginPage({ searchParams }: Props) {
  const { next } = await searchParams;
  const target = safeRedirect(next);
  if (await getSession()) redirect(target);

  return (
    <div className="mx-auto flex max-w-6xl justify-center px-4 py-16">
      <AuthForm mode="login" next={target} />
    </div>
  );
}