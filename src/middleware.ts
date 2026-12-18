import { NextRequest, NextResponse } from "next/server";

const ADMIN_HOST = "admin.mankulam.online";

/**
 * The CRM is served only from admin.mankulam.online. Other hosts (book.*, the
 * workers.dev URL) are public site only: /admin there redirects to the CRM
 * domain. On the admin host every non-asset path is rewritten into the CRM.
 */
export function middleware(req: NextRequest) {
  const host = (req.headers.get("host") || "").toLowerCase();
  const path = req.nextUrl.pathname;

  const isAsset =
    path.startsWith("/_next/") ||
    path.startsWith("/api/") ||
    path === "/favicon.ico" ||
    path === "/icon.svg" ||
    path === "/manifest.webmanifest" ||
    path === "/robots.txt" ||
    path === "/sitemap.xml";

  if (host.startsWith("admin.")) {
    if (isAsset || path.startsWith("/admin")) return NextResponse.next();
    const url = req.nextUrl.clone();
    url.pathname = path === "/" ? "/admin" : `/admin${path}`;
    return NextResponse.rewrite(url);
  }

  if (path === "/admin" || path.startsWith("/admin/")) {
    const url = req.nextUrl.clone();
    url.protocol = "https:";
    url.host = ADMIN_HOST;
    return NextResponse.redirect(url, 307);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
