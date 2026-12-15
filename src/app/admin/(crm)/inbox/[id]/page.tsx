import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Bot,
  Clock,
  Instagram,
  MessageCircle,
  MessagesSquare,
  PauseCircle,
  PlayCircle,
  UserRound,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { formatDateTime, timeAgo } from "@/lib/dates";
import { customerWhatsApp } from "@/lib/contact";
import { PageHeader, SectionCard } from "@/components/admin/ui";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { ChatThread } from "@/components/admin/ChatThread";
import { ReplyForm } from "@/components/admin/ReplyForm";
import { setBotPaused } from "../actions";

export const metadata: Metadata = { title: "Conversation" };
export const dynamic = "force-dynamic";

export default async function ConversationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const conversation = await prisma.conversation.findUnique({
    where: { id },
    include: {
      messages: { orderBy: { createdAt: "desc" }, take: 150 },
    },
  });
  if (!conversation) notFound();

  const messages = [...conversation.messages].reverse();
  const isWhatsApp = conversation.channel === "whatsapp";
  const isWebsite = conversation.channel === "website";
  const channelLabel = isWebsite
    ? "Website chat"
    : isWhatsApp
      ? "WhatsApp"
      : "Instagram";
  const guestLabel =
    conversation.displayName || (isWebsite ? "Website guest" : "Instagram guest");
  const waLink = isWhatsApp
    ? customerWhatsApp(
        conversation.externalId,
        "Namaskaram! This is Mankulam Jeep Safari & Tours — how can we help with your trip?"
      )
    : null;

  return (
    <>
      <Link
        href="/admin/inbox"
        className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-moss transition hover:text-forest"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> All conversations
      </Link>

      <div className="mt-4">
        <PageHeader
          eyebrow={`${channelLabel} · ${conversation.externalId}`}
          title={guestLabel}
          description={`${messages.length} messages · started ${formatDateTime(
            conversation.createdAt
          )} · last active ${timeAgo(conversation.lastMessageAt)}`}
          actions={
            <>
              {waLink && (
                <a
                  href={waLink}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-outline px-4 py-2.5 text-xs"
                >
                  <MessageCircle className="h-3.5 w-3.5" /> Open in WhatsApp
                </a>
              )}
              <form action={setBotPaused}>
                <input type="hidden" name="id" value={conversation.id} />
                <input
                  type="hidden"
                  name="paused"
                  value={conversation.botPaused ? "false" : "true"}
                />
                <SubmitButton
                  className={`btn px-4 py-2.5 text-xs ${
                    conversation.botPaused ? "btn-primary" : "btn-outline"
                  }`}
                  pendingLabel="Updating…"
                >
                  {conversation.botPaused ? (
                    <>
                      <PlayCircle className="h-3.5 w-3.5" /> Resume bot
                    </>
                  ) : (
                    <>
                      <PauseCircle className="h-3.5 w-3.5" /> Pause bot
                    </>
                  )}
                </SubmitButton>
              </form>
            </>
          }
        />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          {
            icon: isWhatsApp ? MessageCircle : isWebsite ? MessagesSquare : Instagram,
            label: "Channel",
            value: channelLabel,
          },
          {
            icon: MessagesSquare,
            label: "Messages",
            value: String(messages.length),
          },
          {
            icon: Bot,
            label: "Handling",
            value: conversation.botPaused ? "A human" : "The bot",
          },
          {
            icon: Clock,
            label: "Last active",
            value: timeAgo(conversation.lastMessageAt),
          },
        ].map((item) => (
          <div key={item.label} className="rounded-2xl border border-forest/10 bg-[#fffdf8]/80 p-4">
            <item.icon className="h-4 w-4 text-clay" />
            <p className="mt-3 text-[9px] font-bold uppercase tracking-[0.14em] text-moss">
              {item.label}
            </p>
            <p className="mt-1 text-[0.82rem] font-semibold capitalize leading-5 text-forest">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.35fr_0.65fr]">
        <SectionCard>
          <div
            className={`flex items-start gap-2.5 border-b border-forest/10 px-4 py-3 text-[10px] leading-5 ${
              conversation.botPaused
                ? "bg-gold/15 text-forest"
                : "bg-sage/15 text-forest"
            }`}
          >
            {conversation.botPaused ? (
              <>
                <UserRound className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>
                  The bot is paused for this guest — you&apos;re handling the thread. Resume the
                  bot once the conversation is settled.
                </span>
              </>
            ) : (
              <>
                <Bot className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>
                  The bot is replying automatically. Send a message below to take over; it will
                  pause itself.
                </span>
              </>
            )}
          </div>
          <ChatThread
            messages={messages.map((message) => ({
              id: message.id,
              direction: message.direction,
              body: message.body,
              createdAt: message.createdAt,
            }))}
          />
          <ReplyForm conversationId={conversation.id} />
        </SectionCard>

        <aside className="space-y-4">
          <SectionCard title="Guest">
            <div className="space-y-4 p-5">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-sage/25 text-forest">
                  <UserRound className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[0.9rem] font-semibold text-forest">
                    {guestLabel}
                  </p>
                  <p className="truncate font-mono text-[9px] text-moss">
                    {conversation.externalId}
                  </p>
                </div>
              </div>
              <div className="space-y-2 border-t border-forest/10 pt-4 text-[11px] leading-5 text-moss">
                <p className="flex items-center gap-2 capitalize">
                  {isWhatsApp ? (
                    <MessageCircle className="h-3.5 w-3.5 text-clay" />
                  ) : isWebsite ? (
                    <MessagesSquare className="h-3.5 w-3.5 text-clay" />
                  ) : (
                    <Instagram className="h-3.5 w-3.5 text-clay" />
                  )}
                  {channelLabel}
                </p>
                <p className="flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5 text-clay" />
                  Started {formatDateTime(conversation.createdAt)}
                </p>
              </div>
              {waLink && (
                <a
                  href={waLink}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-outline w-full py-2.5 text-[11px]"
                >
                  <MessageCircle className="h-3.5 w-3.5" /> Continue on WhatsApp
                </a>
              )}
            </div>
          </SectionCard>

          <SectionCard title="How handoff works">
            <div className="space-y-3 p-5 text-[11px] leading-6 text-moss">
              <p>
                The assistant handles menus, package details, availability questions and
                creates booking requests. When a guest asks for a human, it pauses itself and
                alerts the owner.
              </p>
              <p>
                Any reply you send from here also pauses the bot. Use{" "}
                <span className="font-semibold text-forest">Resume bot</span> when you&apos;re
                done so future routine questions are handled automatically.
              </p>
              <p className="rounded-xl bg-cream-deep/60 p-3 text-[10px]">
                {isWebsite
                  ? "Website replies are delivered live in the guest's chat widget. If they close the tab, the thread stays here and they can return from the same browser."
                  : isWhatsApp
                    ? "WhatsApp has a 24-hour customer-service window. If a guest hasn't messaged in a day, Meta may require an approved template to start the conversation again."
                    : "Instagram replies work inside the guest's DM thread. Meta may limit how far outside the 24-hour window you can reply."}
              </p>
            </div>
          </SectionCard>

          <SectionCard title="Reply tips">
            <ul className="space-y-2 p-5 text-[11px] leading-5 text-moss">
              <li>Introduce yourself and use the guest&apos;s name.</li>
              <li>Confirm dates, group size and pickup before quoting.</li>
              <li>Share the payment page link for the specific reference.</li>
              <li>Log the outcome as a lead stage so nothing slips.</li>
            </ul>
          </SectionCard>
        </aside>
      </div>
    </>
  );
}
