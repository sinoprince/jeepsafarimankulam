import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Compass,
  MapPin,
  MessageCircle,
  Quote,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Wallet,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { formatINR, priceLabel } from "@/lib/money";
import { categoryMeta, site, waLink } from "@/lib/site";
import { PackageCard } from "@/components/site/PackageCard";
import { SectionHeading } from "@/components/site/SectionHeading";
import { FaqList, type FaqItem } from "@/components/site/FaqList";

export const metadata = {
  title: "Jeep Safari & Tour Packages in Munnar",
  description:
    "Private jeep safaris, Kolukkumalai sunrise, guided tea trails, treks and honeymoon packages in Mankulam and Munnar. Locally run, licensed guides, instant WhatsApp support.",
  alternates: { canonical: "/" },
};

const faqs: FaqItem[] = [
  {
    question: "Do you pick up from our hotel in Munnar?",
    answer:
      "Yes. Pickup and drop are included for all jeep safaris from hotels and homestays in Munnar town, Mankulam, Chinnakanal and nearby estates. For other locations we'll arrange it when you book — usually at a small extra cost.",
  },
  {
    question: "How does the Kolukkumalai sunrise safari work?",
    answer:
      "We collect you between 3:45 and 4:30 am (depending on your stay), drive up in a private 4×4, and reach the ridge before sunrise. You'll have time for photos, chai at the top, and the slow climb back through the tea estate. The whole trip takes 4–5 hours.",
  },
  {
    question: "Is it suitable for children and older travellers?",
    answer:
      "The jeep safaris are family-friendly, but the mountain tracks are bumpy. We tailor the route and pace for young children and older guests, and we can suggest gentler alternatives like the tea trail walk or a village tour.",
  },
  {
    question: "What happens if it rains?",
    answer:
      "Munnar is beautiful in the rain, and most trips run as planned with light rain gear. If the weather makes a route unsafe, we'll offer an alternative experience or reschedule. Cancellations more than 48 hours before your trip are fully refundable.",
  },
  {
    question: "How do payments work?",
    answer:
      `Reserve online with a ${site.advancePercent}% advance through our secure checkout (UPI, cards, netbanking), or pay the full amount if you prefer. The balance can be paid at pickup in cash or UPI. You'll receive a booking reference immediately.`,
  },
  {
    question: "Can you customise a multi-day trip?",
    answer:
      "Absolutely. Tell us your dates, group size and what you love — tea, trekking, wildlife, photography or simply slow mornings. We'll build a private itinerary with stays, jeeps and guides. Multi-day packages start from our honeymoon and family escapes.",
  },
];

const steps = [
  {
    icon: CalendarDays,
    title: "Pick your trail",
    body: "Choose a jeep safari, a guided walk or a full itinerary. Not sure? Message us — we'll suggest the right route for your dates and group.",
  },
  {
    icon: Wallet,
    title: "Reserve in minutes",
    body: `Book online with a ${site.advancePercent}% advance, or confirm on WhatsApp. You get a booking reference straight away and a real person on the other end.`,
  },
  {
    icon: Compass,
    title: "Meet your local guide",
    body: "We pick you up from your stay, keep the pace yours, and show you the Munnar that doesn't make it onto the tour bus circuit.",
  },
];

const guestStories = [
  {
    quote:
      "The 4am start was worth every minute. Our driver stopped for chai twice and knew exactly where to stand for the light. We've never seen anything like that sunrise.",
    name: "Aparna & Vivek",
    place: "Bengaluru",
  },
  {
    quote:
      "We travelled with two kids and a grandmother. Nothing felt rushed, and the waterfall was the highlight of our whole Kerala trip. The team thought of everything.",
    name: "The Nair family",
    place: "Kochi",
  },
  {
    quote:
      "Our guide walked us through her village like we were old friends. Easily the most genuine afternoon of our holiday. We'll be back for the trek.",
    name: "Daniel & Mara",
    place: "Berlin",
  },
];

export default async function HomePage() {
  const [packages, guides] = await Promise.all([
    prisma.package.findMany({
      where: { active: true },
      orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
    }),
    prisma.guide.findMany({
      where: { active: true },
      orderBy: { experience: "desc" },
      take: 3,
    }),
  ]);

  const featured = (packages.filter((p) => p.featured).length >= 4
    ? packages.filter((p) => p.featured)
    : packages
  ).slice(0, 4);
  const jeeps = packages.filter((p) => p.category === "jeep").slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    name: site.fullName,
    url: site.url,
    description:
      "Locally run jeep safaris, guided tours and local guides in Mankulam and Munnar, Kerala.",
    telephone: site.phone,
    email: site.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Mankulam",
      addressLocality: "Munnar",
      addressRegion: "Kerala",
      postalCode: "685565",
      addressCountry: "IN",
    },
    areaServed: ["Munnar", "Mankulam", "Idukki", "Kerala"],
    sameAs: [site.instagram],
    priceRange: "₹₹",
    image: `${site.url}/images/kolukkumalai.jpg`,
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([jsonLd, faqJsonLd]) }}
      />

      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-forest">
        <Image
          src="/images/kolukkumalai.jpg"
          alt="Sunrise above a sea of clouds at Kolukkumalai near Munnar"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[center_55%]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#07150f]/90 via-[#07150f]/55 to-[#07150f]/15" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#07150f]/85 via-transparent to-[#07150f]/35" />

        <div className="shell relative flex min-h-[calc(100svh-4.5rem)] flex-col justify-end pb-14 pt-24 sm:min-h-[46rem] sm:justify-center sm:pb-24">
          <div className="max-w-3xl rise">
            <span className="eyebrow eyebrow-light">Mankulam · Munnar · Western Ghats</span>
            <h1 className="display mt-5 text-[clamp(3.6rem,8.5vw,7.4rem)] text-cream">
              <span className="block">Go where</span>
              <span className="block text-gold">the road ends.</span>
            </h1>
            <p className="mt-6 max-w-xl text-[0.98rem] leading-8 text-cream/75 sm:text-[1.05rem]">
              Private 4×4 safaris, guided tea-country walks and local guides who grew up
              here. We plan Munnar at your pace — from a 4am drive above the clouds to
              slow afternoons in the tea.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/experiences" className="btn btn-on-dark px-6 py-4">
                Explore experiences <ArrowUpRight className="h-4 w-4" />
              </Link>
              <a
                href={waLink()}
                target="_blank"
                rel="noreferrer"
                className="btn btn-outline-light px-6 py-4"
              >
                <MessageCircle className="h-4 w-4" /> WhatsApp a local
              </a>
            </div>
            <p className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] uppercase tracking-[0.14em] text-cream/45">
              <span>No buses</span>
              <span aria-hidden="true">·</span>
              <span>No queues</span>
              <span aria-hidden="true">·</span>
              <span>Just your own trail</span>
            </p>
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="border-b border-forest/10 bg-cream">
        <div className="shell grid grid-cols-2 gap-x-6 gap-y-4 py-5 lg:grid-cols-4">
          {[
            { icon: ShieldCheck, label: "Local, licensed guides" },
            { icon: Compass, label: "Private 4×4 jeeps" },
            { icon: MapPin, label: "Pickups across Munnar" },
            { icon: MessageCircle, label: "Instant WhatsApp help" },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-2.5">
              <item.icon className="h-4 w-4 shrink-0 text-clay" strokeWidth={1.8} />
              <span className="text-[0.72rem] font-semibold tracking-wide text-forest/75">
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Intro */}
      <section className="shell grid items-center gap-14 py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20 lg:py-28">
        <div>
          <span className="eyebrow">The Mankulam way</span>
          <h2 className="mt-4 font-display text-[2.7rem] leading-[0.98] text-forest sm:text-[3.8rem]">
            Not a tour.
            <br />
            A trail.
          </h2>
          <div className="prose-trail mt-7 max-w-xl text-[0.95rem]">
            <p>
              Mankulam sits just outside the Munnar crowds, at the edge of tea estates
              and shola forest. We grew up on these roads — and we plan trips the way
              we&apos;d plan them for friends: small groups, unhurried stops, and the
              detours you won&apos;t find on a map.
            </p>
            <p>
              Our jeeps are private 4×4s with local driver-guides. Our tours are led by
              people who know the names of the valleys. And every plan starts with a
              conversation.
            </p>
          </div>
          <Link href="/about" className="link-underline mt-7 text-sm text-forest">
            How we travel <ArrowRight className="h-4 w-4" />
          </Link>

          <div className="mt-10 grid grid-cols-3 gap-4 border-t border-forest/10 pt-6">
            {[
              { big: "4×4", small: "private jeeps" },
              { big: "Local", small: "guides & drivers" },
              { big: "24/7", small: "WhatsApp concierge" },
            ].map((stat) => (
              <div key={stat.big}>
                <div className="font-display text-2xl text-forest sm:text-3xl">{stat.big}</div>
                <div className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-moss">
                  {stat.small}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem]">
            <Image
              src="/images/tea-garden.jpg"
              alt="Rolling tea gardens in Munnar"
              fill
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-forest/20 to-transparent" />
          </div>
          <div className="absolute -bottom-8 -left-3 w-36 overflow-hidden rounded-2xl border-4 border-cream shadow-xl sm:-left-6 sm:w-48">
            <div className="relative aspect-square">
              <Image
                src="/images/sunrise.jpg"
                alt="Walkers heading through the tea slopes at sunrise"
                fill
                sizes="200px"
                className="object-cover"
              />
            </div>
          </div>
          <div className="absolute -right-2 top-6 rotate-2 rounded-full bg-cream px-4 py-2 shadow-lg sm:right-5">
            <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-clay">
              Munnar born · locally run
            </span>
          </div>
        </div>
      </section>

      {/* Featured */}
      <section className="border-y border-forest/10 bg-cream-deep/60">
        <div className="shell py-20 sm:py-24">
          <SectionHeading
            eyebrow="Curated experiences"
            title="Ways to meet the mountains."
            description="A handful of our favourite routes — each one private, paced for you, and led by someone who knows the way."
            action={
              <Link href="/experiences" className="btn btn-outline">
                View all experiences <ArrowUpRight className="h-4 w-4" />
              </Link>
            }
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {featured.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} />
            ))}
          </div>
        </div>
      </section>

      {/* Jeep safari */}
      <section className="relative overflow-hidden bg-forest py-20 text-cream sm:py-28">
        <div className="pointer-events-none absolute -right-32 top-1/2 h-[30rem] w-[30rem] -translate-y-1/2 rounded-full bg-gold/5 blur-3xl" />
        <div className="shell grid items-center gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <div className="relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem]">
              <Image
                src="/images/offroad.jpg"
                alt="A jeep trail through forest near Munnar"
                fill
                sizes="(min-width: 1024px) 42vw, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest/50 to-transparent" />
              <div className="absolute bottom-5 left-5 rounded-2xl border border-cream/15 bg-forest/70 px-4 py-3 backdrop-blur">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-cream/50">
                  Our kind of traffic
                </p>
                <p className="mt-1 font-display text-xl">Clouds, tea, nobody else.</p>
              </div>
            </div>
            <div className="absolute -right-3 -top-4 hidden rounded-full border border-cream/15 bg-forest-soft px-4 py-2 sm:block">
              <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-gold">
                Private jeep · up to 6
              </span>
            </div>
          </div>

          <div>
            <span className="eyebrow eyebrow-light">Jeep safaris</span>
            <h2 className="mt-4 font-display text-[2.6rem] leading-[0.98] text-cream sm:text-[3.6rem]">
              The best of Munnar is
              <span className="text-gold"> off the highway.</span>
            </h2>
            <p className="mt-5 max-w-xl text-sm leading-7 text-cream/60">
              Tea-estate tracks, stream crossings and sunrise ridges. Our driver-guides
              were born around these roads, and our jeeps are maintained for the real
              ones — not the tarmac.
            </p>

            <div className="mt-8 divide-y divide-cream/10 border-y border-cream/10">
              {jeeps.map((pkg) => (
                <Link
                  key={pkg.id}
                  href={`/experiences/${pkg.slug}`}
                  className="group flex items-center justify-between gap-5 py-4"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[0.95rem] font-semibold text-cream group-hover:text-gold">
                      {pkg.title}
                    </p>
                    <p className="mt-1 text-[11px] uppercase tracking-[0.12em] text-cream/35">
                      {pkg.duration} · {categoryMeta[pkg.category]?.short}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-4">
                    <span className="text-sm font-semibold text-cream/80">{priceLabel(pkg)}</span>
                    <span className="grid h-9 w-9 place-items-center rounded-full border border-cream/20 transition group-hover:border-gold group-hover:bg-gold group-hover:text-forest">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/jeep-safari" className="btn btn-on-dark">
                Explore jeep safaris <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={waLink("Hi Mankulam! I'd like to check jeep safari availability.")}
                target="_blank"
                rel="noreferrer"
                className="btn btn-outline-light"
              >
                Check availability
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Guides */}
      <section className="shell grid items-center gap-14 py-20 lg:grid-cols-[0.95fr_1.05fr] lg:gap-20 lg:py-28">
        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem]">
            <Image
              src="/images/sunrise.jpg"
              alt="Guests walking through the tea fields in the early morning"
              fill
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="absolute -bottom-6 right-3 max-w-[15rem] rounded-2xl bg-forest p-5 text-cream shadow-xl sm:right-6">
            <Quote className="h-5 w-5 text-gold" />
            <p className="mt-3 font-display text-lg leading-snug">
              &ldquo;We don&apos;t just show you Munnar. We introduce you to it.&rdquo;
            </p>
            <p className="mt-3 text-[10px] uppercase tracking-[0.16em] text-cream/40">
              The Mankulam guide collective
            </p>
          </div>
        </div>

        <div>
          <span className="eyebrow">Guide support</span>
          <h2 className="mt-4 font-display text-[2.6rem] leading-[0.98] text-forest sm:text-[3.6rem]">
            The hills make more sense with someone who lives here.
          </h2>
          <p className="mt-5 max-w-xl text-sm leading-7 text-moss">
            Add a local guide to any jeep safari or tour — or book them for a day of
            your own. They speak English, Malayalam and Tamil, carry the permits, and
            know which tea shop has the best banana fritters.
          </p>

          <div className="mt-8 space-y-3">
            {guides.map((guide) => (
              <div
                key={guide.id}
                className="flex items-center gap-4 rounded-2xl border border-forest/10 bg-[#fffdf8]/60 p-4"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-sage/25 font-display text-lg text-forest">
                  {guide.name.charAt(0)}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <p className="text-sm font-semibold text-forest">{guide.name}</p>
                    <span className="text-[10px] uppercase tracking-[0.12em] text-moss">
                      {guide.experience} yrs
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-moss">{guide.languages}</p>
                </div>
                <span className="shrink-0 text-sm font-semibold text-forest">
                  {formatINR(guide.ratePerDay)}
                  <span className="text-[10px] font-normal text-moss">/day</span>
                </span>
              </div>
            ))}
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/guides" className="btn btn-primary">
              Meet our guides <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href={waLink("Hi Mankulam! I'd like to add a local guide to my trip.")}
              target="_blank"
              rel="noreferrer"
              className="btn btn-outline"
            >
              Ask about a guide
            </a>
          </div>
        </div>
      </section>

      {/* How it works + WhatsApp */}
      <section className="border-y border-forest/10 bg-cream-deep/70">
        <div className="shell py-20 sm:py-24">
          <SectionHeading
            eyebrow="How it works"
            title="Three steps to your own trail."
            description="No call centres, no package fine print. Just a straightforward booking with people who answer their phones."
          />

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {steps.map((step, i) => (
              <div
                key={step.title}
                className="relative rounded-[1.5rem] border border-forest/10 bg-cream/80 p-6 sm:p-7"
              >
                <div className="flex items-center justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-forest text-cream">
                    <step.icon className="h-4 w-4" />
                  </span>
                  <span className="font-display text-3xl text-forest/15">0{i + 1}</span>
                </div>
                <h3 className="mt-6 font-display text-2xl text-forest">{step.title}</h3>
                <p className="mt-2.5 text-[0.83rem] leading-6 text-moss">{step.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 overflow-hidden rounded-[1.75rem] bg-forest text-cream">
            <div className="grid gap-8 p-7 sm:p-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:p-12">
              <div>
                <span className="eyebrow eyebrow-light">Always-on concierge</span>
                <h3 className="mt-3 font-display text-[2.1rem] leading-[1.02] sm:text-[2.8rem]">
                  A real person in your pocket.
                </h3>
                <p className="mt-4 max-w-xl text-sm leading-7 text-cream/60">
                  Our WhatsApp assistant replies 24/7 with routes, prices and
                  availability — then hands you to our team whenever you need. Send a
                  message, get a plan. No forms to fight with.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <a href={waLink()} target="_blank" rel="noreferrer" className="btn btn-on-dark">
                    <MessageCircle className="h-4 w-4" /> Chat on WhatsApp
                  </a>
                  <Link href="/book" className="btn btn-outline-light">
                    Book online
                  </Link>
                </div>
                <p className="mt-4 flex items-center gap-2 text-[11px] text-cream/35">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Secure online payments · UPI, cards, netbanking
                </p>
              </div>

              <div className="relative mx-auto w-full max-w-sm rounded-[1.4rem] border border-cream/10 bg-[#0a1d15] p-4">
                <div className="flex items-center gap-2 border-b border-cream/10 pb-3">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-[#25D366] text-[10px] font-bold text-white">
                    M
                  </span>
                  <div>
                    <p className="text-[11px] font-semibold text-cream">Mankulam Tours</p>
                    <p className="text-[9px] text-cream/35">online · replies instantly</p>
                  </div>
                </div>
                <div className="mt-4 space-y-2.5 text-[11px] leading-5">
                  <p className="ml-auto w-fit max-w-[85%] rounded-xl rounded-br-sm bg-[#25D366]/15 px-3 py-2 text-cream/85">
                    Hi! Can we do Kolukkumalai tomorrow?
                  </p>
                  <p className="w-fit max-w-[88%] rounded-xl rounded-bl-sm bg-cream/10 px-3 py-2 text-cream/80">
                    Yes — sunrise pickup at 4am. How many guests?
                  </p>
                  <p className="ml-auto w-fit max-w-[85%] rounded-xl rounded-br-sm bg-[#25D366]/15 px-3 py-2 text-cream/85">
                    Two of us. Can we pay online?
                  </p>
                  <p className="w-fit max-w-[88%] rounded-xl rounded-bl-sm bg-cream/10 px-3 py-2 text-cream/80">
                    Of course. I&apos;ve sent a secure 20% advance link. 🌄
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Guest stories */}
      <section className="shell py-20 sm:py-24">
        <SectionHeading
          eyebrow="Guest stories"
          title="Mornings people remember."
          description="A few notes from travellers who came for the views and left with a new favourite place."
          action={
            <div className="flex items-center gap-1.5 text-clay">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-current" />
              ))}
              <span className="ml-2 text-xs font-semibold text-moss">Guest favourite</span>
            </div>
          }
        />

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {guestStories.map((story) => (
            <figure
              key={story.name}
              className="flex flex-col rounded-[1.5rem] border border-forest/10 bg-[#fffdf8]/80 p-6 sm:p-7"
            >
              <div className="flex gap-1 text-gold">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-current" />
                ))}
              </div>
              <blockquote className="mt-5 flex-1 text-[0.9rem] leading-7 text-forest/80">
                &ldquo;{story.quote}&rdquo;
              </blockquote>
              <figcaption className="mt-6 border-t border-forest/10 pt-4">
                <p className="text-sm font-semibold text-forest">{story.name}</p>
                <p className="mt-0.5 text-[10px] uppercase tracking-[0.16em] text-moss">
                  {story.place}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="border-y border-forest/10 bg-cream-deep/50">
        <div className="shell grid gap-10 py-20 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:py-24">
          <div>
            <span className="eyebrow">Good to know</span>
            <h2 className="mt-4 font-display text-[2.6rem] leading-[0.98] text-forest sm:text-[3.3rem]">
              Questions, answered.
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-7 text-moss">
              Still unsure about something? Send a message — we answer every one, usually
              within a few minutes.
            </p>
            <a
              href={waLink()}
              target="_blank"
              rel="noreferrer"
              className="btn btn-primary mt-6"
            >
              <MessageCircle className="h-4 w-4" /> Ask us on WhatsApp
            </a>
          </div>
          <FaqList items={faqs} />
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative isolate overflow-hidden bg-forest">
        <Image
          src="/images/tea-garden.jpg"
          alt="Tea gardens in Munnar"
          fill
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-forest/80" />
        <div className="shell relative py-20 text-center text-cream sm:py-28">
          <span className="eyebrow eyebrow-light justify-center">Your trip, your pace</span>
          <h2 className="mx-auto mt-4 max-w-3xl font-display text-[2.7rem] leading-[0.98] sm:text-[4.2rem]">
            Your Munnar story starts with a message.
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-cream/60">
            Tell us your dates and what you love. We&apos;ll send a plan — with honest
            prices, local guides and no pressure.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/book" className="btn btn-on-dark px-6 py-4">
              Start planning <Sparkles className="h-4 w-4" />
            </Link>
            <a
              href={waLink()}
              target="_blank"
              rel="noreferrer"
              className="btn btn-outline-light px-6 py-4"
            >
              <MessageCircle className="h-4 w-4" /> WhatsApp us
            </a>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] uppercase tracking-[0.14em] text-cream/35">
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5" /> Private groups
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5" /> Free cancellation 48h
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Wallet className="h-3.5 w-3.5" /> {site.advancePercent}% advance
            </span>
          </div>
        </div>
      </section>
    </>
  );
}
