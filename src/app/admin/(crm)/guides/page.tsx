import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Compass, Eye, EyeOff, Plus } from "lucide-react";
import { prisma } from "@/lib/db";
import { formatINR } from "@/lib/money";
import { EmptyState, PageHeader } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Guides" };
export const dynamic = "force-dynamic";

export default async function AdminGuidesPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; archived?: string; deleted?: string }>;
}) {
  const params = await searchParams;
  const guides = await prisma.guide.findMany({
    orderBy: [{ active: "desc" }, { experience: "desc" }],
    include: { _count: { select: { bookings: true } } },
  });

  const notice = params.saved
    ? "Guide saved and the public guide page updated."
    : params.archived
      ? "This guide has bookings, so they were marked unavailable instead of deleted."
      : params.deleted
        ? "Guide removed."
        : "";

  return (
    <>
      <PageHeader
        eyebrow="Guides"
        title="The people who make the hills make sense."
        description="Manage the local guides guests can add to a booking. Day rates appear on the public site."
        actions={
          <Link href="/admin/guides/new" className="btn btn-primary px-4 py-2.5 text-xs">
            <Plus className="h-3.5 w-3.5" /> Add guide
          </Link>
        }
      />

      {notice && (
        <p className="mt-4 flex items-start gap-2 rounded-xl bg-sage/20 px-4 py-3 text-[11px] leading-5 text-forest">
          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {notice}
        </p>
      )}

      {guides.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            icon={Compass}
            title="No guides yet"
            body="Add the guides your team works with. Guests can select one while booking."
            action={
              <Link href="/admin/guides/new" className="btn btn-primary px-4 py-2 text-xs">
                Add the first guide
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {guides.map((guide) => (
            <article
              key={guide.id}
              className={`rounded-2xl border bg-[#fffdf8]/80 p-5 ${
                guide.active ? "border-forest/10" : "border-clay/20 opacity-80"
              }`}
            >
              <div className="flex items-start gap-4">
                <span className="relative grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-full bg-sage/30 font-display text-2xl text-forest">
                  {guide.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={guide.photo}
                      alt={guide.name}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  ) : (
                    guide.name.charAt(0)
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h2 className="font-display text-2xl leading-tight text-forest">
                        {guide.name}
                      </h2>
                      <p className="mt-1 text-[10px] uppercase tracking-[0.1em] text-moss">
                        {guide.experience} yrs · {guide.languages}
                      </p>
                    </div>
                    <span className="rounded-full bg-cream-deep px-3 py-1 text-[11px] font-bold text-forest">
                      {formatINR(guide.ratePerDay)}
                      <span className="font-normal text-moss">/day</span>
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-[0.75rem] leading-5 text-moss">{guide.bio}</p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-forest/10 pt-3">
                <div className="flex items-center gap-3 text-[9px] uppercase tracking-[0.1em]">
                  {guide.active ? (
                    <span className="inline-flex items-center gap-1 text-forest">
                      <Eye className="h-3 w-3" /> Available
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-clay">
                      <EyeOff className="h-3 w-3" /> Unavailable
                    </span>
                  )}
                  <span className="text-moss/60">{guide._count.bookings} bookings</span>
                </div>
                <Link
                  href={`/admin/guides/${guide.id}`}
                  className="btn btn-outline px-3 py-2 text-[10px]"
                >
                  Edit <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
