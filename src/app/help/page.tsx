import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown } from "lucide-react";

export const metadata: Metadata = { title: "Help centre | Mehfil" };

const faqs = [
  {
    group: "Booking",
    items: [
      [
        "How do I book tickets?",
        "Open a concert, choose how many tickets you want in each category, then continue to payment. You need to be logged in to pay.",
      ],
      [
        "What does 'tickets held for 10 minutes' mean?",
        "Once you start paying, your tickets are reserved for you for 10 minutes so nobody else can take them. If the payment is not completed, they are released.",
      ],
      [
        "How many tickets can I book at once?",
        "Up to 6 per ticket category and 10 in one booking. The limits are shown on the ticket selection panel.",
      ],
    ],
  },
  {
    group: "Payments",
    items: [
      ["Which payment methods can I use?", "UPI, debit and credit cards, net banking and wallets, through Razorpay's secure window."],
      [
        "Money was deducted but I have no ticket.",
        "Wait a few minutes and check My Bookings. If there is still no booking, the amount is refunded automatically to your original payment method within 5 to 7 working days. Contact us if it does not arrive.",
      ],
      ["Is my card information safe?", "Your card details are entered in Razorpay's window and never reach our servers."],
    ],
  },
  {
    group: "Your ticket",
    items: [
      ["Where is my ticket?", "Go to My Bookings and open your booking. Your e-ticket with the QR code is there, and you can print it or save it as a PDF."],
      ["What do I carry to the venue?", "Your QR ticket (on your phone or printed) and a valid photo ID."],
      ["Can I transfer or resell my ticket?", "No. Tickets are non-transferable. Each QR code works for one entry."],
    ],
  },
  {
    group: "Cancellations",
    items: [
      ["Can I cancel my booking?", "Tickets are non-refundable once confirmed, unless the show is cancelled. See our Refund policy."],
      ["The show was cancelled. What now?", "You get a full refund to your original payment method. No action is needed from you."],
    ],
  },
  {
    group: "Account",
    items: [
      ["I forgot my password.", "Please contact us with your registered email and we will help you regain access."],
      ["I cannot see my bookings.", "Make sure you are logged in to the same account you used to book."],
    ],
  },
];

export default function HelpPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-display text-4xl font-extrabold md:text-5xl">Help centre</h1>
      <p className="mt-3 text-muted">Quick answers to common questions.</p>

      <div className="mt-8 space-y-8">
        {faqs.map((g) => (
          <section key={g.group}>
            <h2 className="font-display text-2xl font-bold">{g.group}</h2>
            <div className="mt-3 divide-y divide-line rounded-2xl border border-line bg-surface">
              {g.items.map(([q, a]) => (
                <details key={q} className="group p-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-medium [&::-webkit-details-marker]:hidden">
                    {q}
                    <ChevronDown className="h-5 w-5 shrink-0 transition-transform group-open:rotate-180" aria-hidden />
                  </summary>
                  <p className="mt-2 text-sm text-muted">{a}</p>
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>

      <p className="mt-10 rounded-2xl border border-line bg-surface p-5 text-sm">
        Still need help?{" "}
        <Link href="/contact" className="font-bold text-primary hover:underline">
          Contact us
        </Link>
        .
      </p>
    </div>
  );
}