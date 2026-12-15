import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CircleDollarSign,
  Clock,
  MessagesSquare,
  Mountain,
  Plus,
  TrendingUp,
  Users,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { formatINR } from "@/lib/money";
import { formatDateLong, formatDateShort, timeAgo, todayISO } from "@/lib/dates";
import { EmptyState, PageHeader, SectionCard, StatCard, StatusPill } from "@/components/admin/ui";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const today = todayISO();
  const sevenDaysAgo = new Date(now);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const [
    allCollected,
    monthCollected,
    pendingBookings,
    newLeads,
    pipeline,
    upcoming,
    recentBookings,
    recentLeads,
    conversations,
    paymentsByDay,
    packageCount,
  ] = await Promise.all([
    prisma.payment.aggregate({ _sum: { amount: true }, where: { status: "paid" } }),
    prisma.payment.aggregate({
      _sum: { amount: true },
      where: { status: "paid", createdAt: { gte: monthStart } },
    }),
    prisma.booking.count({ where: { status: "pending" } }),
    prisma.lead.count({ where: { stage: "new" } }),
    prisma.lead.aggregate({
      _sum: { value: true },
      where: { stage: { in: ["new", "contacted", "quoted"] } },
    }),
    prisma.booking.findMany({
      where: { status: { in: ["pending", "confirmed"] }, travelDate: { gte: today } },
      orderBy: [{ travelDate: "asc" }, { createdAt: "asc" }],
      take: 5,
      include: { package: true },
    }),
    prisma.booking.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      include: { package: true },
    }),
    prisma.lead.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.conversation.findMany({ orderBy: { lastMessageAt: "desc" }, take: 5 }),
    prisma.payment.findMany({
      where: { status: "paid", createdAt: { gte: sevenDaysAgo } },
      select: { amount: true, createdAt: true },
    }),
    prisma.package.count({ where: { active: true } }),
  ]);

  const collected = allCollected._sum.amount || 0;
  const thisMonth = monthCollected._sum.amount || 0;
  const pipelineValue = pipeline._sum.value || 0;

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(sevenDaysAgo);
    d.setDate(sevenDaysAgo.getDate() + i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate()
    ).padStart(2, "0")}`;
    const amount = paymentsByDay
      .filter((p) => {
        const local = new Date(p.createdAt);
        return (
          `${local.getFullYear()}-${String(local.getMonth() + 1).padStart(2, "0")}-${String(
            local.getDate()
          ).padStart(2, "0")}` === key
        );
      })
      .reduce((sum, p) => sum + p.amount, 0);
    return { key, label: formatDateShort(d), amount };
  });
  const maxDay = Math.max(...days.map((d) => d.amount), 1);

  return (
    <>
      <PageHeader
        eyebrow={new Intl.DateTimeFormat("en-IN", {
          weekday: "long",
          day: "numeric",
          month: "long",
        }).format(now)}
        title="The day, at a glance."
        description="A quiet view of what's coming in, what's confirmed and what needs a reply."
        actions={
          <>
            <Link href="/admin/experiences/new" className="btn btn-outline px-4 py-2.5 text-xs">
              <Plus className="h-3.5 w-3.5" /> Add experience
            </Link>
            <Link href="/admin/bookings" className="btn btn-primary px-4 py-2.5 text-xs">
              <CalendarDays className="h-3.5 w-3.5" /> Bookings
            </Link>
          </>
        }
      />

      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Collected online + manual"
          value={formatINR(collected)}
          hint="All successful payments in the ledger"
          icon={CircleDollarSign}
          tone="forest"
        />
        <StatCard
          label="This month"
          value={formatINR(thisMonth)}
          hint={monthStart.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
          icon={TrendingUp}
          tone="sage"
        />
        <StatCard
          label="Pending bookings"
          value={pendingBookings}
          hint="New requests waiting for confirmation"
          icon={CalendarDays}
          tone="gold"
        />
        <StatCard
          label="Open pipeline"
          value={formatINR(pipelineValue)}
          hint={`${newLeads} new ${newLeads === 1 ? "enquiry" : "enquiries"} to answer`}
          icon={Users}
          tone="light"
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.35fr_0.65fr]">
        <SectionCard
          title="Payments · last seven days"
          action={
            <span className="text-[10px] font-semibold text-moss">
              Total {formatINR(days.reduce((sum, d) => sum + d.amount, 0))}
            </span>
          }
        >
          <div className="p-5">
            <div className="flex h-36 items-end gap-2 sm:gap-3">
              {days.map((day) => {
                const height = Math.max(4, Math.round((day.amount / maxDay) * 100));
                return (
                  <div key={day.key} className="flex flex-1 flex-col items-center gap-2">
                    <div className="flex h-28 w-full items-end">
                      <div
                        className="group relative w-full rounded-t-md bg-forest/80 transition hover:bg-clay"
                        style={{ height: `${height}%` }}
                        title={`${day.label}: ${formatINR(day.amount)}`}
                      >
                        {day.amount > 0 && (
                          <span className="absolute -top-6 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded bg-forest px-1.5 py-0.5 text-[8px] font-semibold text-cream group-hover:block">
                            {formatINR(day.amount)}
                          </span>
                        )}
                      </div>
                    </div>
                    <span className="text-[9px] font-semibold text-moss">{day.label}</span>
                  </div>
                );
              })}
            </div>
            {days.every((d) => d.amount === 0) && (
              <p className="mt-4 text-center text-[11px] text-moss">
                No online payments in this window — new bookings will appear here.
              </p>
            )}
          </div>
        </SectionCard>

        <SectionCard
          title="Upcoming trips"
          action={
            <Link href="/admin/bookings" className="text-[10px] font-semibold text-clay hover:text-forest">
              View all
            </Link>
          }
        >
          <div className="divide-y divide-forest/10">
            {upcoming.map((booking) => (
              <Link
                key={booking.id}
                href={`/admin/bookings/${booking.id}`}
                className="flex items-center gap-3 px-5 py-3.5 transition hover:bg-cream/60"
              >
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-cream-deep text-center">
                  <span className="text-[8px] font-bold uppercase text-moss">
                    {new Date(`${booking.travelDate}T00:00:00`).toLocaleDateString("en-IN", {
                      month: "short",
                    })}
                  </span>
                  <span className="text-sm font-bold leading-none text-forest">
                    {new Date(`${booking.travelDate}T00:00:00`).getDate()}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[0.78rem] font-semibold text-forest">
                    {booking.name} · {booking.adults + booking.children} guests
                  </p>
                  <p className="truncate text-[10px] text-moss">
                    {booking.package?.title || "Custom trip"}
                  </p>
                </div>
                <StatusPill value={booking.status} />
              </Link>
            ))}
            {upcoming.length === 0 && (
              <p className="px-5 py-8 text-center text-[11px] leading-5 text-moss">
                No upcoming trips yet. Share the booking link to get the first one in.
              </p>
            )}
          </div>
        </SectionCard>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <SectionCard
          title="Latest bookings"
          action={
            <Link href="/admin/bookings" className="inline-flex items-center gap-1 text-[10px] font-semibold text-clay hover:text-forest">
              All bookings <ArrowRight className="h-3 w-3" />
            </Link>
          }
        >
          <div className="divide-y divide-forest/10">
            {recentBookings.map((booking) => (
              <Link
                key={booking.id}
                href={`/admin/bookings/${booking.id}`}
                className="flex items-center gap-3 px-5 py-3.5 transition hover:bg-cream/60"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[10px] font-semibold text-clay">
                      {booking.ref}
                    </span>
                    <span className="text-[9px] uppercase tracking-[0.1em] text-moss/60">
                      {timeAgo(booking.createdAt)}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[0.8rem] font-semibold text-forest">
                    {booking.name} · {booking.package?.title || "Custom trip"}
                  </p>
                  <p className="truncate text-[10px] text-moss">
                    {formatDateLong(booking.travelDate)} · {formatINR(booking.amount)}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  <StatusPill value={booking.status} />
                  <StatusPill value={booking.paymentStatus} kind="payment" />
                </div>
              </Link>
            ))}
            {recentBookings.length === 0 && (
              <EmptyState
                icon={CalendarDays}
                title="No bookings yet"
                body="When a guest books online or through the bot, the request lands here."
                action={
                  <Link href="/book" target="_blank" className="btn btn-outline px-4 py-2 text-xs">
                    Open booking page
                  </Link>
                }
              />
            )}
          </div>
        </SectionCard>

        <SectionCard
          title="New enquiries"
          action={
            <Link href="/admin/leads" className="inline-flex items-center gap-1 text-[10px] font-semibold text-clay hover:text-forest">
              All leads <ArrowRight className="h-3 w-3" />
            </Link>
          }
        >
          <div className="divide-y divide-forest/10">
            {recentLeads.map((lead) => (
              <Link
                key={lead.id}
                href={`/admin/leads/${lead.id}`}
                className="flex items-center gap-3 px-5 py-3.5 transition hover:bg-cream/60"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sage/25 font-display text-sm text-forest">
                  {(lead.name || "?").charAt(0)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[0.8rem] font-semibold text-forest">
                    {lead.name || "Unknown guest"}
                  </p>
                  <p className="truncate text-[10px] text-moss">
                    {lead.interest || "Custom trip"}
                    {lead.travelDate ? ` · ${formatDateLong(lead.travelDate)}` : ""}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <StatusPill value={lead.stage} kind="lead" />
                  <span className="text-[9px] uppercase tracking-[0.1em] text-moss/60">
                    {timeAgo(lead.createdAt)}
                  </span>
                </div>
              </Link>
            ))}
            {recentLeads.length === 0 && (
              <EmptyState
                icon={Users}
                title="No enquiries yet"
                body="Website enquiries and bot conversations create leads here automatically."
              />
            )}
          </div>
        </SectionCard>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_0.55fr]">
        <SectionCard
          title="Latest conversations"
          action={
            <Link href="/admin/inbox" className="inline-flex items-center gap-1 text-[10px] font-semibold text-clay hover:text-forest">
              Open inbox <ArrowRight className="h-3 w-3" />
            </Link>
          }
        >
          <div className="divide-y divide-forest/10">
            {conversations.map((conversation) => (
              <Link
                key={conversation.id}
                href={`/admin/inbox/${conversation.id}`}
                className="flex items-center gap-3 px-5 py-3.5 transition hover:bg-cream/60"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-forest text-cream">
                  <MessagesSquare className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 truncate text-[0.8rem] font-semibold text-forest">
                    {conversation.displayName || conversation.externalId}
                    <span className="text-[8px] font-bold uppercase tracking-[0.12em] text-moss/60">
                      {conversation.channel}
                    </span>
                  </p>
                  <p className="truncate text-[10px] text-moss">
                    {conversation.lastMessagePreview || "No messages yet"}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  {conversation.botPaused && (
                    <span className="rounded-full bg-gold/20 px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.1em] text-forest">
                      Needs human
                    </span>
                  )}
                  <span className="text-[9px] text-moss/60">{timeAgo(conversation.lastMessageAt)}</span>
                </div>
              </Link>
            ))}
            {conversations.length === 0 && (
              <p className="px-5 py-8 text-center text-[11px] leading-5 text-moss">
                No conversations yet. Once a guest messages on WhatsApp or Instagram, the
                thread appears here.
              </p>
            )}
          </div>
        </SectionCard>

        <SectionCard title="Quick actions">
          <div className="grid gap-2 p-4">
            {[
              {
                href: "/admin/experiences/new",
                icon: Mountain,
                label: "Add a new experience",
                note: `${packageCount} live on the site`,
              },
              {
                href: "/admin/inbox",
                icon: MessagesSquare,
                label: "Answer conversations",
                note: "WhatsApp & Instagram",
              },
              {
                href: "/admin/settings",
                icon: Clock,
                label: "Check integrations",
                note: "Payments · Meta webhooks",
              },
              {
                href: `${site.url}/pay`,
                icon: CircleDollarSign,
                label: "Customer payment page",
                note: "Share with guests",
                external: true,
              },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                target={item.external ? "_blank" : undefined}
                className="flex items-center gap-3 rounded-xl border border-forest/10 bg-white/50 px-3.5 py-3 transition hover:border-forest/25"
              >
                <item.icon className="h-4 w-4 text-clay" />
                <div className="min-w-0 flex-1">
                  <p className="text-[0.78rem] font-semibold text-forest">{item.label}</p>
                  <p className="text-[9px] text-moss">{item.note}</p>
                </div>
                <ArrowRight className="h-3.5 w-3.5 text-moss" />
              </Link>
            ))}
          </div>
        </SectionCard>
      </div>
    </>
  );
}
