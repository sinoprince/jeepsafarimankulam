import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { prisma } from "@/lib/db";
import { priceLabel } from "@/lib/money";
import { getRoute } from "@/data/routes";

export const metadata: Metadata = {
  title: "Safari Route Maps",
  description:
    "Satellite route maps and place-by-place virtual tours for all four Mankulam & Munnar jeep safari packages.",
  alternates: { canonical: "/routes" },
};

export default async function RoutesIndexPage() {
  const packages = await prisma.package.findMany({
    where: { active: true },
    orderBy: { sortOrder: "asc" },
    select: { slug: true, title: true, pricePerJeep: true, pricePerPerson: true, image: true },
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
            Choose a safari. Follow every stop.
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-7 text-cream/60">
            Each route has its own satellite map, stop timings and photos of the places
            you&apos;ll visit.
          </p>
        </div>
      </section>

      <section className="shell py-14 sm:py-20">
        <div className="grid gap-6 md:grid-cols-2">
          {routes.map(({ pkg, route }) => (
            <Link
              key={pkg.slug}
              href={`/routes/${pkg.slug}`}
              className="group overflow-hidden rounded-[1.5rem] border border-forest/10 bg-[#fffdf8]/80 transition hover:border-forest/30 hover:shadow-lg"
            >
              <div className="relative aspect-[16/9] w-full bg-cream-deep">
                <Image
                  src={pkg.image}
                  alt={pkg.title}
                  fill
                  sizes="(min-width: 768px) 45vw, 100vw"
                  className="object-cover transition duration-500 group-hover:scale-[1.03]"
                />
                <span className="absolute bottom-3 left-3 chip bg-forest/85 text-cream normal-case tracking-normal">
                  {route.stops.length} stops · {route.duration}
                </span>
              </div>
              <div className="p-6">
                <h2 className="font-display text-2xl leading-snug text-forest group-hover:text-clay">
                  {pkg.title}
                </h2>
                <p className="mt-2 text-xs leading-6 text-moss">{route.summary}</p>
                <div className="mt-5 flex items-center justify-between gap-3">
                  <span className="text-sm font-semibold text-forest">{priceLabel(pkg)}</span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-clay">
                    Open route map <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
