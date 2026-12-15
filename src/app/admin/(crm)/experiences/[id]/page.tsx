import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  ExternalLink,
  Eye,
  EyeOff,
  Sparkles,
  Trash2,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { formatDateTime } from "@/lib/dates";
import { categoryMeta } from "@/lib/site";
import { PageHeader, SectionCard } from "@/components/admin/ui";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { ExperienceForm } from "@/components/admin/ExperienceForm";
import { deleteExperience } from "../actions";

export const metadata: Metadata = { title: "Edit experience" };
export const dynamic = "force-dynamic";

export default async function EditExperiencePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const pkg = await prisma.package.findUnique({
    where: { id },
    include: { _count: { select: { bookings: true } } },
  });
  if (!pkg) notFound();

  const category = categoryMeta[pkg.category] ?? categoryMeta.tour;

  return (
    <>
      <Link
        href="/admin/experiences"
        className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-moss transition hover:text-forest"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> All experiences
      </Link>

      <div className="mt-4">
        <PageHeader
          eyebrow={`${category.label} · ${pkg._count.bookings} ${
            pkg._count.bookings === 1 ? "booking" : "bookings"
          }`}
          title={pkg.title}
          description={`/experiences/${pkg.slug}`}
          actions={
            pkg.active ? (
              <Link
                href={`/experiences/${pkg.slug}`}
                target="_blank"
                className="btn btn-outline px-4 py-2.5 text-xs"
              >
                <ExternalLink className="h-3.5 w-3.5" /> View on site
              </Link>
            ) : undefined
          }
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_18rem]">
        <ExperienceForm pkg={pkg} />

        <aside className="space-y-4 xl:order-last">
          <SectionCard title="Status">
            <div className="space-y-3 p-5 text-[11px] leading-5 text-moss">
              <p className="flex items-center gap-2">
                {pkg.active ? (
                  <>
                    <Eye className="h-3.5 w-3.5 text-forest" />
                    <span className="font-semibold text-forest">Live on the website</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="h-3.5 w-3.5 text-clay" />
                    <span className="font-semibold text-clay">Hidden from the website</span>
                  </>
                )}
              </p>
              {pkg.featured && (
                <p className="flex items-center gap-2 text-forest">
                  <Sparkles className="h-3.5 w-3.5 text-gold" /> Featured on the homepage
                </p>
              )}
              <p className="flex items-center gap-2">
                <CalendarDays className="h-3.5 w-3.5 text-clay" />
                Created {formatDateTime(pkg.createdAt)}
              </p>
              <p className="flex items-center gap-2">
                <CalendarDays className="h-3.5 w-3.5 text-clay" />
                Updated {formatDateTime(pkg.updatedAt)}
              </p>
              <p className="border-t border-forest/10 pt-3">
                {pkg._count.bookings} bookings reference this experience.
              </p>
            </div>
          </SectionCard>

          <SectionCard title="Remove">
            <form action={deleteExperience} className="p-4">
              <input type="hidden" name="id" value={pkg.id} />
              <SubmitButton
                className="btn btn-outline w-full py-2.5 text-[11px] text-clay"
                pendingLabel="Removing…"
                confirm={
                  pkg._count.bookings > 0
                    ? "This experience has bookings, so it will be hidden from the site instead of deleted. Continue?"
                    : "Delete this experience permanently? This cannot be undone."
                }
              >
                <Trash2 className="h-3.5 w-3.5" />
                {pkg._count.bookings > 0 ? "Hide from site" : "Delete experience"}
              </SubmitButton>
              <p className="mt-2 text-[9px] leading-4 text-moss/70">
                {pkg._count.bookings > 0
                  ? "Booking history depends on this record, so it is archived rather than removed."
                  : "No bookings reference this experience, so it can be safely deleted."}
              </p>
            </form>
          </SectionCard>
        </aside>
      </div>
    </>
  );
}
