// POST /api/drive/disconnect — clears one account's Drive tokens from D1
// (body { accountId }); without accountId, disconnects every account.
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
    const body = (await req.json().catch(() => null)) as { accountId?: unknown } | null;
    const accountId = typeof body?.accountId === "string" ? body.accountId : null;
    await clearDriveTokens(accountId);
    return jsonOk({ ok: true });
  } catch (err) {
    return toErrorResponse(err);
  }
}
