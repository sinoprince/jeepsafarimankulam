import type { Metadata } from "next";
import Link from "next/link";
import { CalendarCheck, CheckCircle2, MessageCircle, PhoneCall, ShieldCheck, Wallet } from "lucide-react";
import { prisma } from "@/lib/db";
import { site, waLink } from "@/lib/site";
import { BookingForm } from "@/components/forms/BookingForm";

export const metadata: Metadata = {
  title: "Book Your Trip",
  description:
    "Book a jeep safari, guided tour or trek in Munnar and Mankulam. Secure online payment, instant booking reference and free cancellation up to 48 hours.",
  alternates: { canonical: "/book" },
};

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ package?: string }>;
}) {
  const { package: requestedPackage } = await searchParams;

  const [packages, guides] = await Promise.all([
    prisma.package.findMany({
      where: { active: true },
      orderBy: [{ sortOrder: "asc" }],
    }),
    prisma.guide.findMany({ where: { active: true }, orderBy: { experience: "desc" } }),
  ]);

  return (
    <>
      <section className="border-b border-forest/10 bg-forest text-cream">
        <div className="shell grid gap-8 py-14 sm:py-20 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <div>
            <span className="eyebrow eyebrow-light">Book direct</span>
            <h1 className="display mt-4 max-w-2xl text-[clamp(2.8rem,6vw,4.6rem)]">
              Let&apos;s plan your Munnar.
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-7 text-cream/60">
              Choose an experience, pick your date and reserve in a couple of minutes.
              You&apos;ll get a booking reference instantly — and a real person on the
              other end if you need anything.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 text-[10px] uppercase tracking-[0.12em] text-cream/55">
            <div className="rounded-xl border border-cream/10 bg-cream/5 p-3">
              <ShieldCheck className="mb-2 h-4 w-4 text-gold" />
              Free cancellation 48h
            </div>
            <div className="rounded-xl border border-cream/10 bg-cream/5 p-3">
              <Wallet className="mb-2 h-4 w-4 text-gold" />
              {site.advancePercent}% advance only
            </div>
            <div className="rounded-xl border border-cream/10 bg-cream/5 p-3">
              <CalendarCheck className="mb-2 h-4 w-4 text-gold" />
              Instant confirmation
            </div>
            <div className="rounded-xl border border-cream/10 bg-cream/5 p-3">
              <PhoneCall className="mb-2 h-4 w-4 text-gold" />
              Local support
            </div>
          </div>
        </div>
      </section>

      <section className="shell grid gap-8 py-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12 lg:py-16">
        <div>
          {packages.length === 0 ? (
            <div className="rounded-2xl border border-forest/10 bg-[#fffdf8] p-8">
              <h2 className="font-display text-3xl text-forest">Bookings are opening soon.</h2>
              <p className="mt-2 text-sm leading-7 text-moss">
                Our experiences are being updated. Please message us on WhatsApp and we
                will help you plan right away.
              </p>
              <a href={waLink()} className="btn btn-primary mt-5">
                <MessageCircle className="h-4 w-4" /> WhatsApp us
              </a>
            </div>
          ) : (
            <BookingForm
              packages={packages.map((p) => ({
                slug: p.slug,
                title: p.title,
                category: p.category,
                pricePerPerson: p.pricePerPerson,
                pricePerJeep: p.pricePerJeep,
                maxGuests: p.maxGuests,
                duration: p.duration,
              }))}
              guides={guides.map((g) => ({
                id: g.id,
                name: g.name,
                ratePerDay: g.ratePerDay,
                languages: g.languages,
              }))}
              initialPackage={requestedPackage}
            />
          )}
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-forest/10 bg-[#fffdf8]/70 p-6">
            <h2 className="font-display text-2xl text-forest">What happens next</h2>
            <ol className="mt-5 space-y-5">
              {[
                {
                  title: "You get a reference",
                  body: "Your booking is saved the moment you submit, with a reference like MKL-8F2A1C.",
                },
                {
                  title: "We confirm on WhatsApp",
                  body: "A local team member checks availability, confirms your pickup time and answers any questions.",
                },
                {
                  title: "We pick you up",
                  body: "Meet your driver-guide at your stay. Bring a jacket, a camera and an appetite for breakfast.",
                },
              ].map((step, i) => (
                <li key={step.title} className="flex gap-3.5">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-forest text-[11px] font-bold text-cream">
                    {i + 1}
                  </span>
                  <div>
                    <p className="text-[0.85rem] font-semibold text-forest">{step.title}</p>
                    <p className="mt-1 text-[0.75rem] leading-6 text-moss">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-2xl border border-forest/10 bg-cream-deep/50 p-6">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.16em] text-moss">
              Rather talk to a person?
            </h3>
            <p className="mt-3 text-[0.85rem] leading-6 text-forest/80">
              We answer WhatsApp messages quickly — and you can call us between 6am and
              8pm, every day.
            </p>
            <div className="mt-4 grid gap-2">
              <a href={waLink()} target="_blank" rel="noreferrer" className="btn btn-primary py-3">
                <MessageCircle className="h-4 w-4" /> WhatsApp us
              </a>
              <a href={`tel:${site.phone}`} className="btn btn-outline py-3">
                <PhoneCall className="h-4 w-4" /> {site.phoneDisplay}
              </a>
            </div>
          </div>

          <div className="rounded-2xl border border-forest/10 p-6">
            <h3 className="font-display text-xl text-forest">Booking direct, always better</h3>
            <ul className="mt-4 space-y-2.5">
              {[
                "Same prices as anywhere else — usually lower",
                "Your money stays with the local team",
                "Flexible changes and honest advice",
                "Secure UPI / card payment online",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-[0.78rem] leading-5 text-moss">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <p className="px-2 text-[10px] leading-5 text-moss">
            By booking you agree to our{" "}
            <Link href="/policies" className="underline hover:text-forest">
              payment and cancellation policy
            </Link>
            . Prices include local taxes; entry fees not listed are paid separately.
          </p>
        </aside>
      </section>
    </>
  );
}
