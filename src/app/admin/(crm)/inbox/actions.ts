"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { sendChannelMessage } from "@/lib/meta";

const replySchema = z.object({
  id: z.string().min(1),
  body: z.string().trim().min(1, "Write a message first").max(4000),
});

export async function replyToConversation(
  _prev: { error?: string; ok?: boolean; dev?: boolean },
  formData: FormData
): Promise<{ error?: string; ok?: boolean; dev?: boolean }> {
  await requireAdmin();

  const parsed = replySchema.safeParse({
    id: formData.get("id"),
    body: formData.get("body"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Write a message first." };
  }

  const conversation = await prisma.conversation.findUnique({
    where: { id: parsed.data.id },
  });
  if (!conversation) return { error: "Conversation not found." };
  if (!["whatsapp", "instagram", "website"].includes(conversation.channel)) {
    return { error: "This channel cannot receive replies." };
  }

  const viaWebBot =
    ["whatsapp", "instagram"].includes(conversation.channel) &&
    process.env.BOT_DELIVERY === "true";

  if (viaWebBot) {
    // The WhatsApp Web service polls for these and sends them from the phone.
    await prisma.message.create({
      data: {
        conversationId: conversation.id,
        direction: "out",
        body: parsed.data.body,
        meta: JSON.stringify({
          channel: conversation.channel,
          by: "owner",
          delivery: "pending",
        }),
      },
    });
  } else {
    const sent = await sendChannelMessage(
      conversation.channel,
      conversation.externalId,
      parsed.data.body
    );

    if (!sent.ok) {
      return {
        error:
          "The message could not be delivered. Check the Meta access token and try again, or reply from the phone directly.",
      };
    }

    await prisma.message.create({
      data: {
        conversationId: conversation.id,
        direction: "out",
        body: parsed.data.body,
        meta: JSON.stringify({
          channel: conversation.channel,
          dev: sent.dev || false,
          by: "owner",
        }),
      },
    });
  }
  await prisma.conversation.update({
    where: { id: conversation.id },
    data: {
      lastMessageAt: new Date(),
      lastMessagePreview: parsed.data.body.slice(0, 160),
      botPaused: true,
    },
  });

  revalidatePath("/admin/inbox");
  revalidatePath(`/admin/inbox/${conversation.id}`);
  revalidatePath("/admin");
  return { ok: true, dev: !viaWebBot };
}

export async function setBotPaused(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get("id") || "");
  const paused = String(formData.get("paused") || "") === "true";
  if (!id) return;

  await prisma.conversation.update({
    where: { id },
    data: { botPaused: paused },
  });
  revalidatePath("/admin/inbox");
  revalidatePath(`/admin/inbox/${id}`);
  revalidatePath("/admin");
}
