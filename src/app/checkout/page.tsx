import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/features/auth/server";
import { CheckoutView } from "@/features/checkout";
import { getConcertById } from "@/features/concerts/server";

export const metadata: Metadata = { title: "Checkout | Mehfil" };

type Props = { searchParams: Promise<{ concert?: string }> };

export default async function CheckoutPage({ searchParams }: Props) {
  const { concert: id } = await searchParams;
  const concert = id ? await getConcertById(id) : undefined;
  if (!concert) redirect("/");

  const session = await getSession();
  if (!session) redirect(`/login?next=${encodeURIComponent(`/checkout?concert=${concert.id}`)}`);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <CheckoutView concert={concert} user={{ name: session.user.name, email: session.user.email }} />
    </div>
  );
}