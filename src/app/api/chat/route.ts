import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { handleInbound } from "@/lib/bot";
import { prisma } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Public chat endpoint for the website concierge.
 *
 * The browser keeps a random session id in localStorage. It acts as the
 * capability for that conversation: no account, no personal data needed
 * before the guest chooses to share it while booking.
 */

const sessionIdSchema = z
  .string()
  .trim()
  .min(16)
  .max(80)
  .regex(/^[a-zA-Z0-9-]+$/, "Invalid chat session");

const postSchema = z.object({
  sessionId: sessionIdSchema,
  name: z.string().trim().max(60).optional(),
  text: z
    .string()
    .trim()
    .min(1, "Write a message first")
    .max(1000, "Please keep the message under 1,000 characters"),
});

const buckets = new Map<string, { count: number; resetAt: number }>();

function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  if (buckets.size > 5000) {
    for (const [bucketKey, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(bucketKey);
    }
  }
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= limit) return false;
  bucket.count += 1;
  return true;
}

function clientIp(req: Request): string {
  return (
    req.headers.get("cf-connecting-ip") ||
    req.headers.get("x-real-ip") ||
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "local"
  );
}

type StoredMessage = {
  id: string;
  direction: string;
  body: string;
  createdAt: Date;
};

async function latestMessages(conversationId: string): Promise<StoredMessage[]> {
  const rows = await prisma.message.findMany({
    where: { conversationId },
    orderBy: { createdAt: "desc" },
    take: 100,
    select: { id: true, direction: true, body: true, createdAt: true },
  });
  return rows.reverse();
}

function payload(messages: StoredMessage[], paused: boolean) {
  return {
    messages: messages.map((message) => ({
      id: message.id,
      direction: message.direction,
      body: message.body,
      createdAt: message.createdAt.toISOString(),
    })),
    paused,
  };
}

export async function GET(req: Request) {
  if (!rateLimit(`chat:get:${clientIp(req)}`, 90, 60_000)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const url = new URL(req.url);
  const parsed = sessionIdSchema.safeParse(url.searchParams.get("sessionId"));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid chat session" }, { status: 400 });
  }

  const conversation = await prisma.conversation.findUnique({
    where: {
      channel_externalId: { channel: "website", externalId: parsed.data },
    },
    select: { id: true, botPaused: true },
  });

  if (!conversation) {
    return NextResponse.json(
      { messages: [], paused: false },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  const messages = await latestMessages(conversation.id);
  return NextResponse.json(payload(messages, conversation.botPaused), {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(req: Request) {
  if (!rateLimit(`chat:post:${clientIp(req)}`, 25, 60_000)) {
    return NextResponse.json(
      { error: "Too many messages. Please wait a minute and try again." },
      { status: 429 }
    );
  }

  const parsed = postSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Write a message first" },
      { status: 400 }
    );
  }

  const { sessionId, name, text } = parsed.data;

  const existing = await prisma.conversation.findUnique({
    where: {
      channel_externalId: { channel: "website", externalId: sessionId },
    },
    select: { id: true },
  });

  if (existing) {
    const recent = await prisma.message.count({
      where: {
        conversationId: existing.id,
        createdAt: { gte: new Date(Date.now() - 60_000) },
      },
    });
    if (recent > 20) {
      return NextResponse.json(
        { error: "This chat is sending messages too quickly. Please wait a moment." },
        { status: 429 }
      );
    }
  }

  await handleInbound({
    channel: "website",
    senderId: sessionId,
    senderName: name?.trim() || "Website guest",
    text,
    externalId: randomUUID(),
  });

  const conversation = await prisma.conversation.findUnique({
    where: {
      channel_externalId: { channel: "website", externalId: sessionId },
    },
    select: { id: true, botPaused: true },
  });

  if (!conversation) {
    return NextResponse.json({ messages: [], paused: false });
  }

  const messages = await latestMessages(conversation.id);
  return NextResponse.json(payload(messages, conversation.botPaused), {
    headers: { "Cache-Control": "no-store" },
  });
}
