import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Compass, MessageCircle, ShieldCheck, Users } from "lucide-react";
import { prisma } from "@/lib/db";
import { PackageCard } from "@/components/site/PackageCard";
import { categoryMeta, site, waLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Experiences & Tour Packages",
  description:
    "Jeep safaris, tea-country tours, treks and multi-day packages in Munnar and Mankulam. Private groups, local guides and honest prices.",
  alternates: { canonical: "/experiences" },
};

const tabs = [
  { key: "all", label: "All experiences" },
  { key: "jeep", label: "Jeep safaris" },
  { key: "tour", label: "Tours & escapes" },
  { key: "trek", label: "Treks" },
];

export default async function ExperiencesPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const { type } = await searchParams;
  const activeType: "all" | "jeep" | "tour" | "trek" =
    type === "jeep" || type === "tour" || type === "trek" ? type : "all";

  const packages = await prisma.package.findMany({
    where: { active: true },
    orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
  });

  const filtered =
    activeType === "all" ? packages : packages.filter((p) => p.category === activeType);
  const counts: Record<string, number> = {
    all: packages.length,
    jeep: packages.filter((p) => p.category === "jeep").length,
    tour: packages.filter((p) => p.category === "tour").length,
    trek: packages.filter((p) => p.category === "trek").length,
  };

  return (
    <>
      <section className="relative isolate overflow-hidden bg-forest">
        <Image
          src="/images/top-station.jpg"
          alt="The view from Top Station in Munnar"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-forest/95 via-forest/75 to-forest/25" />
        <div className="shell relative py-16 sm:py-24">
          <span className="eyebrow eyebrow-light">The collection</span>
          <h1 className="display mt-4 max-w-3xl text-[clamp(2.9rem,6vw,5rem)] text-cream">
            Pick a trail.
            <br />
            We&apos;ll handle the rest.
          </h1>
          <p className="mt-5 max-w-xl text-sm leading-7 text-cream/65">
            Private jeep safaris, guided tea-country walks and slow multi-day escapes.
            Every experience is yours alone — no strangers, no schedule but yours.
          </p>
          <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-[11px] uppercase tracking-[0.13em] text-cream/45">
            <span className="inline-flex items-center gap-2">
              <Compass className="h-3.5 w-3.5 text-gold" /> Private 4×4 jeeps
            </span>
            <span className="inline-flex items-center gap-2">
              <Users className="h-3.5 w-3.5 text-gold" /> Small groups
            </span>
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="h-3.5 w-3.5 text-gold" /> Free cancellation 48h
            </span>
          </div>
        </div>
      </section>

      <div className="sticky top-[4.5rem] z-30 border-b border-forest/10 bg-cream/95 backdrop-blur">
        <div className="shell flex flex-wrap items-center gap-1.5 py-2.5">
          {tabs.map((tab) => {
            const active = activeType === tab.key;
            return (
              <Link
                key={tab.key}
                href={tab.key === "all" ? "/experiences" : `/experiences?type=${tab.key}`}
                className={`inline-flex min-h-10 shrink-0 items-center rounded-full px-4 py-2 text-[0.8rem] font-semibold transition ${
                  active
                    ? "bg-forest text-cream"
                    : "text-forest/65 hover:bg-forest/5 hover:text-forest"
                }`}
              >
                {tab.label}
                <span className={`ml-1.5 text-[10px] ${active ? "text-cream/50" : "text-moss/60"}`}>
                  {counts[tab.key]}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      <section className="shell py-12 sm:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-clay">
              {activeType === "all" ? "Everything we run" : categoryMeta[activeType]?.label}
            </p>
            <p className="mt-2 max-w-xl text-sm leading-7 text-moss">
              {activeType === "all"
                ? "From a 4am sunrise above the clouds to four unhurried days in the tea country. Prices are per jeep or per person, clearly marked."
                : categoryMeta[activeType]?.description}
            </p>
          </div>
          <a
            href={waLink("Hi Mankulam! I'd like help choosing the right experience.")}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-xs font-semibold text-forest transition hover:text-clay"
          >
            <MessageCircle className="h-4 w-4" /> Not sure? Ask us
          </a>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((pkg, index) => (
            <PackageCard key={pkg.id} pkg={pkg} priority={index < 2} />
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="rounded-2xl border border-forest/10 bg-[#fffdf8] p-10 text-center">
            <p className="font-display text-2xl text-forest">Nothing here just yet.</p>
            <p className="mt-2 text-sm text-moss">
              Tell us what you have in mind and we&apos;ll build it.
            </p>
            <a href={waLink()} className="btn btn-primary mt-5">
              Plan a custom trip
            </a>
          </div>
        )}

        <div className="mt-14 grid overflow-hidden rounded-[1.8rem] bg-forest text-cream md:grid-cols-[1.2fr_0.8fr]">
          <div className="p-8 sm:p-10">
            <span className="eyebrow eyebrow-light">Something different</span>
            <h2 className="mt-3 font-display text-[2.2rem] leading-none sm:text-[2.8rem]">
              Nothing quite fits? Good.
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-7 text-cream/60">
              Most of our trips start as a conversation. Tell us your dates, who&apos;s
              coming and what you love — photography, tea, trekking, birds or simply
              doing nothing — and we&apos;ll shape a private itinerary around it.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={waLink()} target="_blank" rel="noreferrer" className="btn btn-on-dark">
                <MessageCircle className="h-4 w-4" /> Talk to a local
              </a>
              <Link href="/contact" className="btn btn-outline-light">
                Send an enquiry <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
          <div className="relative hidden min-h-[16rem] md:block">
            <Image
              src="/images/sunrise.jpg"
              alt="Walkers on a tea trail at sunrise"
              fill
              sizes="40vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-forest via-forest/20 to-transparent" />
          </div>
        </div>

        <p className="mt-8 text-center text-[11px] leading-6 text-moss">
          All trips are subject to weather and local conditions. Free cancellation up to
          48 hours before departure. Call{" "}
          <a href={`tel:${site.phone}`} className="font-semibold text-forest underline">
            {site.phoneDisplay}
          </a>{" "}
          for same-day bookings.
        </p>
      </section>
    </>
  );
}
