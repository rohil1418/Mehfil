import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm, safeRedirect } from "@/features/auth";
import { getSession } from "@/features/auth/server";

export const metadata: Metadata = { title: "Sign up | Mehfil" };

type Props = { searchParams: Promise<{ next?: string }> };

export default async function SignupPage({ searchParams }: Props) {
  const { next } = await searchParams;
  const target = safeRedirect(next);
  if (await getSession()) redirect(target);

  return (
    <div className="mx-auto flex max-w-6xl justify-center px-4 py-16">
      <AuthForm mode="signup" next={target} />
    </div>
  );
}