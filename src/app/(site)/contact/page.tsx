import type { Metadata } from "next";
import { Clock, Instagram, Mail, MapPin, MessageCircle, PhoneCall } from "lucide-react";
import { prisma } from "@/lib/db";
import { site, waLink } from "@/lib/site";
import { ContactForm } from "@/components/forms/ContactForm";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Talk to our Munnar team about jeep safaris, guides and tour packages. WhatsApp, call or send an enquiry — we reply quickly.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const packages = await prisma.package.findMany({
    where: { active: true },
    orderBy: { sortOrder: "asc" },
    select: { slug: true, title: true },
  });

  return (
    <>
      <section className="border-b border-forest/10 bg-forest text-cream">
        <div className="shell grid gap-8 py-14 sm:py-20 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <div>
            <span className="eyebrow eyebrow-light">Get in touch</span>
            <h1 className="display mt-4 max-w-2xl text-[clamp(2.8rem,6.5vw,4.8rem)]">
              Let&apos;s talk about your trip.
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-7 text-cream/60">
              Tell us your dates, your group and what you&apos;d love to see. We answer
              every message ourselves — usually within a couple of hours.
            </p>
          </div>
          <div className="grid gap-2 text-sm">
            <a
              href={waLink()}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3 rounded-xl border border-cream/10 bg-cream/5 px-4 py-3 transition hover:bg-cream/10"
            >
              <MessageCircle className="h-4 w-4 text-gold" />
              <span className="flex-1">WhatsApp us</span>
              <span className="text-[10px] uppercase tracking-[0.12em] text-cream/40">Fastest</span>
            </a>
            <a
              href={`tel:${site.phone}`}
              className="flex items-center gap-3 rounded-xl border border-cream/10 bg-cream/5 px-4 py-3 transition hover:bg-cream/10"
            >
              <PhoneCall className="h-4 w-4 text-gold" />
              <span className="flex-1">{site.phoneDisplay}</span>
              <span className="text-[10px] uppercase tracking-[0.12em] text-cream/40">6am–8pm</span>
            </a>
          </div>
        </div>
      </section>

      <section className="shell grid gap-10 py-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
        <div>
          <div className="space-y-3">
            {[
              {
                icon: MapPin,
                label: "Mankulam, Munnar",
                value: site.address,
                href: `https://maps.google.com/?q=${encodeURIComponent(site.address)}`,
              },
              {
                icon: PhoneCall,
                label: "Phone",
                value: site.phoneDisplay,
                href: `tel:${site.phone}`,
              },
              {
                icon: MessageCircle,
                label: "WhatsApp",
                value: site.phoneDisplay,
                href: waLink(),
              },
              {
                icon: Mail,
                label: "Email",
                value: site.email,
                href: `mailto:${site.email}`,
              },
              {
                icon: Instagram,
                label: "Instagram",
                value: "@mankulam.online",
                href: site.instagram,
              },
              {
                icon: Clock,
                label: "Hours",
                value: "Daily, 6:00 am – 8:00 pm · WhatsApp 24/7",
              },
            ].map((item) => {
              const content = (
                <>
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-sage/20 text-forest">
                    <item.icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[9px] font-bold uppercase tracking-[0.16em] text-moss">
                      {item.label}
                    </span>
                    <span className="mt-1 block text-[0.82rem] leading-5 text-forest">
                      {item.value}
                    </span>
                  </span>
                </>
              );
              return item.href ? (
                <a
                  key={item.label}
                  href={item.href}
                  target={item.href.startsWith("http") ? "_blank" : undefined}
                  rel={item.href.startsWith("http") ? "noreferrer" : undefined}
                  className="flex items-start gap-4 rounded-xl border border-forest/10 bg-[#fffdf8]/60 p-4 transition hover:border-forest/25"
                >
                  {content}
                </a>
              ) : (
                <div key={item.label} className="flex items-start gap-4 rounded-xl border border-forest/10 p-4">
                  {content}
                </div>
              );
            })}
          </div>

          <div className="mt-6 overflow-hidden rounded-2xl border border-forest/10">
            <iframe
              title="Map of Mankulam, Munnar"
              src="https://www.google.com/maps?q=Mankulam%2C%20Munnar%2C%20Kerala&output=embed"
              className="h-64 w-full"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
          <p className="mt-3 text-[10px] leading-5 text-moss">
            Pickups are available across Munnar town, Mankulam, Chinnakanal and nearby
            estate stays. Tell us where you&apos;re staying and we&apos;ll confirm.
          </p>
        </div>

        <ContactForm packages={packages} />
      </section>
    </>
  );
}
