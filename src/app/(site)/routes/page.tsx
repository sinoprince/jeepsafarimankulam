import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Coffee, Flag, MapPin, Navigation } from "lucide-react";
import { prisma } from "@/lib/db";
import { priceLabel } from "@/lib/money";
import { getRoute } from "@/data/routes";
import { RouteTimeline } from "@/components/site/RouteTimeline";

export const metadata: Metadata = {
  title: "Safari Route Maps & Itineraries",
  description:
    "Stop-by-stop route maps with timings for all four Mankulam & Munnar jeep safari packages, including waterfalls, viewpoints and the Anakulam elephant point.",
  alternates: { canonical: "/routes" },
};

export default async function RoutesPage() {
  const packages = await prisma.package.findMany({
    where: { active: true },
    orderBy: { sortOrder: "asc" },
    select: { slug: true, title: true, duration: true, summary: true, pricePerJeep: true, pricePerPerson: true },
  });

  const routes = packages.flatMap((pkg) => {
    const route = getRoute(pkg.slug);
    return route ? [{ pkg, route }] : [];
  });

  return (
    <>
      <section className="border-b border-forest/10 bg-forest text-cream">
        <div className="shell py-14 sm:py-20">
          <span className="eyebrow eyebrow-light">Route maps · virtual tour</span>
          <h1 className="display mt-4 max-w-3xl text-[clamp(2.6rem,6vw,4.6rem)]">
            Every stop, every turn, every hour.
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-7 text-cream/60">
            Walk through all four of our safari routes before you book. Each stop has
            its timing and a short note so you know exactly what your day looks like.
          </p>
          <div className="mt-8 flex flex-wrap gap-2">
            {routes.map(({ pkg, route }, i) => (
              <a
                key={pkg.slug}
                href={`#${pkg.slug}`}
                className="rounded-full border border-cream/25 px-4 py-2 text-xs font-semibold text-cream/85 transition hover:bg-cream hover:text-forest"
              >
                {i + 1}. {pkg.title.split("–")[0].trim()}
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="shell py-14 sm:py-20">
        <div className="mb-10 flex flex-wrap gap-3 text-[11px] font-semibold text-moss">
          <span className="inline-flex items-center gap-1.5"><Navigation className="h-3.5 w-3.5 text-clay" /> Pickup</span>
          <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-clay" /> Sightseeing</span>
          <span className="inline-flex items-center gap-1.5"><Coffee className="h-3.5 w-3.5 text-clay" /> Meal break</span>
          <span className="inline-flex items-center gap-1.5"><Flag className="h-3.5 w-3.5 text-clay" /> Drop-off</span>
        </div>

        <div className="space-y-16">
          {routes.map(({ pkg, route }, i) => (
            <section
              key={pkg.slug}
              id={pkg.slug}
              className="scroll-mt-24 border-t border-forest/10 pt-12 first:border-t-0 first:pt-0"
            >
              <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <span className="eyebrow">Route {i + 1} · {route.duration}</span>
                  <h2 className="mt-3 font-display text-[2rem] leading-tight text-forest sm:text-[2.6rem]">
                    {pkg.title}
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm leading-7 text-moss">{pkg.summary}</p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-3">
                  <span className="text-sm font-semibold text-forest">{priceLabel(pkg)}</span>
                  <Link href={`/experiences/${pkg.slug}`} className="btn btn-primary px-4 py-2.5 text-xs">
                    View &amp; book <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              {route.freeFarmVisit && (
                <p className="mt-5 inline-flex rounded-full bg-gold/20 px-4 py-2 text-[11px] font-semibold text-forest">
                  Kerala farm visit included free (regular ₹100 per person)
                </p>
              )}

              <div className="mt-8 max-w-3xl">
                <RouteTimeline stops={route.stops} />
              </div>
            </section>
          ))}
        </div>
      </section>
    </>
  );
}
