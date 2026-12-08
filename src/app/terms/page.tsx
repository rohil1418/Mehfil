import type { Metadata } from "next";
import { site } from "@/shared/config/site";
import { LegalPage } from "@/shared/components/LegalPage";

export const metadata: Metadata = { title: "Terms of use | Mehfil" };

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of use"
      intro={`These terms apply when you use ${site.name} to browse concerts and book tickets. By creating an account or making a booking, you agree to them.`}
      sections={[
        {
          heading: "Our service",
          paragraphs: [
            `${site.name} lets you discover live shows and buy tickets for them. Each event is organised by the artist or organiser, who is responsible for the show itself, including its timing, line-up and venue.`,
          ],
        },
        {
          heading: "Your account",
          bullets: [
            "You need an account to book tickets and to see your tickets.",
            "Give correct details and keep your password private. You are responsible for activity on your account.",
            "We may suspend accounts that are used to misuse the service.",
          ],
        },
        {
          heading: "Bookings and prices",
          bullets: [
            "Prices are shown in Indian rupees. A convenience fee and GST on that fee are added at checkout and shown before you pay.",
            "Tickets you select are held for 10 minutes while you pay. If payment is not completed in that time, the hold is released and the tickets become available to others.",
            "A booking is confirmed only after your payment succeeds and you receive a booking reference.",
            "There is a limit on the number of tickets per category and per booking, shown while you choose tickets.",
          ],
        },
        {
          heading: "Payments",
          paragraphs: [
            "Payments are processed by Razorpay. We do not see or store your card, UPI or bank details. If money is deducted but your booking is not confirmed, the amount is refunded to the original payment method.",
          ],
        },
        {
          heading: "Tickets and entry",
          bullets: [
            "Your e-ticket has a QR code. It is valid for one entry for the number of people shown on the ticket.",
            "Tickets are non-transferable and must not be copied or resold. A ticket that has already been scanned will not allow a second entry.",
            "Carry a valid photo ID. The organiser or venue may refuse entry for safety reasons or if rules are not followed.",
            "Outside food, bottles, cameras with detachable lenses and sharp objects are not allowed.",
          ],
        },
        {
          heading: "Cancellations and refunds",
          paragraphs: [
            "Refunds are available only if a show is cancelled. Please read our Refund policy for details.",
          ],
        },
        {
          heading: "Changes to shows",
          paragraphs: [
            "Show timings, line-up and venue rules may change at the organiser's discretion. We will try to update the event page and inform you where possible.",
          ],
        },
        {
          heading: "Limits of our responsibility",
          paragraphs: [
            `To the extent allowed by law, ${site.name} is not liable for losses caused by events outside our control, or for the conduct of organisers, artists or venues. Our liability for any booking is limited to the amount you paid for it.`,
          ],
        },
        {
          heading: "Governing law",
          paragraphs: [
            `These terms are governed by the laws of India. Courts in ${site.jurisdiction} have jurisdiction over any dispute.`,
          ],
        },
        {
          heading: "Contact",
          paragraphs: [`Questions about these terms? Write to ${site.supportEmail}.`],
        },
      ]}
    />
  );
}