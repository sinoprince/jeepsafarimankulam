import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Globe2, GraduationCap, MessageCircle, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/db";
import { formatINR } from "@/lib/money";
import { site, waLink } from "@/lib/site";
import { BookingForm } from "@/components/forms/BookingForm";

export const metadata: Metadata = {
  title: "Local Guides in Munnar",
  description:
    "Book English, Malayalam and Tamil speaking local guides in Munnar and Mankulam. Trek leaders, tea estate specialists and village storytellers.",
  alternates: { canonical: "/guides" },
};

export default async function GuidesPage() {
  const [guides, packages] = await Promise.all([
    prisma.guide.findMany({ where: { active: true }, orderBy: { experience: "desc" } }),
    prisma.package.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } }),
  ]);

  return (
    <>
      <section className="relative isolate overflow-hidden bg-forest">
        <Image
          src="/images/sunrise.jpg"
          alt="A guide leading walkers through the tea fields at sunrise"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[center_40%]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-forest/95 via-forest/70 to-forest/25" />
        <div className="shell relative py-20 sm:py-28">
          <span className="eyebrow eyebrow-light">Guide support</span>
          <h1 className="display mt-4 max-w-3xl text-[clamp(2.9rem,7vw,5.2rem)] text-cream">
            Guides who
            <br />
            <span className="text-gold">grew up here.</span>
          </h1>
          <p className="mt-5 max-w-xl text-sm leading-7 text-cream/65">
            A good guide turns a view into a story. Ours know the trails, the tea
            estates, the birds and the best place for breakfast — because it&apos;s
            home.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#guide-booking" className="btn btn-on-dark px-6 py-4">
              Add a guide to your trip <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href={waLink("Hi Mankulam! I'd like to book a local guide in Munnar.")}
              target="_blank"
              rel="noreferrer"
              className="btn btn-outline-light px-6 py-4"
            >
              <MessageCircle className="h-4 w-4" /> Ask about guides
            </a>
          </div>
        </div>
      </section>

      <section className="shell py-16 sm:py-20">
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <div>
            <span className="eyebrow">The people you&apos;ll meet</span>
            <h2 className="mt-3 max-w-2xl font-display text-[2.4rem] leading-[1.02] text-forest sm:text-[3.2rem]">
              Local knowledge, shared generously.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-7 text-moss">
            Add a guide to any jeep safari, tour or trek for a flat day rate. They
            handle permits, translate the small things, and make sure you&apos;re never
            just another vehicle passing through.
          </p>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {guides.map((guide) => (
            <div
              key={guide.id}
              className="flex flex-col rounded-[1.5rem] border border-forest/10 bg-[#fffdf8]/80 p-5 sm:p-7"
            >
              <div className="flex flex-wrap items-start gap-3 sm:gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-sage/30 font-display text-xl text-forest sm:h-14 sm:w-14 sm:text-2xl">
                  {guide.name.charAt(0)}
                </span>
                <div className="min-w-[8.5rem] flex-1">
                  <h3 className="font-display text-xl leading-tight text-forest sm:text-2xl">
                    {guide.name}
                  </h3>
                  <p className="mt-1 text-[10px] uppercase leading-4 tracking-[0.12em] text-moss">
                    {guide.experience} years guiding · {guide.languages}
                  </p>
                </div>
                <span className="ml-auto shrink-0 rounded-full bg-cream-deep px-3 py-1 text-[11px] font-bold text-forest">
                  {formatINR(guide.ratePerDay)}<span className="font-normal text-moss">/day</span>
                </span>
              </div>
              <p className="mt-4 flex-1 text-[0.83rem] leading-6 text-moss">{guide.bio}</p>
              <div className="mt-5 flex flex-wrap gap-2 border-t border-forest/10 pt-4">
                {["Local expert", "English speaking", "Permits included"].map((tag) => (
                  <span key={tag} className="chip bg-sage/15 text-forest">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            {
              icon: Globe2,
              title: "English, Malayalam, Tamil",
              body: "We match you with a guide who speaks your language — literally.",
            },
            {
              icon: GraduationCap,
              title: "Trained & licensed",
              body: "Trek leaders carry forest permits and first-aid training.",
            },
            {
              icon: ShieldCheck,
              title: "Fair, flat rates",
              body: "The day rate you see is the rate you pay. No commissions.",
            },
          ].map((item) => (
            <div key={item.title} className="rounded-2xl border border-forest/10 p-5">
              <item.icon className="h-4 w-4 text-clay" />
              <p className="mt-3 text-sm font-semibold text-forest">{item.title}</p>
              <p className="mt-1 text-[0.75rem] leading-6 text-moss">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="guide-booking" className="scroll-mt-24 border-y border-forest/10 bg-cream-deep/60">
        <div className="shell grid gap-10 py-16 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
          <div>
            <span className="eyebrow">Add a guide</span>
            <h2 className="mt-3 font-display text-[2.4rem] leading-none text-forest sm:text-[3.1rem]">
              A local in your corner.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-7 text-moss">
              Choose any experience and select a guide in the booking form. Or book a
              guide for a full day of your own — market visits, tea estates, temples,
              photography, birding.
            </p>
            <div className="mt-6 space-y-3">
              {[
                "Full-day guide: 8 hours, starting from your stay",
                "Half-day guide: 4 hours, ideal for tea trails and villages",
                "Trek guide: permits, safety and trail support included",
                "Guide fee is added to your booking total, no surprises",
              ].map((item) => (
                <p key={item} className="flex items-start gap-2.5 text-[0.8rem] leading-6 text-forest/75">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-clay" />
                  {item}
                </p>
              ))}
            </div>
            <div className="mt-7 rounded-2xl bg-forest p-5 text-cream">
              <p className="font-display text-xl">Not sure who fits?</p>
              <p className="mt-1.5 text-[0.75rem] leading-6 text-cream/60">
                Tell us your interests and we&apos;ll match you with the right guide.
              </p>
              <a
                href={waLink("Hi Mankulam! Can you recommend a guide for my trip?")}
                target="_blank"
                rel="noreferrer"
                className="btn btn-on-dark mt-4 px-5 py-2.5 text-xs"
              >
                <MessageCircle className="h-3.5 w-3.5" /> Ask us
              </a>
            </div>
          </div>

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
          />
        </div>
      </section>

      <section className="shell flex flex-wrap items-center justify-between gap-5 py-10">
        <p className="text-xs text-moss">
          Looking for a full multi-day itinerary with a guide? See our{" "}
          <Link href="/experiences?type=tour" className="font-semibold text-forest underline">
            tour packages
          </Link>
          .
        </p>
        <a
          href={`tel:${site.phone}`}
          className="text-xs font-semibold text-forest hover:text-clay"
        >
          Call {site.phoneDisplay}
        </a>
      </section>
    </>
  );
}
