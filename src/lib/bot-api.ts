/** Shared auth for the WhatsApp Web service that lives outside Cloudflare. */
export function authorizeBot(req: Request): boolean {
  const key = process.env.BOT_API_KEY;
  if (!key) return false;
  const header = req.headers.get("authorization") || "";
  return header === `Bearer ${key}`;
}
