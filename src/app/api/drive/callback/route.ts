// GET /api/drive/callback?code=... — NO AUTH REQUIRED (Google redirects here).
// Exchanges the code for a refresh token, stores it in D1 settings, then
// redirects to /settings?drive=connected.

import { NextRequest, NextResponse } from "next/server";
import { handleDriveCallback } from "@/lib/drive";
import { getServerEnv } from "@/lib/db";


// Cloudflare Pages (via @cloudflare/next-on-pages) requires every
// non-static route to run on the Edge Runtime. Without this the adapter
// refuses to produce a Pages build.
export const runtime = "edge";

function baseUrl(req: NextRequest): string {
  const envUrl = getServerEnv("NEXT_PUBLIC_APP_URL");
  if (envUrl) return envUrl.replace(/\/$/, "");
  return req.nextUrl.origin;
}

export async function GET(req: NextRequest): Promise<Response> {
  const base = baseUrl(req);
  const errorUrl = `${base}/settings?drive=error`;
  try {
    const code = req.nextUrl.searchParams.get("code");
    const oauthError = req.nextUrl.searchParams.get("error");
    if (oauthError || !code) {
      return NextResponse.redirect(errorUrl);
    }
    await handleDriveCallback(code);
    return NextResponse.redirect(`${base}/settings?drive=connected`);
  } catch (err) {
    console.error("[drive callback]", err);
    return NextResponse.redirect(errorUrl);
  }
}
