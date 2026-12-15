import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  Compass,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Users,
  Wrench,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { priceLabel } from "@/lib/money";
import { site, waLink } from "@/lib/site";
import { BookingForm } from "@/components/forms/BookingForm";
import { FaqList, type FaqItem } from "@/components/site/FaqList";

export const metadata: Metadata = {
  title: "Jeep Safari in Munnar",
  description:
    "Private 4×4 jeep safaris in Munnar and Mankulam: Kolukkumalai sunrise, hidden waterfalls, Top Station and Chinnar. Local driver-guides, hotel pickup and honest prices.",
  alternates: { canonical: "/jeep-safari" },
};

const faqs: FaqItem[] = [
  {
    question: "How many people fit in a jeep?",
    answer:
      "Each 4×4 seats up to six guests comfortably, plus the driver. For larger groups we run multiple jeeps together on the same route.",
  },
  {
    question: "Is the sunrise safari worth the early start?",
    answer:
      "We think so. Leaving at 4am means you're on the ridge before the first light, ahead of most of the crowd. On clear mornings the valley fills with cloud and the tea slopes light up one by one.",
  },
  {
    question: "Are your drivers licensed and insured?",
    answer:
      "Yes. All our drivers hold valid commercial licences and hill-driving experience, and every jeep is registered, insured and serviced regularly. We carry a first-aid kit on board.",
  },
  {
    question: "Can we do a jeep safari in the rain?",
    answer:
      "Yes, with the right expectations. We provide rain covers, and some of the best views come with mist. If a track becomes unsafe, your driver will adjust the route.",
  },
];

export default async function JeepSafariPage() {
  const [jeeps, packages, guides] = await Promise.all([
    prisma.package.findMany({
      where: { active: true, category: "jeep" },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.package.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } }),
    prisma.guide.findMany({ where: { active: true }, orderBy: { experience: "desc" } }),
  ]);

  return (
    <>
      <section className="relative isolate overflow-hidden bg-forest">
        <Image
          src="/images/offroad.jpg"
          alt="A 4x4 trail through forest near Munnar"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-forest/95 via-forest/70 to-forest/20" />
        <div className="shell relative py-20 sm:py-28">
          <span className="eyebrow eyebrow-light">Jeep safaris</span>
          <h1 className="display mt-4 max-w-3xl text-[clamp(2.9rem,7vw,5.4rem)] text-cream">
            The jeep safari,
            <br />
            <span className="text-gold">done properly.</span>
          </h1>
          <p className="mt-5 max-w-xl text-sm leading-7 text-cream/65">
            Private 4×4s, local driver-guides and routes that leave the tarmac behind.
            This is how we explore the hills we grew up in.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#routes" className="btn btn-on-dark px-6 py-4">
              See the routes <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href={waLink("Hi Mankulam! I'd like to check jeep safari availability.")}
              target="_blank"
              rel="noreferrer"
              className="btn btn-outline-light px-6 py-4"
            >
              <MessageCircle className="h-4 w-4" /> Check availability
            </a>
          </div>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[10px] uppercase tracking-[0.13em] text-cream/40">
            <span className="inline-flex items-center gap-1.5">
              <Compass className="h-3.5 w-3.5 text-gold" /> Open 4×4
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-gold" /> Up to 6 per jeep
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-gold" /> Hotel pickup
            </span>
          </div>
        </div>
      </section>

      <section className="shell grid items-center gap-12 py-16 lg:grid-cols-2 lg:gap-16 lg:py-20">
        <div>
          <span className="eyebrow">Why a jeep</span>
          <h2 className="mt-3 font-display text-[2.4rem] leading-none text-forest sm:text-[3.2rem]">
            The road ends. The fun starts.
          </h2>
          <div className="prose-trail mt-5 max-w-xl text-[0.92rem]">
            <p>
              Munnar&apos;s best places are not on the bus route. They are up estate
              tracks, past the last tea picker&apos;s shed, across a stream that looks
              too deep until someone shows you the line.
            </p>
            <p>
              Our jeeps are set up for exactly that — open sides for the view, a driver
              who knows when to use low gear, and enough space for six people to laugh
              their way up a hill.
            </p>
          </div>
          <div className="mt-7 grid grid-cols-2 gap-4 border-t border-forest/10 pt-6 text-[0.78rem]">
            {[
              "Private jeep, never shared",
              "Local driver-guide",
              "Pickup from your stay",
              "First-aid kit on board",
              "Rain covers & blankets",
              "No hidden fuel charges",
            ].map((item) => (
              <span key={item} className="flex items-start gap-2 text-forest/75">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-clay" /> {item}
              </span>
            ))}
          </div>
        </div>
        <div className="relative">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem]">
            <Image
              src="/images/jeep.jpg"
              alt="Jeeps waiting on a Munnar road"
              fill
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="absolute -bottom-5 left-5 flex items-center gap-3 rounded-2xl border border-forest/10 bg-cream px-4 py-3 shadow-lg">
            <Wrench className="h-4 w-4 text-clay" />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-forest">
                Serviced &amp; insured
              </p>
              <p className="text-[10px] text-moss">Local drivers, hill-ready 4×4s</p>
            </div>
          </div>
        </div>
      </section>

      <section id="routes" className="scroll-mt-24 border-y border-forest/10 bg-cream-deep/60">
        <div className="shell py-16 sm:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="eyebrow">The routes</span>
              <h2 className="mt-3 font-display text-[2.4rem] leading-none text-forest sm:text-[3.2rem]">
                Four ways to get dust on your shoes.
              </h2>
            </div>
            <a
              href={waLink("Hi Mankulam! Can you help me pick a jeep safari route?")}
              target="_blank"
              rel="noreferrer"
              className="btn btn-outline"
            >
              Help me choose
            </a>
          </div>

          <div className="mt-10 space-y-4">
            {jeeps.map((pkg, index) => (
              <div
                key={pkg.id}
                className="grid overflow-hidden rounded-[1.5rem] border border-forest/10 bg-[#fffdf8] sm:grid-cols-[0.8fr_1.2fr]"
              >
                <div className="relative min-h-[12rem]">
                  <Image
                    src={pkg.image}
                    alt={pkg.title}
                    fill
                    sizes="(min-width: 640px) 35vw, 100vw"
                    className="object-cover"
                  />
                  <span className="absolute left-4 top-4 rounded-full bg-forest/80 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-cream">
                    Route 0{index + 1}
                  </span>
                </div>
                <div className="flex flex-col gap-5 p-6 sm:p-8">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <h3 className="font-display text-2xl leading-tight text-forest sm:text-[1.9rem]">
                        {pkg.title}
                      </h3>
                      <span className="shrink-0 rounded-full bg-cream-deep px-3 py-1 text-[11px] font-bold text-forest">
                        {priceLabel(pkg)}
                      </span>
                    </div>
                    <p className="mt-3 max-w-2xl text-[0.83rem] leading-6 text-moss">{pkg.summary}</p>
                    <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[10px] uppercase tracking-[0.1em] text-moss">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-clay" /> {pkg.duration}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5 text-clay" /> Up to {pkg.maxGuests}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-clay" /> {pkg.location}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    <Link href={`/experiences/${pkg.slug}`} className="btn btn-primary px-5 py-2.5 text-xs">
                      View route <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                    <a
                      href={waLink(`Hi Mankulam! I'd like to book the ${pkg.title}.`)}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-outline px-5 py-2.5 text-xs"
                    >
                      <MessageCircle className="h-3.5 w-3.5" /> Ask about it
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="shell grid gap-10 py-16 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div>
          <span className="eyebrow">Safety, always</span>
          <h2 className="mt-3 font-display text-[2.4rem] leading-none text-forest sm:text-[3rem]">
            Adventure, without the guesswork.
          </h2>
          <p className="mt-4 max-w-md text-sm leading-7 text-moss">
            The fun comes from the road, not from cutting corners. Here&apos;s what
            comes standard with every jeep we run.
          </p>
          <div className="mt-6 grid gap-3">
            {[
              {
                icon: ShieldCheck,
                title: "Registered, insured 4×4s",
                body: "Serviced regularly, checked before every departure, with seat belts for every guest.",
              },
              {
                icon: Compass,
                title: "Experienced hill drivers",
                body: "Local drivers with commercial licences and years on these estate tracks.",
              },
              {
                icon: MapPin,
                title: "Routes matched to the weather",
                body: "If a track is unsafe after rain, we change the plan — not the safety standard.",
              },
            ].map((item) => (
              <div key={item.title} className="flex gap-4 rounded-2xl border border-forest/10 p-5">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-sage/25 text-forest">
                  <item.icon className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-forest">{item.title}</p>
                  <p className="mt-1 text-[0.78rem] leading-6 text-moss">{item.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="self-start">
          <FaqList items={faqs} />
        </div>
      </section>

      <section className="border-t border-forest/10 bg-cream-deep/50">
        <div className="shell grid gap-10 py-16 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
          <div>
            <span className="eyebrow">Reserve your jeep</span>
            <h2 className="mt-3 font-display text-[2.4rem] leading-none text-forest sm:text-[3.2rem]">
              Pick a route. We&apos;ll bring the jeep.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-7 text-moss">
              Book online with a {site.advancePercent}% advance, or message us and
              we&apos;ll hold a jeep for you. Groups of seven or more? We&apos;ll run two
              jeeps together.
            </p>
            <div className="mt-6 rounded-2xl border border-forest/10 bg-cream/70 p-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-moss">
                Need a different pickup?
              </p>
              <p className="mt-2 text-[0.8rem] leading-6 text-forest/75">
                We collect from Munnar town, Mankulam, Chinnakanal, Devikulam and most
                estate stays. Tell us where you are staying and we&apos;ll confirm.
              </p>
              <a
                href={`tel:${site.phone}`}
                className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-forest hover:text-clay"
              >
                Call {site.phoneDisplay} <ArrowRight className="h-3.5 w-3.5" />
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
            initialPackage={jeeps[0]?.slug}
          />
        </div>
      </section>
    </>
  );
}
