// RESCUE WORKSPACE 1122 — route protection.
//
// Pages: unauthenticated visits redirect to /login.
// API routes: unauthenticated calls get a 401 JSON response.
// Public: /, /login, /portfolio, /media-gallery, /training-history, /demo,
// /api/auth/login, /api/auth/logout,
// /api/drive/callback
// and public assets (/_next/*, /favicon.ico, /icons/*, image/font files).
//
// This middleware only checks that a session cookie is PRESENT and well
// formed ("token.signature"). Full validation (HMAC + sessions-table lookup
// + expiry) happens server-side in every API route via requireAuth() in
// src/lib/auth.ts — middleware cannot reach D1. A forged cookie therefore
// passes this gate but fails at the first real API call.

import { NextRequest, NextResponse } from "next/server";
// NOTE: middleware must NOT import ./lib/auth — that module pulls in
// ./lib/db, which imports @cloudflare/next-on-pages (a Node API) and is
// not safe to bundle into the Edge Runtime middleware. The cookie name
// lives in ./lib/constants (pure constants, no imports) instead.
import { SESSION_COOKIE } from "./lib/constants";

const PUBLIC_PATHS = new Set([
  "/",
  "/login",
  "/portfolio",
  "/media-gallery",
  "/training-history",
  "/demo",
  "/certificates",
  "/api/certificates/search",
  "/api/certificates/download",
  "/api/auth/login",
  "/api/auth/logout",
  "/api/drive/callback",
]);

function isPublicPath(pathname: string): boolean {
  if (PUBLIC_PATHS.has(pathname)) return true;
  if (pathname.startsWith("/_next/")) return true;
  if (
    pathname === "/favicon.ico" ||
    pathname.startsWith("/icons/") ||
    pathname.startsWith("/public/")
  ) {
    return true;
  }
  // Static asset files (images, fonts, etc.) are public.
  if (/\.(png|jpe?g|svg|webp|ico|gif|css|js|map|woff2?|ttf|eot)$/i.test(pathname)) {
    return true;
  }
  return false;
}

function hasSessionCookie(req: NextRequest): boolean {
  const value = req.cookies.get(SESSION_COOKIE)?.value;
  if (!value) return false;
  // Well-formed signed cookie: "token.signature", both non-empty.
  const dot = value.lastIndexOf(".");
  return dot > 0 && dot < value.length - 1;
}

export function middleware(req: NextRequest): NextResponse {
  const { pathname } = req.nextUrl;
  if (isPublicPath(pathname)) return NextResponse.next();

  if (hasSessionCookie(req)) return NextResponse.next();
  // One-time certificate import token: route verifies its hash.
  if (pathname === "/api/certificates/import" && req.headers.get("x-import-token")) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Not signed in. Please log in." }, { status: 401 });
  }

  const loginUrl = req.nextUrl.clone();
  loginUrl.pathname = "/login";
  loginUrl.searchParams.set("next", pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: [
    // Everything except Next internals; public paths are filtered in code.
    "/((?!_next/static|_next/image).*)",
  ],
};
