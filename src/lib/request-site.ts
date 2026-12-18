import { headers } from "next/headers";

/**
 * SEO metadata routes are generated at build time on Cloudflare, so they
 * cannot rely on env vars that are only present at runtime. Derive the public
 * origin from the actual request instead.
 */
export async function publicBase(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") || h.get("host");
  const proto =
    h.get("x-forwarded-proto") ||
    (host?.startsWith("localhost") || host?.startsWith("127.0.0.1") ? "http" : "https");
  return `${proto}://${host || "book.mankulam.online"}`.replace(/\/$/, "");
}
