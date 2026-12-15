import { NextResponse } from "next/server";
import { handleInbound } from "@/lib/bot";
import {
  replyToInstagramComment,
  sendInstagramPrivateReply,
  verifyMetaSignature,
} from "@/lib/meta";
import { prisma } from "@/lib/db";
import { site } from "@/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge");

  if (mode === "subscribe" && token && token === process.env.IG_VERIFY_TOKEN) {
    return new Response(challenge || "", { status: 200 });
  }
  return new Response("Forbidden", { status: 403 });
}

type Attachment = {
  sender?: { id?: string; username?: string };
  sender_id?: string;
  recipient_id?: string;
  message?: { mid?: string; text?: string; is_echo?: boolean };
  timestamp?: string;
};

type CommentValue = {
  id?: string;
  comment_id?: string;
  text?: string;
  from?: { id?: string; username?: string };
  media?: { id?: string };
};

type IgWebhook = {
  object?: string;
  entry?: Array<{
    id?: string;
    messaging?: Attachment[];
    changes?: Array<{
      field?: string;
      value?: CommentValue & {
        sender_id?: string;
        recipient_id?: string;
        message?: { mid?: string; text?: string; is_echo?: boolean };
      };
    }>;
  }>;
};

async function handleDm(event: Attachment) {
  const senderId = event.sender?.id || event.sender_id;
  const message = event.message;
  if (!senderId || !message || message.is_echo) return;
  if (process.env.IG_USER_ID && senderId === process.env.IG_USER_ID) return;
  if (!message.text) return;

  await handleInbound({
    channel: "instagram",
    senderId,
    senderName: event.sender?.username || null,
    text: message.text,
    externalId: message.mid,
  });
}

async function handleComment(value: CommentValue | undefined) {
  if (!value) return;
  const commentId = value.id || value.comment_id;
  const fromId = value.from?.id;
  if (!commentId || !fromId) return;
  if (process.env.IG_USER_ID && fromId === process.env.IG_USER_ID) return;
  if (process.env.IG_COMMENT_AUTOREPLY === "false") return;

  try {
    await prisma.setting.create({
      data: { key: `ig-comment:${commentId}`, value: new Date().toISOString() },
    });
  } catch {
    return; // already answered (provider retry)
  }

  const username = value.from?.username;
  const dmOk = await sendInstagramPrivateReply(
    commentId,
    [
      `Hi${username ? ` @${username}` : ""}! Thank you for your comment. 🌿`,
      "",
      "We run private jeep safaris, tea-country tours and guided treks in Munnar and Mankulam.",
      `Take a look: ${site.url}/experiences`,
      "",
      "Tell us your travel dates and we'll suggest the perfect route.",
    ].join("\n")
  );

  await replyToInstagramComment(
    commentId,
    dmOk
      ? `Thanks${username ? ` @${username}` : ""}! We've sent you a DM with details. 🌿`
      : `Thanks${username ? ` @${username}` : ""}! Send us a DM and we'll help plan your Munnar trip. 🌿`
  );
}

export async function POST(req: Request) {
  const raw = await req.text();
  if (!verifyMetaSignature(raw, req.headers.get("x-hub-signature-256"))) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  let body: IgWebhook;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ received: true });
  }

  if (body.object !== "instagram") {
    return NextResponse.json({ received: true });
  }

  for (const entry of body.entry || []) {
    for (const event of entry.messaging || []) {
      try {
        await handleDm(event);
      } catch (error) {
        console.error("[instagram] DM handler failed", error);
      }
    }

    for (const change of entry.changes || []) {
      try {
        if (change.field === "comments") {
          await handleComment(change.value);
        } else if (change.field === "messages" && change.value) {
          await handleDm({
            sender_id: change.value.sender_id,
            recipient_id: change.value.recipient_id,
            message: change.value.message,
          });
        }
      } catch (error) {
        console.error("[instagram] change handler failed", error);
      }
    }
  }

  return NextResponse.json({ received: true });
}
