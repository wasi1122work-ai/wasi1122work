// GET /api/drive/status — DriveStatus { connected, email, quota..., rootFolderId }.

import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getDriveStatus } from "@/lib/drive";
import { jsonOk, toErrorResponse } from "@/lib/utils";


// Cloudflare Pages (via @cloudflare/next-on-pages) requires every
// non-static route to run on the Edge Runtime. Without this the adapter
// refuses to produce a Pages build.
export const runtime = "edge";

export async function GET(req: NextRequest): Promise<Response> {
  try {
    await requireAuth(req);
    return jsonOk(await getDriveStatus());
  } catch (err) {
    return toErrorResponse(err);
  }
}
