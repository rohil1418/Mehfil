import type { Metadata } from "next";
import { site } from "@/shared/config/site";
import { LegalPage } from "@/shared/components/LegalPage";

export const metadata: Metadata = { title: "Refund policy | Mehfil" };

export default function RefundPolicyPage() {
  return (
    <LegalPage
      title="Refund policy"
      intro="We want you to book with confidence. This is how cancellations and refunds work on Mehfil."
      sections={[
        {
          heading: "If a show is cancelled",
          paragraphs: [
            "If the organiser cancels a show, you will get a full refund of the ticket price, including the convenience fee and GST on it.",
          ],
        },
        {
          heading: "If a show is postponed or rescheduled",
          paragraphs: [
            "Your ticket stays valid for the new date. If you cannot attend the new date, contact us within 7 days of the announcement and we will look at refund options with the organiser.",
          ],
        },
        {
          heading: "If you change your mind",
          paragraphs: [
            "Tickets are non-refundable and non-transferable once the booking is confirmed, unless the show is cancelled.",
          ],
        },
        {
          heading: "Payment taken but no booking",
          paragraphs: [
            "If money is deducted but you do not receive a booking reference (for example, the 10 minute ticket hold ran out), the full amount is refunded automatically to your original payment method.",
          ],
        },
        {
          heading: "How refunds are paid",
          paragraphs: [
            "Refunds go back to the payment method you used. Depending on your bank or UPI app, it can take 5 to 7 working days to show up after the refund is started.",
          ],
        },
        {
          heading: "Need help?",
          paragraphs: [`Write to ${site.supportEmail} with your booking reference and we will help.`],
        },
      ]}
    />
  );
}