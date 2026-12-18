import { NextResponse } from "next/server";
import { authorizeBot } from "@/lib/bot-api";
import { handleInbound } from "@/lib/bot";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!authorizeBot(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const limited = rateLimit(`bot-inbound:${clientIp(req)}`, 120, 60 * 1000);
  if (!limited.ok) {
    return NextResponse.json({ error: "Rate limited" }, { status: 429 });
  }

  const body = (await req.json().catch(() => null)) as {
    channel?: "whatsapp" | "instagram";
    senderId?: string;
    senderName?: string;
    text?: string;
    externalId?: string;
  } | null;

  if (!body?.senderId || !body.text) {
    return NextResponse.json({ error: "senderId and text are required" }, { status: 400 });
  }

  // The external service delivers the replies itself.
  const messages = await handleInbound(
    {
      channel: body.channel === "instagram" ? "instagram" : "whatsapp",
      senderId: body.senderId.slice(0, 100),
      senderName: body.senderName?.slice(0, 100),
      text: body.text,
      externalId: body.externalId?.slice(0, 120),
    },
    async () => ({ ok: true })
  );

  return NextResponse.json({ ok: true, messages });
}
