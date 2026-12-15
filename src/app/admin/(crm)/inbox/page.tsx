import type { Metadata } from "next";
import Link from "next/link";
import type { Prisma } from "@prisma/client";
import {
  ArrowRight,
  Instagram,
  MessageCircle,
  MessagesSquare,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { timeAgo } from "@/lib/dates";
import { EmptyState, PageHeader, Pager } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Inbox" };
export const dynamic = "force-dynamic";

const PAGE_SIZE = 25;

function ChannelIcon({ channel }: { channel: string }) {
  if (channel === "instagram") return <Instagram className="h-4 w-4" />;
  if (channel === "website") return <MessagesSquare className="h-4 w-4" />;
  return <MessageCircle className="h-4 w-4" />;
}

export default async function AdminInboxPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; channel?: string; mode?: string; page?: string }>;
}) {
  const params = await searchParams;
  const q = (params.q || "").trim();
  const channel = ["whatsapp", "instagram", "website"].includes(params.channel || "")
    ? params.channel!
    : "";
  const mode = ["human", "bot"].includes(params.mode || "") ? params.mode! : "";
  const page = Math.max(1, Number(params.page) || 1);

  const where: Prisma.ConversationWhereInput = {
    ...(channel ? { channel } : {}),
    ...(mode === "human" ? { botPaused: true } : mode === "bot" ? { botPaused: false } : {}),
    ...(q
      ? {
          OR: [
            { displayName: { contains: q } },
            { externalId: { contains: q } },
            { lastMessagePreview: { contains: q } },
          ],
        }
      : {}),
  };

  const [total, conversations, humanCount] = await Promise.all([
    prisma.conversation.count({ where }),
    prisma.conversation.findMany({
      where,
      orderBy: { lastMessageAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { _count: { select: { messages: true } } },
    }),
    prisma.conversation.count({ where: { botPaused: true } }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const hasFilters = Boolean(q || channel || mode);

  return (
    <>
      <PageHeader
        eyebrow="Inbox"
        title="Conversations, with a human at the end."
        description="The automated concierge handles the first reply. When it hands over, the thread waits here for you."
        actions={
          <span className="chip bg-gold/20 text-forest">
            {humanCount} need a human
          </span>
        }
      />

      <form
        action="/admin/inbox"
        className="mt-5 flex flex-col gap-2 rounded-2xl border border-forest/10 bg-[#fffdf8]/80 p-3 sm:flex-row sm:items-center"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-moss" />
          <input
            name="q"
            defaultValue={q}
            placeholder="Search name, number or message"
            className="field pl-9 text-xs"
          />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex">
          <select name="channel" defaultValue={channel} className="field text-xs sm:w-32">
            <option value="">All channels</option>
            <option value="whatsapp">WhatsApp</option>
            <option value="instagram">Instagram</option>
            <option value="website">Website chat</option>
          </select>
          <select name="mode" defaultValue={mode} className="field text-xs sm:w-36">
            <option value="">All threads</option>
            <option value="human">Needs human</option>
            <option value="bot">Bot handling</option>
          </select>
          <button type="submit" className="btn btn-primary px-4 py-2.5 text-xs">
            <SlidersHorizontal className="h-3.5 w-3.5" /> Filter
          </button>
          {hasFilters && (
            <Link href="/admin/inbox" className="btn btn-outline px-4 py-2.5 text-xs">
              Clear
            </Link>
          )}
        </div>
      </form>

      <p className="mt-4 text-[11px] text-moss">
        {total} {total === 1 ? "conversation" : "conversations"}
        {hasFilters ? " matching your filters" : ""}
      </p>

      {conversations.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            icon={MessagesSquare}
            title={hasFilters ? "No conversations match" : "The inbox is quiet"}
            body={
              hasFilters
                ? "Try a different search or clear the filters."
                : "When a guest messages the website chat, WhatsApp or Instagram bot, the thread appears here."
            }
            action={
              hasFilters ? (
                <Link href="/admin/inbox" className="btn btn-outline px-4 py-2 text-xs">
                  Clear filters
                </Link>
              ) : (
                <Link href="/admin/settings" className="btn btn-primary px-4 py-2 text-xs">
                  Check webhook setup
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
                  <th className="px-4 py-3 font-bold">Channel</th>
                  <th className="px-4 py-3 font-bold">Last message</th>
                  <th className="px-4 py-3 font-bold">Messages</th>
                  <th className="px-4 py-3 font-bold">Handling</th>
                  <th className="px-4 py-3 font-bold">Active</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-forest/10">
                {conversations.map((conversation) => (
                  <tr key={conversation.id} className="transition hover:bg-cream/50">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-forest">
                        {conversation.displayName || conversation.externalId}
                      </p>
                      <p className="font-mono text-[9px] text-moss">{conversation.externalId}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex items-center gap-1.5 capitalize text-moss">
                        <ChannelIcon channel={conversation.channel} /> {conversation.channel}
                      </span>
                    </td>
                    <td className="max-w-[20rem] px-4 py-3.5">
                      <p className="truncate text-forest/80">
                        {conversation.lastMessagePreview || "No messages yet"}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-moss">{conversation._count.messages}</td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.1em] ${
                          conversation.botPaused
                            ? "bg-gold/20 text-forest"
                            : "bg-sage/20 text-forest"
                        }`}
                      >
                        {conversation.botPaused ? "Human" : "Bot"}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-[10px] text-moss">
                      {timeAgo(conversation.lastMessageAt)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Link
                        href={`/admin/inbox/${conversation.id}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-forest/15 text-forest transition hover:bg-forest hover:text-cream"
                        aria-label="Open conversation"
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
            {conversations.map((conversation) => (
              <Link
                key={conversation.id}
                href={`/admin/inbox/${conversation.id}`}
                className="rounded-2xl border border-forest/10 bg-[#fffdf8]/80 p-4"
              >
                <div className="flex items-start gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-forest text-cream">
                    <ChannelIcon channel={conversation.channel} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate text-[0.85rem] font-semibold text-forest">
                        {conversation.displayName || conversation.externalId}
                      </p>
                      {conversation.botPaused && (
                        <span className="shrink-0 rounded-full bg-gold/20 px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.08em] text-forest">
                          Human
                        </span>
                      )}
                    </div>
                    <p className="mt-1 truncate text-[11px] text-moss">
                      {conversation.lastMessagePreview || "No messages yet"}
                    </p>
                    <p className="mt-1.5 text-[9px] uppercase tracking-[0.08em] text-moss/60">
                      {conversation.channel} · {conversation._count.messages} messages ·{" "}
                      {timeAgo(conversation.lastMessageAt)}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <Pager
            page={page}
            totalPages={totalPages}
            basePath="/admin/inbox"
            searchParams={{ q, channel, mode }}
          />
        </>
      )}
    </>
  );
}
