import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Eye, EyeOff, Trash2 } from "lucide-react";
import { prisma } from "@/lib/db";
import { formatDateTime } from "@/lib/dates";
import { PageHeader, SectionCard } from "@/components/admin/ui";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { GuideForm } from "@/components/admin/GuideForm";
import { deleteGuide } from "../actions";

export const metadata: Metadata = { title: "Edit guide" };
export const dynamic = "force-dynamic";

export default async function EditGuidePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const guide = await prisma.guide.findUnique({
    where: { id },
    include: { _count: { select: { bookings: true } } },
  });
  if (!guide) notFound();

  return (
    <>
      <Link
        href="/admin/guides"
        className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-moss transition hover:text-forest"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> All guides
      </Link>

      <div className="mt-4">
        <PageHeader
          eyebrow={`${guide._count.bookings} ${
            guide._count.bookings === 1 ? "booking" : "bookings"
          }`}
          title={guide.name}
          description={`${guide.experience} years guiding · ${guide.languages}`}
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_18rem]">
        <GuideForm guide={guide} />

        <aside className="space-y-4">
          <SectionCard title="Status">
            <div className="space-y-3 p-5 text-[11px] leading-5 text-moss">
              <p className="flex items-center gap-2">
                {guide.active ? (
                  <>
                    <Eye className="h-3.5 w-3.5 text-forest" />
                    <span className="font-semibold text-forest">Available for bookings</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="h-3.5 w-3.5 text-clay" />
                    <span className="font-semibold text-clay">Not available</span>
                  </>
                )}
              </p>
              <p className="flex items-center gap-2">
                <CalendarDays className="h-3.5 w-3.5 text-clay" />
                Added {formatDateTime(guide.createdAt)}
              </p>
              <p className="flex items-center gap-2">
                <CalendarDays className="h-3.5 w-3.5 text-clay" />
                Updated {formatDateTime(guide.updatedAt)}
              </p>
              <p className="border-t border-forest/10 pt-3">
                {guide._count.bookings} bookings include this guide.
              </p>
            </div>
          </SectionCard>

          <SectionCard title="Remove">
            <form action={deleteGuide} className="p-4">
              <input type="hidden" name="id" value={guide.id} />
              <SubmitButton
                className="btn btn-outline w-full py-2.5 text-[11px] text-clay"
                pendingLabel="Removing…"
                confirm={
                  guide._count.bookings > 0
                    ? "This guide has bookings, so they will be marked unavailable instead of deleted. Continue?"
                    : "Delete this guide permanently? This cannot be undone."
                }
              >
                <Trash2 className="h-3.5 w-3.5" />
                {guide._count.bookings > 0 ? "Mark unavailable" : "Delete guide"}
              </SubmitButton>
              <p className="mt-2 text-[9px] leading-4 text-moss/70">
                {guide._count.bookings > 0
                  ? "Booking history depends on this record, so it is archived rather than removed."
                  : "No bookings reference this guide, so they can be safely removed."}
              </p>
            </form>
          </SectionCard>
        </aside>
      </div>
    </>
  );
}
