import Link from "next/link";
import { Star, Trash2 } from "lucide-react";
import { prisma } from "@/lib/db";
import { formatDateTime } from "@/lib/dates";
import { EmptyState, PageHeader, StatusPill } from "@/components/admin/ui";
import { deleteFeedback, setFeedbackStatus } from "./actions";

export const dynamic = "force-dynamic";

const filters = [
  { value: "all", label: "All" },
  { value: "pending", label: "To review" },
  { value: "approved", label: "Published" },
  { value: "hidden", label: "Hidden" },
] as const;

export default async function AdminFeedbackPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const active = filters.some((f) => f.value === status) ? status! : "all";

  const [items, allCount, pendingCount, approvedCount, hiddenCount] = await Promise.all([
    prisma.feedback.findMany({
      where: active === "all" ? undefined : { status: active },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: { package: { select: { title: true, slug: true } } },
    }),
    prisma.feedback.count(),
    prisma.feedback.count({ where: { status: "pending" } }),
    prisma.feedback.count({ where: { status: "approved" } }),
    prisma.feedback.count({ where: { status: "hidden" } }),
  ]);

  const counts: Record<string, number> = {
    all: allCount,
    pending: pendingCount,
    approved: approvedCount,
    hidden: hiddenCount,
  };

  return (
    <>
      <PageHeader
        eyebrow="CRM · Guest voice"
        title="Feedback"
        description="New reviews land here first. Approve one to publish it on the website; hide it to keep it private. Every submission stays in the CRM."
      />

      <div className="mt-6 flex flex-wrap gap-2">
        {filters.map((filter) => (
          <Link
            key={filter.value}
            href={filter.value === "all" ? "/admin/feedback" : `/admin/feedback?status=${filter.value}`}
            className={`rounded-full px-4 py-2 text-[11px] font-semibold transition ${
              active === filter.value
                ? "bg-forest text-cream"
                : "bg-white/70 text-moss ring-1 ring-forest/10 hover:text-forest"
            }`}
          >
            {filter.label} ({counts[filter.value]})
          </Link>
        ))}
      </div>

      <div className="mt-6 space-y-3">
        {items.length === 0 ? (
          <EmptyState
            icon={Star}
            title="Nothing here yet"
            body="Guest reviews submitted through the website will appear here for approval."
          />
        ) : (
          items.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-forest/10 bg-[#fffdf8]/80 p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-forest">{item.name}</p>
                    <StatusPill value={item.status} kind="plain" />
                    <span className="flex items-center gap-0.5 text-[11px] font-semibold text-gold">
                      <Star className="h-3 w-3 fill-current" /> {item.rating}/5
                    </span>
                  </div>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-moss">
                    {item.location || "Guest"}
                    {item.package ? ` · ${item.package.title}` : " · General trip"}
                    {` · ${formatDateTime(item.createdAt)}`}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {item.status !== "approved" && (
                    <form action={setFeedbackStatus.bind(null, item.id, "approved")}>
                      <button type="submit" className="btn btn-primary px-3 py-2 text-[11px]">
                        Approve &amp; publish
                      </button>
                    </form>
                  )}
                  {item.status !== "hidden" && (
                    <form action={setFeedbackStatus.bind(null, item.id, "hidden")}>
                      <button type="submit" className="btn btn-outline px-3 py-2 text-[11px]">
                        Hide
                      </button>
                    </form>
                  )}
                  {item.status !== "pending" && (
                    <form action={setFeedbackStatus.bind(null, item.id, "pending")}>
                      <button type="submit" className="btn btn-outline px-3 py-2 text-[11px]">
                        Unpublish
                      </button>
                    </form>
                  )}
                  <form action={deleteFeedback.bind(null, item.id)}>
                    <button
                      type="submit"
                      className="btn btn-outline px-3 py-2 text-[11px] text-clay"
                      aria-label="Delete feedback"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </form>
                </div>
              </div>
              <p className="mt-4 whitespace-pre-wrap text-[0.82rem] leading-6 text-forest/80">
                {item.message}
              </p>
              <p className="mt-3 text-[10px] text-moss">Source: {item.source}</p>
            </article>
          ))
        )}
      </div>
    </>
  );
}
