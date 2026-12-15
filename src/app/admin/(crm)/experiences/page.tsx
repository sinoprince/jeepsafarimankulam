import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Mountain,
  Plus,
  Sparkles,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { formatDateShort } from "@/lib/dates";
import { formatINR } from "@/lib/money";
import { categoryMeta } from "@/lib/site";
import { EmptyState, PageHeader } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Experiences" };
export const dynamic = "force-dynamic";

export default async function AdminExperiencesPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; archived?: string; deleted?: string }>;
}) {
  const params = await searchParams;
  const packages = await prisma.package.findMany({
    orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
    include: { _count: { select: { bookings: true } } },
  });

  const notice = params.saved
    ? "Experience saved and the public site updated."
    : params.archived
      ? "This experience has bookings, so it was hidden from the site instead of deleted."
      : params.deleted
        ? "Experience deleted."
        : "";

  return (
    <>
      <PageHeader
        eyebrow="Experiences"
        title="The collection, curated by you."
        description="Add routes, update prices and hide anything that shouldn't be on the site. Changes go live immediately."
        actions={
          <Link href="/admin/experiences/new" className="btn btn-primary px-4 py-2.5 text-xs">
            <Plus className="h-3.5 w-3.5" /> New experience
          </Link>
        }
      />

      {notice && (
        <p className="mt-4 flex items-start gap-2 rounded-xl bg-sage/20 px-4 py-3 text-[11px] leading-5 text-forest">
          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {notice}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-3 text-[10px] uppercase tracking-[0.1em] text-moss">
        <span>{packages.filter((p) => p.active).length} live</span>
        <span aria-hidden="true">·</span>
        <span>{packages.filter((p) => !p.active).length} hidden</span>
        <span aria-hidden="true">·</span>
        <span>{packages.filter((p) => p.featured).length} featured</span>
      </div>

      {packages.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            icon={Mountain}
            title="No experiences yet"
            body="Create your first route. It will appear on the homepage and experiences page immediately."
            action={
              <Link href="/admin/experiences/new" className="btn btn-primary px-4 py-2 text-xs">
                Create an experience
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {packages.map((pkg) => {
            const category = categoryMeta[pkg.category] ?? categoryMeta.tour;
            return (
              <article
                key={pkg.id}
                className={`flex flex-col overflow-hidden rounded-2xl border bg-[#fffdf8]/80 ${
                  pkg.active ? "border-forest/10" : "border-clay/20 opacity-80"
                }`}
              >
                <div className="relative h-36 overflow-hidden bg-cream-deep">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={pkg.image}
                    alt={pkg.title}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-forest/40 via-transparent to-transparent" />
                  <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                    <span className="rounded-full bg-cream/95 px-2.5 py-1 text-[8px] font-bold uppercase tracking-[0.12em] text-forest">
                      {category.short}
                    </span>
                    {pkg.featured && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-gold px-2.5 py-1 text-[8px] font-bold uppercase tracking-[0.1em] text-forest">
                        <Sparkles className="h-2.5 w-2.5" /> Featured
                      </span>
                    )}
                  </div>
                  <span className="absolute bottom-3 right-3 rounded-full bg-forest/80 px-2.5 py-1 text-[9px] font-semibold text-cream">
                    {pkg.duration}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <h2 className="font-display text-xl leading-tight text-forest">{pkg.title}</h2>
                  <p className="mt-1 line-clamp-2 text-[0.72rem] leading-5 text-moss">
                    {pkg.summary}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-moss">
                    <span className="font-semibold text-forest">
                      {pkg.pricePerJeep
                        ? `${formatINR(pkg.pricePerJeep)}/jeep`
                        : `${formatINR(pkg.pricePerPerson)}/person`}
                    </span>
                    <span>·</span>
                    <span>{pkg._count.bookings} bookings</span>
                    <span>·</span>
                    <span>Sort {pkg.sortOrder}</span>
                  </div>

                  <div className="mt-3 flex items-center gap-2 text-[9px] uppercase tracking-[0.1em]">
                    {pkg.active ? (
                      <span className="inline-flex items-center gap-1 text-forest">
                        <Eye className="h-3 w-3" /> Live
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-clay">
                        <EyeOff className="h-3 w-3" /> Hidden
                      </span>
                    )}
                    <span className="text-moss/60">updated {formatDateShort(pkg.updatedAt)}</span>
                  </div>

                  <div className="mt-4 flex items-center gap-2 border-t border-forest/10 pt-3">
                    <Link
                      href={`/admin/experiences/${pkg.id}`}
                      className="btn btn-outline flex-1 px-3 py-2 text-[10px]"
                    >
                      Edit <ArrowRight className="h-3 w-3" />
                    </Link>
                    {pkg.active && (
                      <Link
                        href={`/experiences/${pkg.slug}`}
                        target="_blank"
                        className="btn btn-primary px-3 py-2 text-[10px]"
                      >
                        View
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
