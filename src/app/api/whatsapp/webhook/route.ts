import { NextResponse } from "next/server";
import { handleInbound } from "@/lib/bot";
import { verifyMetaSignature } from "@/lib/meta";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge");

  if (mode === "subscribe" && token && token === process.env.WHATSAPP_VERIFY_TOKEN) {
    return new Response(challenge || "", { status: 200 });
  }
  return new Response("Forbidden", { status: 403 });
}

type WhatsAppWebhook = {
  object?: string;
  entry?: Array<{
    id?: string;
    changes?: Array<{
      field?: string;
      value?: {
        messaging_product?: string;
        contacts?: Array<{ profile?: { name?: string }; wa_id?: string }>;
        messages?: Array<{
          id?: string;
          from?: string;
          type?: string;
          text?: { body?: string };
          button?: { text?: string };
          interactive?: {
            button_reply?: { title?: string };
            list_reply?: { title?: string };
          };
        }>;
      };
    }>;
  }>;
};

export async function POST(req: Request) {
  const raw = await req.text();
  if (!verifyMetaSignature(raw, req.headers.get("x-hub-signature-256"))) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  let body: WhatsAppWebhook;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ received: true });
  }

  if (body.object !== "whatsapp_business_account") {
    return NextResponse.json({ received: true });
  }

  for (const entry of body.entry || []) {
    for (const change of entry.changes || []) {
      const value = change.value;
      if (!value?.messages?.length) continue;
      const senderName = value.contacts?.[0]?.profile?.name;

      for (const message of value.messages) {
        if (!message.from) continue;
        let text = "";
        if (message.type === "text") text = message.text?.body || "";
        else if (message.type === "button") text = message.button?.text || "";
        else if (message.type === "interactive")
          text =
            message.interactive?.button_reply?.title ||
            message.interactive?.list_reply?.title ||
            "";
        if (!text) continue;

        try {
          await handleInbound({
            channel: "whatsapp",
            senderId: message.from,
            senderName,
            text,
            externalId: message.id,
          });
        } catch (error) {
          console.error("[whatsapp] handler failed", error);
        }
      }
    }
  }

  return NextResponse.json({ received: true });
}
