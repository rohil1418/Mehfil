import type { Metadata } from "next";
import { site } from "@/shared/config/site";
import { LegalPage } from "@/shared/components/LegalPage";

export const metadata: Metadata = { title: "Privacy policy | Mehfil" };

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy policy"
      intro={`This policy explains what personal data ${site.name} collects, why, and the choices you have.`}
      sections={[
        {
          heading: "What we collect",
          bullets: [
            "Account details: your name, email address and password (stored only in encrypted, hashed form).",
            "Booking details: the name, email and mobile number you enter at checkout, the show and tickets you booked, and your booking reference.",
            "Payment status: whether a payment succeeded, and the payment reference from Razorpay. We never see or store your card, UPI or bank details.",
            "Technical data: basic logs and a session cookie that keeps you logged in.",
          ],
        },
        {
          heading: "How we use it",
          bullets: [
            "To create your account, confirm bookings and show your e-tickets.",
            "To let venue staff verify your ticket at the gate.",
            "To process payments and refunds.",
            "To answer your support requests and keep the service secure.",
          ],
        },
        {
          heading: "Who we share it with",
          bullets: [
            "Razorpay, to process your payment.",
            "Our hosting and database providers, who store data on our behalf.",
            "Authorities, where the law requires it.",
          ],
          paragraphs: ["We do not sell your personal data."],
        },
        {
          heading: "Cookies",
          paragraphs: [
            "We use a cookie to keep you logged in. It is needed for the site to work and is removed when you log out or it expires.",
          ],
        },
        {
          heading: "How long we keep it",
          paragraphs: [
            "We keep account and booking records for as long as your account is active and as needed for accounting, refunds and legal requirements.",
          ],
        },
        {
          heading: "Your choices",
          paragraphs: [
            `You can ask us to access, correct or delete your personal data, subject to records we must keep by law. Write to ${site.supportEmail}.`,
          ],
        },
        {
          heading: "Security",
          paragraphs: [
            "Passwords are hashed, payments run on Razorpay's secure window, and our admin tools are restricted to authorised staff. No system is completely risk free, so please use a strong, unique password.",
          ],
        },
        {
          heading: "Changes to this policy",
          paragraphs: ["If we change this policy, the updated version will be posted here with a new date."],
        },
        {
          heading: "Contact",
          paragraphs: [`${site.name}, ${site.address}. Email: ${site.supportEmail}.`],
        },
      ]}
    />
  );
}