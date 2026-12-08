// POST /api/drive/disconnect — clears Drive tokens from D1.
// NEVER deletes any files from Google Drive.

import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { clearDriveTokens } from "@/lib/drive";
import { jsonOk, toErrorResponse } from "@/lib/utils";


// Cloudflare Pages (via @cloudflare/next-on-pages) requires every
// non-static route to run on the Edge Runtime. Without this the adapter
// refuses to produce a Pages build.
export const runtime = "edge";

export async function POST(req: NextRequest): Promise<Response> {
  try {
    await requireAuth(req);
    await clearDriveTokens();
    return jsonOk({ ok: true, connected: false });
  } catch (err) {
    return toErrorResponse(err);
  }
}
