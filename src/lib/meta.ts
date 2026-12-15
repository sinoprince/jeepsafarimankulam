import crypto from "crypto";

const GRAPH = "https://graph.facebook.com";

function graphVersion(): string {
  return process.env.META_GRAPH_VERSION || "v23.0";
}

export const whatsappConfigured = Boolean(
  process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID
);

export const instagramConfigured = Boolean(
  process.env.IG_ACCESS_TOKEN && process.env.IG_USER_ID
);

async function postJson(
  url: string,
  body: unknown
): Promise<{ ok: boolean; status: number; data: unknown }> {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      console.error("[meta] API error", res.status, JSON.stringify(data).slice(0, 500));
    }
    return { ok: res.ok, status: res.status, data };
  } catch (error) {
    console.error("[meta] request failed", error);
    return { ok: false, status: 0, data: null };
  }
}

/** Split long text at line boundaries so WhatsApp (4096 char limit) doesn't truncate. */
export function chunkText(text: string, max = 3500): string[] {
  if (text.length <= max) return [text];
  const chunks: string[] = [];
  let current = "";
  for (const line of text.split("\n")) {
    if ((current + "\n" + line).length > max && current) {
      chunks.push(current);
      current = line;
    } else {
      current = current ? `${current}\n${line}` : line;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

export async function sendWhatsApp(to: string, body: string): Promise<{ ok: boolean; dev?: boolean }> {
  const number = to.replace(/\D/g, "");
  if (!whatsappConfigured) {
    console.info(`[whatsapp:dev] to ${number}: ${body.slice(0, 180)}`);
    return { ok: true, dev: true };
  }
  for (const part of chunkText(body)) {
    const result = await postJson(
      `${GRAPH}/${graphVersion()}/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
      {
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: number,
        type: "text",
        text: { preview_url: true, body: part },
      }
    );
    if (!result.ok) return { ok: false };
  }
  return { ok: true };
}

export async function sendInstagramText(
  recipientId: string,
  body: string
): Promise<{ ok: boolean; dev?: boolean }> {
  if (!instagramConfigured) {
    console.info(`[instagram:dev] to ${recipientId}: ${body.slice(0, 180)}`);
    return { ok: true, dev: true };
  }
  for (const part of chunkText(body)) {
    const result = await postJson(
      `${GRAPH}/${graphVersion()}/${process.env.IG_USER_ID}/messages?access_token=${process.env.IG_ACCESS_TOKEN}`,
      {
        recipient: { id: recipientId },
        message: { text: part },
      }
    );
    if (!result.ok) return { ok: false };
  }
  return { ok: true };
}

/** Public reply under a comment on our Instagram post. */
export async function replyToInstagramComment(
  commentId: string,
  message: string
): Promise<boolean> {
  if (!instagramConfigured) return true;
  const result = await postJson(
    `${GRAPH}/${graphVersion()}/${commentId}/replies?access_token=${process.env.IG_ACCESS_TOKEN}`,
    { message }
  );
  return result.ok;
}

/** Private DM triggered from a comment (Instagram private replies). */
export async function sendInstagramPrivateReply(
  commentId: string,
  message: string
): Promise<boolean> {
  if (!instagramConfigured) return true;
  const result = await postJson(
    `${GRAPH}/${graphVersion()}/${process.env.IG_USER_ID}/messages?access_token=${process.env.IG_ACCESS_TOKEN}`,
    { recipient: { comment_id: commentId }, message: { text: message } }
  );
  return result.ok;
}

export async function sendChannelMessage(
  channel: string,
  externalId: string,
  body: string
): Promise<{ ok: boolean; dev?: boolean }> {
  if (channel === "whatsapp") return sendWhatsApp(externalId, body);
  if (channel === "instagram") return sendInstagramText(externalId, body);
  // The website widget reads replies from the shared inbox; there is no
  // external provider to call.
  if (channel === "website") return { ok: true };
  return { ok: false };
}

/** Alert the business owner on WhatsApp. Silently no-ops when WhatsApp isn't set up. */
export async function notifyOwner(text: string): Promise<void> {
  const owner = (process.env.OWNER_WHATSAPP || "").replace(/\D/g, "");
  if (!owner) return;
  try {
    await sendWhatsApp(owner, text);
  } catch (error) {
    console.error("[notifyOwner] failed", error);
  }
}

/**
 * Verify Meta's X-Hub-Signature-256 header.
 * Requests are allowed without a secret only during local development. In
 * production an unsigned webhook is rejected so nobody can forge guest
 * messages, bookings or owner alerts.
 */
export function verifyMetaSignature(rawBody: string, header: string | null): boolean {
  const appSecret = process.env.META_APP_SECRET;
  if (!appSecret) {
    if (process.env.NODE_ENV === "production") {
      console.error("[meta] META_APP_SECRET is not set — rejecting webhook in production.");
      return false;
    }
    console.warn("[meta] META_APP_SECRET is not set — allowing unsigned webhook in development only.");
    return true;
  }
  if (!header || !header.startsWith("sha256=")) return false;
  const expected = crypto
    .createHmac("sha256", appSecret)
    .update(rawBody, "utf8")
    .digest("hex");
  const provided = header.slice(7);
  try {
    return crypto.timingSafeEqual(
      Buffer.from(expected, "hex"),
      Buffer.from(provided, "hex")
    );
  } catch {
    return false;
  }
}
