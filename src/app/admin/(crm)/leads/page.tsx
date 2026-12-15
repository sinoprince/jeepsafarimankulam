import type { Metadata } from "next";
import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { ArrowRight, Plus, Search, SlidersHorizontal, Users } from "lucide-react";
import { prisma } from "@/lib/db";
import { formatDateLong, timeAgo } from "@/lib/dates";
import { formatINR } from "@/lib/money";
import { EmptyState, PageHeader, Pager, StatusPill } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Leads" };
export const dynamic = "force-dynamic";

const PAGE_SIZE = 25;
const STAGES = ["new", "contacted", "quoted", "won", "lost"];
const CHANNELS = ["website", "whatsapp", "instagram", "phone", "walkin"];

export default async function AdminLeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; stage?: string; channel?: string; page?: string }>;
}) {
  const params = await searchParams;
  const q = (params.q || "").trim();
  const stage = STAGES.includes(params.stage || "") ? params.stage! : "";
  const channel = CHANNELS.includes(params.channel || "") ? params.channel! : "";
  const page = Math.max(1, Number(params.page) || 1);

  const where: Prisma.LeadWhereInput = {
    ...(stage ? { stage } : {}),
    ...(channel ? { channel } : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q } },
            { phone: { contains: q } },
            { email: { contains: q } },
            { interest: { contains: q } },
            { notes: { contains: q } },
          ],
        }
      : {}),
  };

  const [total, leads] = await Promise.all([
    prisma.lead.count({ where }),
    prisma.lead.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const hasFilters = Boolean(q || stage || channel);

  return (
    <>
      <PageHeader
        eyebrow="Leads"
        title="Every enquiry, remembered."
        description="Website forms, WhatsApp, Instagram and phone enquiries in one pipeline. Update a stage as soon as you've replied."
        actions={
          <Link href="/admin/leads/new" className="btn btn-primary px-4 py-2.5 text-xs">
            <Plus className="h-3.5 w-3.5" /> Add lead
          </Link>
        }
      />

      <form
        action="/admin/leads"
        className="mt-5 flex flex-col gap-2 rounded-2xl border border-forest/10 bg-[#fffdf8]/80 p-3 sm:flex-row sm:items-center"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-moss" />
          <input
            name="q"
            defaultValue={q}
            placeholder="Search name, phone, interest or notes"
            className="field pl-9 text-xs"
          />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex">
          <select name="stage" defaultValue={stage} className="field text-xs sm:w-32">
            <option value="">All stages</option>
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="quoted">Quoted</option>
            <option value="won">Won</option>
            <option value="lost">Lost</option>
          </select>
          <select name="channel" defaultValue={channel} className="field text-xs sm:w-32">
            <option value="">All channels</option>
            <option value="website">Website</option>
            <option value="whatsapp">WhatsApp</option>
            <option value="instagram">Instagram</option>
            <option value="phone">Phone</option>
            <option value="walkin">Walk-in</option>
          </select>
          <button type="submit" className="btn btn-primary px-4 py-2.5 text-xs">
            <SlidersHorizontal className="h-3.5 w-3.5" /> Filter
          </button>
          {hasFilters && (
            <Link href="/admin/leads" className="btn btn-outline px-4 py-2.5 text-xs">
              Clear
            </Link>
          )}
        </div>
      </form>

      <p className="mt-4 text-[11px] text-moss">
        {total} {total === 1 ? "lead" : "leads"}
        {hasFilters ? " matching your filters" : ""}
      </p>

      {leads.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            icon={Users}
            title={hasFilters ? "No leads match" : "No enquiries yet"}
            body={
              hasFilters
                ? "Try a different search or clear the filters."
                : "Website forms, bot conversations and manual entries all appear here."
            }
            action={
              hasFilters ? (
                <Link href="/admin/leads" className="btn btn-outline px-4 py-2 text-xs">
                  Clear filters
                </Link>
              ) : (
                <Link href="/admin/leads/new" className="btn btn-primary px-4 py-2 text-xs">
                  Add the first lead
                </Link>
              )
            }
          />
        </div>
      ) : (
        <>
          <div className="mt-4 hidden overflow-hidden rounded-2xl border border-forest/10 bg-[#fffdf8]/80 md:block">
            <table className="w-full text-left text-[0.78rem]">
              <thead className="border-b border-forest/10 bg-cream-deep/40 text-[9px] uppercase tracking-[0.12em] text-moss">
                <tr>
                  <th className="px-4 py-3 font-bold">Guest</th>
                  <th className="px-4 py-3 font-bold">Interest</th>
                  <th className="px-4 py-3 font-bold">Travel</th>
                  <th className="px-4 py-3 font-bold">Channel</th>
                  <th className="px-4 py-3 font-bold">Value</th>
                  <th className="px-4 py-3 font-bold">Stage</th>
                  <th className="px-4 py-3 font-bold">Added</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-forest/10">
                {leads.map((lead) => (
                  <tr key={lead.id} className="transition hover:bg-cream/50">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-forest">{lead.name || "Unknown guest"}</p>
                      <p className="text-[10px] text-moss">
                        {lead.phone || lead.email || "No contact details"}
                      </p>
                    </td>
                    <td className="max-w-[13rem] px-4 py-3.5">
                      <p className="truncate text-forest">{lead.interest || "Custom trip"}</p>
                      {lead.pax ? (
                        <p className="text-[10px] text-moss">{lead.pax} guests</p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3.5 text-moss">
                      {lead.travelDate ? formatDateLong(lead.travelDate) : "Flexible"}
                    </td>
                    <td className="px-4 py-3.5 capitalize text-moss">{lead.channel}</td>
                    <td className="px-4 py-3.5 font-semibold text-forest">
                      {lead.value ? formatINR(lead.value) : "—"}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusPill value={lead.stage} kind="lead" />
                    </td>
                    <td className="px-4 py-3.5 text-[10px] text-moss">{timeAgo(lead.createdAt)}</td>
                    <td className="px-4 py-3.5 text-right">
                      <Link
                        href={`/admin/leads/${lead.id}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-forest/15 text-forest transition hover:bg-forest hover:text-cream"
                        aria-label={`Open lead ${lead.name || ""}`}
                      >
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 grid gap-3 md:hidden">
            {leads.map((lead) => (
              <Link
                key={lead.id}
                href={`/admin/leads/${lead.id}`}
                className="rounded-2xl border border-forest/10 bg-[#fffdf8]/80 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[0.85rem] font-semibold text-forest">
                      {lead.name || "Unknown guest"}
                    </p>
                    <p className="text-[10px] text-moss">{lead.phone || lead.email || "No contact"}</p>
                  </div>
                  <StatusPill value={lead.stage} kind="lead" />
                </div>
                <p className="mt-3 truncate text-[0.78rem] text-forest">
                  {lead.interest || "Custom trip"}
                </p>
                <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-[10px] text-moss">
                  <span>
                    {lead.travelDate ? formatDateLong(lead.travelDate) : "Flexible"}
                    {" · "}
                    {lead.channel}
                  </span>
                  <span className="font-semibold text-forest">
                    {lead.value ? formatINR(lead.value) : timeAgo(lead.createdAt)}
                  </span>
                </div>
              </Link>
            ))}
          </div>

          <Pager
            page={page}
            totalPages={totalPages}
            basePath="/admin/leads"
            searchParams={{ q, stage, channel }}
          />
        </>
      )}
    </>
  );
}
