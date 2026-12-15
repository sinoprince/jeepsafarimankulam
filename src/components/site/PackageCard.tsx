import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Package } from "@prisma/client";
import { categoryMeta } from "@/lib/site";
import { priceLabel } from "@/lib/money";

export function PackageCard({ pkg, priority = false }: { pkg: Package; priority?: boolean }) {
  const category = categoryMeta[pkg.category] ?? categoryMeta.tour;

  return (
    <Link
      href={`/experiences/${pkg.slug}`}
      className="group flex flex-col overflow-hidden rounded-[1.6rem] border border-forest/10 bg-[#fffdf8]/70 transition duration-500 hover:-translate-y-1 hover:border-forest/20 hover:shadow-[0_24px_50px_-30px_rgba(16,41,31,0.45)]"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-cream-deep">
        <Image
          src={pkg.image}
          alt={pkg.title}
          fill
          priority={priority}
          unoptimized={!pkg.image.startsWith("/")}
          sizes="(min-width: 1280px) 30vw, (min-width: 768px) 45vw, 100vw"
          className="object-cover transition duration-700 group-hover:scale-[1.05]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest/35 via-transparent to-transparent" />
        <span className="chip absolute left-4 top-4 bg-cream/95 text-forest backdrop-blur">
          {category.label}
        </span>
        <span className="absolute bottom-4 right-4 rounded-full bg-forest/80 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-cream backdrop-blur">
          {pkg.duration}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="font-display text-[1.65rem] leading-[1.1] text-forest">{pkg.title}</h3>
        <p className="mt-2.5 line-clamp-2 text-[0.83rem] leading-6 text-moss">{pkg.summary}</p>
        <div className="mt-5 flex items-end justify-between gap-4 border-t border-forest/10 pt-4">
          <div>
            <span className="block text-[9px] font-bold uppercase tracking-[0.16em] text-moss">
              From
            </span>
            <span className="mt-0.5 block text-sm font-bold text-forest">{priceLabel(pkg)}</span>
          </div>
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-forest/15 text-forest transition group-hover:border-forest group-hover:bg-forest group-hover:text-cream">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}
