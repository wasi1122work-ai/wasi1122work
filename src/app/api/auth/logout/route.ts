// POST /api/auth/logout — deletes the session row and clears the cookie.

import { NextRequest } from "next/server";
import { clearSessionCookieHeader, deleteSession } from "@/lib/auth";
import { jsonOk, toErrorResponse } from "@/lib/utils";


// Cloudflare Pages (via @cloudflare/next-on-pages) requires every
// non-static route to run on the Edge Runtime. Without this the adapter
// refuses to produce a Pages build.
export const runtime = "edge";

export async function POST(req: NextRequest): Promise<Response> {
  try {
    const cookie = req.headers.get("cookie") ?? "";
    const match = /(?:^|;\s*)rw1122_session=([^;]*)/.exec(cookie);
    await deleteSession(match ? decodeURIComponent(match[1]) : null).catch(() => undefined);
    const res = jsonOk({ ok: true });
    res.headers.set("Set-Cookie", clearSessionCookieHeader());
    return res;
  } catch (err) {
    return toErrorResponse(err);
  }
}
