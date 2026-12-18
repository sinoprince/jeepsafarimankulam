import { NextResponse } from "next/server";
import { authorizeBot } from "@/lib/bot-api";
import { prisma } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Owner replies waiting for the WhatsApp Web service to deliver. */
export async function GET(req: Request) {
  if (!authorizeBot(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const rows = await prisma.message.findMany({
    where: { direction: "out", meta: { contains: '"delivery":"pending"' } },
    orderBy: { createdAt: "asc" },
    take: 20,
    include: { conversation: { select: { channel: true, externalId: true } } },
  });

  return NextResponse.json({
    ok: true,
    messages: rows
      .filter((row) =>
        ["whatsapp", "instagram"].includes(row.conversation.channel)
      )
      .map((row) => ({
        id: row.id,
        channel: row.conversation.channel,
        to: row.conversation.externalId,
        body: row.body,
      })),
  });
}

/** Mark delivered messages so they are not sent twice. */
export async function POST(req: Request) {
  if (!authorizeBot(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await req.json().catch(() => null)) as { ids?: string[] } | null;
  const ids = (body?.ids || []).slice(0, 50);
  if (!ids.length) return NextResponse.json({ ok: true });

  for (const id of ids) {
    const row = await prisma.message.findUnique({ where: { id } });
    if (!row) continue;
    let meta: Record<string, unknown> = {};
    try {
      meta = JSON.parse(row.meta || "{}");
    } catch {
      meta = {};
    }
    if (meta.delivery !== "pending") continue;
    await prisma.message.update({
      where: { id },
      data: { meta: JSON.stringify({ ...meta, delivery: "sent" }) },
    });
  }
  return NextResponse.json({ ok: true });
}
