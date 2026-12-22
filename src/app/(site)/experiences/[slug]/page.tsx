import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  Check,
  Clock,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { priceLabel } from "@/lib/money";
import { categoryMeta, site, waLink } from "@/lib/site";
import { parseStringArray, splitParagraphs } from "@/lib/content";
import { BookingForm } from "@/components/forms/BookingForm";
import { PackageCard } from "@/components/site/PackageCard";
import { FeedbackCard } from "@/components/site/FeedbackCard";
import { getRoute } from "@/data/routes";

type Params = { slug: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const pkg = await prisma.package.findUnique({ where: { slug } });
  if (!pkg) return { title: "Experience not found" };
  return {
    title: pkg.title,
    description: pkg.summary,
    alternates: { canonical: `/experiences/${pkg.slug}` },
    openGraph: {
      title: pkg.title,
      description: pkg.summary,
      images: [{ url: pkg.image, alt: pkg.title }],
    },
  };
}

export default async function ExperiencePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const pkg = await prisma.package.findUnique({ where: { slug } });
  if (!pkg || !pkg.active) notFound();

  const [guides, allPackages, related, reviews] = await Promise.all([
    prisma.guide.findMany({ where: { active: true }, orderBy: { experience: "desc" } }),
    prisma.package.findMany({
      where: { active: true },
      orderBy: [{ sortOrder: "asc" }],
    }),
    prisma.package.findMany({
      where: { active: true, category: pkg.category, NOT: { id: pkg.id } },
      orderBy: [{ sortOrder: "asc" }],
      take: 3,
    }),
    prisma.feedback.findMany({
      where: { status: "approved", packageId: pkg.id },
      orderBy: { createdAt: "desc" },
      take: 3,
      include: { package: { select: { title: true, slug: true } } },
    }),
  ]);

  const route = getRoute(pkg.slug);
  const highlights = parseStringArray(pkg.highlights);
  const includes = parseStringArray(pkg.includes);
  const excludes = parseStringArray(pkg.excludes);
  const paragraphs = splitParagraphs(pkg.description);
  const category = categoryMeta[pkg.category] ?? categoryMeta.tour;

  const price = pkg.pricePerJeep ?? pkg.pricePerPerson ?? 0;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: pkg.title,
    description: pkg.summary,
    image: `${site.url}${pkg.image}`,
    url: `${site.url}/experiences/${pkg.slug}`,
    touristType: ["Families", "Couples", "Adventure travellers"],
    provider: {
      "@type": "TravelAgency",
      name: site.fullName,
      telephone: site.phone,
      url: site.url,
    },
    offers: {
      "@type": "Offer",
      price,
      priceCurrency: "INR",
      availability: "https://schema.org/InStock",
      url: `${site.url}/book?package=${pkg.slug}`,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="relative isolate overflow-hidden bg-forest">
        <Image
          src={pkg.image}
          alt={pkg.title}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#07150f]/95 via-[#07150f]/55 to-[#07150f]/35" />
        <div className="shell relative flex min-h-[30rem] flex-col justify-end pb-10 pt-20 sm:min-h-[34rem] sm:pb-12">
          <nav className="mb-auto flex items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-cream/45">
            <Link href="/experiences" className="hover:text-cream">
              Experiences
            </Link>
            <span>/</span>
            <span className="text-cream/70">{category.label}</span>
          </nav>
          <span className="chip w-fit bg-cream/15 text-cream backdrop-blur">
            {category.label}
          </span>
          <h1 className="mt-4 max-w-4xl font-display text-[clamp(2.5rem,6vw,4.6rem)] leading-[0.98] text-cream">
            {pkg.title}
          </h1>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] uppercase tracking-[0.1em] text-cream/60">
            <span className="inline-flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 text-gold" /> {pkg.location}
            </span>
            <span className="inline-flex items-center gap-2">
              <Clock className="h-3.5 w-3.5 text-gold" /> {pkg.duration}
            </span>
            <span className="inline-flex items-center gap-2">
              <Users className="h-3.5 w-3.5 text-gold" /> Up to {pkg.maxGuests} guests
            </span>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <a href="#book" className="btn btn-on-dark px-6 py-3.5">
              Book from {priceLabel(pkg).split(" /")[0]} <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href={waLink(`Hi Mankulam! I'd like to ask about "${pkg.title}".`)}
              target="_blank"
              rel="noreferrer"
              className="btn btn-outline-light"
            >
              <MessageCircle className="h-4 w-4" /> Ask a question
            </a>
          </div>
        </div>
      </section>

      <section className="shell grid gap-10 py-14 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14 lg:py-16">
        <div className="min-w-0">
          <div className="grid grid-cols-2 gap-4 border-b border-forest/10 pb-8 sm:grid-cols-4">
            {[
              { label: "Duration", value: pkg.duration },
              { label: "Location", value: pkg.location },
              { label: "Group size", value: `Up to ${pkg.maxGuests}` },
              { label: "Guide", value: pkg.category === "jeep" ? "Driver-guide" : "Local guide" },
            ].map((item) => (
              <div key={item.label}>
                <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-moss">
                  {item.label}
                </p>
                <p className="mt-1 text-[0.8rem] font-semibold leading-5 text-forest">
                  {item.value}
                </p>
              </div>
            ))}
          </div>

          <div className="py-8">
            <span className="eyebrow">The experience</span>
            <h2 className="mt-3 font-display text-[2rem] leading-tight text-forest sm:text-[2.4rem]">
              {pkg.summary}
            </h2>
            <div className="prose-trail mt-5 text-[0.92rem]">
              {paragraphs.map((paragraph) => (
                <p key={paragraph.slice(0, 40)}>{paragraph}</p>
              ))}
            </div>
          </div>

          {route && (
            <div className="border-t border-forest/10 py-8">
              <div className="flex flex-col gap-5 overflow-hidden rounded-[1.5rem] border border-forest/10 bg-[#fffdf8]/80 p-5 sm:flex-row sm:items-center sm:p-6">
                <div className="relative h-40 w-full shrink-0 overflow-hidden rounded-2xl bg-cream-deep sm:h-32 sm:w-48">
                  <Image
                    src={route.stops[0]?.image || pkg.image}
                    alt={route.stops[0]?.name || pkg.title}
                    fill
                    sizes="(min-width: 640px) 192px, 100vw"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="eyebrow">Route map · virtual tour</span>
                  <h2 className="mt-2 font-display text-2xl text-forest">
                    See every stop before you go
                  </h2>
                  <p className="mt-1.5 text-xs leading-6 text-moss">
                    {route.stops.length} stops with timings, a satellite map of the route
                    and photos of each place.
                  </p>
                </div>
                <Link
                  href={`/routes/${pkg.slug}`}
                  className="btn btn-primary shrink-0 px-5 py-3 text-xs"
                >
                  Open route map <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          )}

          {highlights.length > 0 && (
            <div className="border-t border-forest/10 py-8">
              <span className="eyebrow">Highlights</span>
              <h2 className="mt-3 font-display text-3xl text-forest">What makes it special</h2>
              <ul className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                {highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm leading-6 text-forest/80">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-sage/25">
                      <Check className="h-3 w-3 text-forest" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid gap-4 border-t border-forest/10 py-8 sm:grid-cols-2">
            <div className="rounded-2xl bg-[#fffdf8] p-5 ring-1 ring-forest/10">
              <h3 className="text-[10px] font-bold uppercase tracking-[0.16em] text-clay">
                What&apos;s included
              </h3>
              <ul className="mt-4 space-y-2.5">
                {includes.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[0.8rem] leading-5 text-forest/80">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl bg-cream-deep/50 p-5 ring-1 ring-forest/10">
              <h3 className="text-[10px] font-bold uppercase tracking-[0.16em] text-moss">
                Not included
              </h3>
              <ul className="mt-4 space-y-2.5">
                {excludes.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[0.8rem] leading-5 text-moss">
                    <X className="mt-0.5 h-3.5 w-3.5 shrink-0 text-moss/60" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="border-t border-forest/10 py-8">
            <span className="eyebrow">Good to know</span>
            <h2 className="mt-3 font-display text-3xl text-forest">Before you set off</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {[
                {
                  title: "Pickup & drop",
                  body: "Included from hotels and homestays in Munnar, Mankulam and Chinnakanal. Other locations can be arranged.",
                },
                {
                  title: "Weather",
                  body: "Mountain weather changes quickly. Your guide may adjust the route for safety — the views are worth it either way.",
                },
                {
                  title: "Payments",
                  body: `Reserve with a ${site.advancePercent}% advance online. The balance can be paid at pickup by cash or UPI.`,
                },
                {
                  title: "Cancellation",
                  body: "Free cancellation up to 48 hours before departure. Inside 48 hours, we'll try to reschedule instead.",
                },
              ].map((item) => (
                <div key={item.title} className="rounded-xl border border-forest/10 p-4">
                  <p className="flex items-center gap-2 text-[0.8rem] font-semibold text-forest">
                    <ShieldCheck className="h-3.5 w-3.5 text-clay" /> {item.title}
                  </p>
                  <p className="mt-1.5 text-[0.75rem] leading-6 text-moss">{item.body}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-forest p-5 text-cream">
            <div>
              <p className="font-display text-xl">Questions before booking?</p>
              <p className="mt-1 text-[11px] text-cream/55">
                A local replies on WhatsApp, usually within minutes.
              </p>
            </div>
            <a
              href={waLink(`Hi Mankulam! I have a question about "${pkg.title}".`)}
              target="_blank"
              rel="noreferrer"
              className="btn btn-on-dark px-5 py-3 text-xs"
            >
              <MessageCircle className="h-4 w-4" /> WhatsApp us
            </a>
          </div>
        </div>

        <aside id="book" className="scroll-mt-24 lg:sticky lg:top-24 lg:self-start">
          <BookingForm
            packages={allPackages.map((p) => ({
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
            initialPackage={pkg.slug}
          />
          <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-forest/10 bg-cream-deep/40 px-4 py-3">
            <span className="text-[10px] leading-4 text-moss">
              Prefer to book over the phone? We&apos;re happy to help.
            </span>
            <a
              href={`tel:${site.phone}`}
              className="shrink-0 text-[11px] font-bold text-forest hover:text-clay"
            >
              {site.phoneDisplay}
            </a>
          </div>
        </aside>
      </section>

      {reviews.length > 0 && (
        <section className="shell py-14 sm:py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="eyebrow">Guest feedback</span>
              <h2 className="mt-3 font-display text-[2.2rem] leading-none text-forest sm:text-[2.8rem]">
                What guests said.
              </h2>
            </div>
            <Link
              href={`/feedback?trip=${pkg.slug}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest hover:text-clay"
            >
              Share your experience <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {reviews.map((item) => (
              <FeedbackCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="border-t border-forest/10 bg-cream-deep/50">
          <div className="shell py-14 sm:py-16">
            <div className="flex items-end justify-between gap-4">
              <h2 className="font-display text-[2.2rem] leading-none text-forest sm:text-[2.8rem]">
                You might also like
              </h2>
              <Link
                href="/experiences"
                className="hidden items-center gap-1.5 text-xs font-semibold text-forest hover:text-clay sm:inline-flex"
              >
                All experiences <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <PackageCard key={p.id} pkg={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
