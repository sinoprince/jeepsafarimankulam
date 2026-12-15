import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Compass, Heart, Leaf, MapPin, MessageCircle, Mountain, Users } from "lucide-react";
import { site, waLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Our Story",
  description:
    "Mankulam Jeep Safari & Tours is a locally owned travel team in Munnar, Kerala. Meet the people, the jeeps and the trails behind your trip.",
  alternates: { canonical: "/about" },
};

const values = [
  {
    icon: MapPin,
    title: "Local first",
    body: "Our drivers, guides and office team live in Mankulam and Munnar. The money you spend stays in the hills.",
  },
  {
    icon: Users,
    title: "Small by design",
    body: "Private jeeps and small groups mean fewer tracks worn, more wildlife undisturbed, and a better day for you.",
  },
  {
    icon: Leaf,
    title: "Leave no trace",
    body: "We carry our waste out, avoid single-use plastic where we can, and stick to established trails.",
  },
  {
    icon: Heart,
    title: "Honest advice",
    body: "If a route isn't right for your group, we'll say so. We'd rather plan you a great day than sell you a bad one.",
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="shell grid gap-10 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-24">
        <div>
          <span className="eyebrow">Our story</span>
          <h1 className="display mt-4 text-[clamp(2.9rem,6.5vw,5rem)] text-forest">
            Born in Mankulam.
            <br />
            <span className="text-clay">Built for the hills.</span>
          </h1>
          <p className="mt-6 max-w-xl text-[0.95rem] leading-8 text-forest/75">
            Mankulam is a small village on the edge of Munnar&apos;s tea country — a
            place of estate roads, cardamom gardens and mornings that start with mist.
            We began with one jeep and a simple idea: show people the Munnar we grew up
            with, not the one on a tour itinerary.
          </p>
          <p className="mt-4 font-display text-xl text-moss">
            &ldquo;മൂന്നാറിന്റെ വഴികളിലൂടെ&rdquo; — through the paths of Munnar.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/experiences" className="btn btn-primary">
              Explore our experiences <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href={waLink()}
              target="_blank"
              rel="noreferrer"
              className="btn btn-outline"
            >
              <MessageCircle className="h-4 w-4" /> Say hello
            </a>
          </div>
        </div>
        <div className="relative">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem]">
            <Image
              src="/images/tea-garden.jpg"
              alt="Tea gardens around Munnar"
              fill
              priority
              sizes="(min-width: 1024px) 42vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="absolute -bottom-6 -left-4 w-40 overflow-hidden rounded-2xl border-4 border-cream shadow-xl sm:w-52">
            <div className="relative aspect-[4/3]">
              <Image
                src="/images/offroad.jpg"
                alt="A jeep trail through the forest"
                fill
                sizes="220px"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-forest/10 bg-forest text-cream">
        <div className="shell grid gap-10 py-16 sm:py-20 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div>
            <span className="eyebrow eyebrow-light">Why we do it</span>
            <h2 className="mt-3 font-display text-[2.4rem] leading-[1.02] sm:text-[3.2rem]">
              The hills don&apos;t need more tourists. They need better guests.
            </h2>
          </div>
          <div className="space-y-5 text-sm leading-8 text-cream/60">
            <p>
              Munnar receives more visitors every year, but most of them see the same
              three viewpoints from the same bus. Meanwhile, the people who know the
              place best — the drivers, tea workers, village guides — are often left on
              the edges of the industry.
            </p>
            <p>
              We wanted to build something different: a small, local team that pays fair
              wages, keeps groups private, and treats the forest like a neighbour rather
              than a product. It is not the easiest way to run a travel business. It is
              the only way we know.
            </p>
            <p>
              When you book with us, you&apos;re not buying a ticket. You&apos;re hiring
              a neighbour to show you around — and that changes the whole day.
            </p>
          </div>
        </div>
      </section>

      <section className="shell py-16 sm:py-20">
        <span className="eyebrow">What we stand for</span>
        <h2 className="mt-3 max-w-2xl font-display text-[2.4rem] leading-none text-forest sm:text-[3.2rem]">
          Four things we won&apos;t compromise on.
        </h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((value) => (
            <div key={value.title} className="rounded-2xl border border-forest/10 bg-[#fffdf8]/60 p-6">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-sage/25 text-forest">
                <value.icon className="h-4 w-4" />
              </span>
              <h3 className="mt-5 font-display text-2xl text-forest">{value.title}</h3>
              <p className="mt-2 text-[0.78rem] leading-6 text-moss">{value.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-cream-deep/60">
        <div className="shell grid gap-10 py-16 lg:grid-cols-2 lg:gap-16">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem]">
            <Image
              src="/images/tea.jpg"
              alt="A working tea estate in Munnar"
              fill
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="lg:py-6">
            <span className="eyebrow">The team</span>
            <h2 className="mt-3 font-display text-[2.4rem] leading-none text-forest sm:text-[3.1rem]">
              A small crew with deep roots.
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-7 text-moss">
              Drivers who grew up on estate roads. Guides who know the name of every
              ridge. A booking team that answers WhatsApp at odd hours because they
              genuinely love planning trips.
            </p>
            <div className="mt-6 space-y-4">
              {[
                {
                  icon: Compass,
                  title: "Driver-guides",
                  body: "Licensed, hill-trained and full of stories. They are the heart of every jeep safari.",
                },
                {
                  icon: Mountain,
                  title: "Trek leaders",
                  body: "Forest-permit holders and first-aid trained, with a deep respect for the high ranges.",
                },
                {
                  icon: Users,
                  title: "Local guides",
                  body: "Tea estate specialists, birders and village storytellers, matched to your interests.",
                },
              ].map((item) => (
                <div key={item.title} className="flex gap-4 border-t border-forest/10 pt-4">
                  <item.icon className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
                  <div>
                    <p className="text-sm font-semibold text-forest">{item.title}</p>
                    <p className="mt-1 text-[0.78rem] leading-6 text-moss">{item.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="relative isolate overflow-hidden bg-forest">
        <Image
          src="/images/hero.jpg"
          alt="Tea country around Munnar"
          fill
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-forest/80" />
        <div className="shell relative py-16 text-center text-cream sm:py-20">
          <h2 className="mx-auto max-w-2xl font-display text-[2.4rem] leading-none sm:text-[3.4rem]">
            Come see what we mean.
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-cream/60">
            The kettle is always on, and the jeep is usually pointed at a hill. Let&apos;s
            plan your day.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/book" className="btn btn-on-dark px-6 py-3.5">
              Book an experience
            </Link>
            <a
              href={waLink()}
              target="_blank"
              rel="noreferrer"
              className="btn btn-outline-light px-6 py-3.5"
            >
              <MessageCircle className="h-4 w-4" /> WhatsApp us
            </a>
          </div>
          <p className="mt-6 text-[10px] uppercase tracking-[0.16em] text-cream/30">
            {site.address}
          </p>
        </div>
      </section>
    </>
  );
}
