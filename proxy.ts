import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Next.js 16: the middleware convention is renamed to "proxy".
// This file does the edge-level work: bot blocking and in-memory rate limits
// on API routes, and a first gate (session-cookie presence) on protected
// pages. Full session + role checks happen server-side in the pages and API
// routes themselves, where the database is available.

const SESSION_COOKIE = "sanlimit_session";

const BOT_MARKERS = [
  "scrapy",
  "curl",
  "wget",
  "python-requests",
  "python-urllib",
  "headlesschrome",
  "ahrefsbot",
  "semrushbot",
  "mj12bot",
  "dotbot",
  "crawler",
  "spider",
];

type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

function rateLimited(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }
  bucket.count += 1;
  return bucket.count > limit;
}

function clientIp(request: NextRequest): string {
  const fwd = request.headers.get("x-forwarded-for");
  return fwd ? fwd.split(",")[0].trim() : "unknown";
}

const PROTECTED_PAGES = ["/dashboard", "/lessons", "/admin"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const ip = clientIp(request);
  const isApi = pathname.startsWith("/api/");

  if (isApi) {
    const ua = (request.headers.get("user-agent") ?? "").toLowerCase();
    if (BOT_MARKERS.some((marker) => ua.includes(marker))) {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }
    // The one-time owner setup route shares the strict auth bucket: it is a
    // credential-creating endpoint and must not be brute-forced either.
    const isAuth =
      pathname.startsWith("/api/auth/") || pathname === "/api/setup";
    const limit = isAuth ? 5 : 100;
    if (rateLimited(`${isAuth ? "auth" : "api"}:${ip}`, limit, 60_000)) {
      return NextResponse.json(
        { error: "too_many_requests" },
        { status: 429 },
      );
    }
  }

  const hasSession = Boolean(request.cookies.get(SESSION_COOKIE)?.value);

  if (PROTECTED_PAGES.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    if (!hasSession) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      return NextResponse.redirect(url);
    }
  }

  if (pathname === "/api/progress" && !hasSession) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/lessons/:path*",
    "/admin/:path*",
    "/api/:path*",
  ],
};
