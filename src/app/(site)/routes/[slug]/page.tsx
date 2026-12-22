import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ExternalLink, MapPin } from "lucide-react";
import { prisma } from "@/lib/db";
import { priceLabel } from "@/lib/money";
import { getRoute, safariRoutes } from "@/data/routes";
import { SatelliteMap } from "@/components/site/SatelliteMap";

type Params = { slug: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const route = getRoute(slug);
  if (!route) return { title: "Route not found" };
  return {
    title: `${route.title} · Route Map`,
    description: `Stop-by-stop satellite route map and place photos for ${route.title}.`,
    alternates: { canonical: `/routes/${slug}` },
  };
}

export default async function PackageRoutePage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const route = getRoute(slug);
  if (!route) notFound();

  const pkg = await prisma.package.findUnique({ where: { slug } });
  if (!pkg || !pkg.active) notFound();

  const points = route.stops
    .filter((s): s is typeof s & { lat: number; lng: number } =>
      typeof s.lat === "number" && typeof s.lng === "number"
    )
    .map((s) => ({ order: s.order, name: s.name, time: s.time, lat: s.lat, lng: s.lng }));

  const others = safariRoutes.filter((r) => r.slug !== slug);

  return (
    <>
      <section className="relative isolate overflow-hidden bg-forest text-cream">
        <Image
          src={pkg.image}
          alt={pkg.title}
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-25"
        />
        <div className="shell relative py-14 sm:py-20">
          <Link
            href={`/experiences/${pkg.slug}`}
            className="text-xs font-semibold text-cream/70 transition hover:text-cream"
          >
            ← Back to experience
          </Link>
          <span className="eyebrow eyebrow-light mt-6">Route map · satellite &amp; photos</span>
          <h1 className="display mt-4 max-w-3xl text-[clamp(2.4rem,5vw,4rem)]">
            {pkg.title}
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-cream/70">{route.summary}</p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className="chip bg-cream/15 text-cream normal-case tracking-normal">
              {route.duration}
            </span>
            <span className="chip bg-gold/25 text-cream normal-case tracking-normal">
              {priceLabel(pkg)}
            </span>
            <Link
              href={`/experiences/${pkg.slug}`}
              className="btn btn-on-dark px-5 py-2.5 text-xs"
            >
              Book this trip <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      <section className="shell py-12 sm:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="eyebrow">Satellite route view</span>
            <h2 className="mt-3 font-display text-[2rem] leading-tight text-forest sm:text-[2.6rem]">
              Follow the trail from above.
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-moss">
              Numbered pins mark the mapped stops on satellite imagery. Tap a pin for
              the stop name and timing.
            </p>
          </div>
          {points.length > 0 && (
            <a
              href={`https://maps.google.com/maps?q=${points[0].lat},${points[0].lng}&t=k&z=13`}
              target="_blank"
              rel="noreferrer"
              className="btn btn-outline px-4 py-2.5 text-xs"
            >
              <ExternalLink className="h-3.5 w-3.5" /> Open in Google Maps (satellite)
            </a>
          )}
        </div>

        <div className="mt-7">
          <SatelliteMap points={points} />
        </div>

        {route.freeFarmVisit && (
          <p className="mt-5 inline-flex rounded-full bg-gold/20 px-4 py-2 text-[11px] font-semibold text-forest">
            Kerala farm visit included free (regular ₹100 per person)
          </p>
        )}

        <div className="mt-12">
          <span className="eyebrow">Virtual tour · place by place</span>
          <h2 className="mt-3 font-display text-[2rem] leading-tight text-forest sm:text-[2.6rem]">
            Every stop, with its photo &amp; timing
          </h2>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {route.stops.map((stop) => (
              <article
                key={stop.order}
                className="overflow-hidden rounded-[1.5rem] border border-forest/10 bg-[#fffdf8]/80"
              >
                <div className="relative aspect-[16/10] w-full bg-cream-deep">
                  <Image
                    src={stop.image}
                    alt={stop.name}
                    fill
                    sizes="(min-width: 768px) 45vw, 100vw"
                    className="object-cover"
                  />
                  <span className="absolute left-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-forest text-xs font-bold text-cream ring-2 ring-gold">
                    {stop.order}
                  </span>
                </div>
                <div className="p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="text-base font-semibold text-forest">{stop.name}</h3>
                    <span className="chip bg-cream-deep/70 text-forest normal-case tracking-normal">
                      {stop.time}
                    </span>
                  </div>
                  <p className="mt-2 text-[0.82rem] leading-6 text-moss">{stop.note}</p>
                  {typeof stop.lat === "number" && typeof stop.lng === "number" && (
                    <a
                      href={`https://maps.google.com/maps?q=${stop.lat},${stop.lng}&t=k&z=15`}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-semibold text-clay hover:underline"
                    >
                      <MapPin className="h-3.5 w-3.5" /> Satellite view of this stop
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="mt-16 border-t border-forest/10 pt-12">
          <span className="eyebrow">Explore other routes</span>
          <h2 className="mt-3 font-display text-[2rem] leading-tight text-forest sm:text-[2.6rem]">
            Other safari plans
          </h2>
          <div className="mt-7 grid gap-4 sm:grid-cols-3">
            {others.map((other) => (
              <Link
                key={other.slug}
                href={`/routes/${other.slug}`}
                className="group rounded-[1.5rem] border border-forest/10 bg-[#fffdf8]/80 p-5 transition hover:border-forest/30 hover:shadow-md"
              >
                <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-clay">
                  {other.duration}
                </span>
                <h3 className="mt-2 font-display text-xl leading-snug text-forest group-hover:text-clay">
                  {other.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-xs leading-6 text-moss">
                  {other.summary}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-forest">
                  View route map <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
