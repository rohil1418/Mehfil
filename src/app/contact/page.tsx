import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { site } from "@/shared/config/site";

export const metadata: Metadata = { title: "Contact us | Mehfil" };

export default function ContactPage() {
  const cards = [
    { icon: Mail, label: "Email", value: site.supportEmail, href: `mailto:${site.supportEmail}` },
    { icon: Phone, label: "Phone", value: site.supportPhone, href: `tel:${site.supportPhone.replace(/\s/g, "")}` },
    { icon: Clock, label: "Support hours", value: site.supportHours },
    { icon: MapPin, label: "Address", value: site.address },
  ];

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-display text-4xl font-extrabold md:text-5xl">Contact us</h1>
      <p className="mt-3 text-muted">
        We usually reply within one working day. Please include your booking reference (it looks like MEH-XXXXXXXX) so we
        can help faster.
      </p>

      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {cards.map(({ icon: Icon, label, value, href }) => (
          <li key={label} className="rounded-2xl border border-line bg-surface p-5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-background text-primary">
              <Icon className="h-5 w-5" aria-hidden />
            </span>
            <p className="mt-3 text-sm text-muted">{label}</p>
            {href ? (
              <a href={href} className="font-bold hover:text-primary">
                {value}
              </a>
            ) : (
              <p className="font-bold">{value}</p>
            )}
          </li>
        ))}
      </ul>

      <p className="mt-8 text-sm text-muted">
        Looking for quick answers? Check the{" "}
        <Link href="/help" className="font-bold text-primary hover:underline">
          Help centre
        </Link>
        .
      </p>
    </div>
  );
}