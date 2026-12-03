import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getConcertById } from "@/features/concerts/server";
import { CheckoutView } from "@/features/checkout";

export const metadata: Metadata = { title: "Checkout | Mehfil" };

type Props = { searchParams: Promise<{ concert?: string }> };

export default async function CheckoutPage({ searchParams }: Props) {
  const { concert: id } = await searchParams;
  const concert = id ? await getConcertById(id) : undefined;
  if (!concert) redirect("/");

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <CheckoutView concert={concert} />
    </div>
  );
}