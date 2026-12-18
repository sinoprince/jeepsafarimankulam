import { NextRequest, NextResponse } from "next/server";

/**
 * The CRM lives at /admin on the main Worker. When the same Worker is reached
 * through admin.mankulam.online, map the root (and any path) into the CRM so
 * the subdomain opens straight into the owner's desk.
 */
export function middleware(req: NextRequest) {
  const host = (req.headers.get("host") || "").toLowerCase();
  if (!host.startsWith("admin.")) return NextResponse.next();

  const url = req.nextUrl.clone();
  const path = url.pathname;

  const isAsset =
    path.startsWith("/_next/") ||
    path.startsWith("/api/") ||
    path === "/favicon.ico" ||
    path === "/icon.svg" ||
    path === "/manifest.webmanifest" ||
    path === "/robots.txt" ||
    path === "/sitemap.xml";

  if (isAsset || path.startsWith("/admin")) return NextResponse.next();

  url.pathname = path === "/" ? "/admin" : `/admin${path === "/" ? "" : path}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
