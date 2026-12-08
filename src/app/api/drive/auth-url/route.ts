// GET /api/drive/auth-url — { url } Google OAuth consent URL.
// Scope: drive.file + userinfo.email, access_type=offline, prompt=consent.
// No secrets are returned — only the public client id inside the URL.

import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { buildAuthUrl } from "@/lib/drive";
import { jsonOk, toErrorResponse } from "@/lib/utils";


// Cloudflare Pages (via @cloudflare/next-on-pages) requires every
// non-static route to run on the Edge Runtime. Without this the adapter
// refuses to produce a Pages build.
export const runtime = "edge";

export async function GET(req: NextRequest): Promise<Response> {
  try {
    await requireAuth(req);
    return jsonOk({ url: buildAuthUrl() });
  } catch (err) {
    return toErrorResponse(err);
  }
}
