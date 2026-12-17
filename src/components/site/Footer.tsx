import Link from "next/link";
import { Instagram, Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/site/Logo";
import { site, waLink } from "@/lib/site";

const explore = [
  { href: "/experiences", label: "All experiences" },
  { href: "/jeep-safari", label: "Jeep safari" },
  { href: "/guides", label: "Local guides" },
  { href: "/about", label: "Our story" },
  { href: "/feedback", label: "Guest feedback" },
  { href: "/book", label: "Book a trip" },
];

const support = [
  { href: "/contact", label: "Contact us" },
  { href: "/policies", label: "Payment & cancellation" },
  { href: "/policies#privacy", label: "Privacy" },
  { href: "/pay", label: "Pay for a booking" },
  { href: "/credits", label: "Photo credits" },
];

export function Footer() {
  return (
    <footer className="bg-forest text-cream">
      <div className="shell grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr] lg:gap-10 lg:py-20">
        <div>
          <Logo variant="light" />
          <p className="mt-6 max-w-xs text-sm leading-7 text-cream/60">
            Private jeep safaris, guided tea-country tours and local guides around
            Mankulam and Munnar. Owned and run by people who live in these hills.
          </p>
          <div className="mt-6 flex items-center gap-3">
            <a
              href={site.instagram}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="grid h-9 w-9 place-items-center rounded-full border border-cream/20 text-cream/70 transition hover:border-cream hover:text-cream"
            >
              <Instagram className="h-4 w-4" />
            </a>
            <a
              href={waLink()}
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp"
              className="grid h-9 w-9 place-items-center rounded-full border border-cream/20 text-cream/70 transition hover:border-cream hover:text-cream"
            >
              <Phone className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div>
          <h3 className="text-[10px] font-sans font-bold uppercase tracking-[0.2em] text-cream/40">
            Explore
          </h3>
          <ul className="mt-5 space-y-3 text-sm text-cream/70">
            {explore.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="transition hover:text-cream">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-[10px] font-sans font-bold uppercase tracking-[0.2em] text-cream/40">
            Good to know
          </h3>
          <ul className="mt-5 space-y-3 text-sm text-cream/70">
            {support.map((link) => (
              <li key={link.label}>
                <Link href={link.href} className="transition hover:text-cream">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-[10px] font-sans font-bold uppercase tracking-[0.2em] text-cream/40">
            Find us
          </h3>
          <ul className="mt-5 space-y-4 text-sm text-cream/70">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              <span>{site.address}</span>
            </li>
            <li className="flex gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              <a href={`tel:${site.phone}`} className="hover:text-cream">
                {site.phoneDisplay}
              </a>
            </li>
            <li className="flex gap-3">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              <a href={`mailto:${site.email}`} className="hover:text-cream">
                {site.email}
              </a>
            </li>
          </ul>
          <p className="mt-5 text-xs leading-6 text-cream/35">
            Open daily, 6:00 am – 8:00 pm
            <br />
            WhatsApp replies 24/7
          </p>
        </div>
      </div>

      <div className="border-t border-cream/10">
        <div className="shell flex flex-col gap-3 py-5 text-[11px] text-cream/35 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {site.fullName}. All rights reserved.
          </p>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>{site.domain}</span>
            <span aria-hidden="true" className="hidden sm:inline">
              ·
            </span>
            <span>Mankulam, Munnar, Kerala</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
