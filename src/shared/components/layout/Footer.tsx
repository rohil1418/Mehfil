"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { Mail, MapPin, Phone, Ticket } from "lucide-react";
import { site } from "@/shared/config/site";
import { fadeUp, stagger } from "@/shared/lib/motion";

const cols = [
  {
    title: "Explore",
    items: [
      ["Concerts", "/"],
      ["My Bookings", "/bookings"],
      ["Login", "/login"],
    ],
  },
  {
    title: "Support",
    items: [
      ["Help centre", "/help"],
      ["Refund policy", "/refund-policy"],
      ["Contact us", "/contact"],
    ],
  },
  {
    title: "Legal",
    items: [
      ["Terms of use", "/terms"],
      ["Privacy policy", "/privacy"],
    ],
  },
];

const socials = [
  ["Instagram", site.social.instagram],
  ["Facebook", site.social.facebook],
  ["X", site.social.x],
  ["YouTube", site.social.youtube],
].filter(([, url]) => url);

export function Footer() {
  return (
    <footer className="mt-20 border-t border-line bg-surface print:hidden">
      <motion.div
        variants={stagger}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-60px" }}
        className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-[2fr_1fr_1fr_1fr]"
      >
        <motion.div variants={fadeUp}>
          <div className="flex items-center gap-2 font-display text-2xl font-extrabold text-primary">
            <Ticket className="h-6 w-6 text-accent" aria-hidden />
            Meh<span className="text-accent">fil</span>
          </div>
          <p className="mt-3 max-w-xs text-sm text-muted">
            {site.tagline} Pick your zone, pay securely and get your QR ticket instantly.
          </p>
          <ul className="mt-4 space-y-2 text-sm text-muted">
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 shrink-0" aria-hidden />
              <a href={`mailto:${site.supportEmail}`} className="hover:text-primary">
                mehfil6528@gmail.com
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0" aria-hidden />
              <a href={`tel:${site.supportPhone.replace(/\s/g, "")}`} className="hover:text-primary">
                9876543210
              </a>
            </li>
          </ul>
          {socials.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-4 text-sm font-medium">
              {socials.map(([label, url]) => (
                <li key={label}>
                  <a href={url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </motion.div>

        {cols.map((c) => (
          <motion.div key={c.title} variants={fadeUp}>
            <h3 className="font-display text-lg font-bold">{c.title}</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              {c.items.map(([label, href]) => (
                <li key={label}>
                  <Link href={href} className="transition-colors hover:text-primary">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>
        ))}
      </motion.div>

      <div className="border-t border-line py-4 text-center text-xs text-muted">
        © {new Date().getFullYear()} {site.name}. All rights reserved.
      </div>
    </footer>
  );
}