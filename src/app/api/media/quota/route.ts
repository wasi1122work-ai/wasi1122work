// GET /api/media/quota — { usedBytes, quotaBytes, driveConnected }.

import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getStorageProvider, isDriveConnected } from "@/lib/storage/index";
import { jsonOk, toErrorResponse } from "@/lib/utils";


// Cloudflare Pages (via @cloudflare/next-on-pages) requires every
// non-static route to run on the Edge Runtime. Without this the adapter
// refuses to produce a Pages build.
export const runtime = "edge";

export async function GET(req: NextRequest): Promise<Response> {
  try {
    await requireAuth(req);
    const provider = await getStorageProvider();
    const quota = await provider.getQuota();
    const driveConnected = await isDriveConnected();
    return jsonOk({
      usedBytes: quota.usedBytes,
      quotaBytes: quota.quotaBytes,
      driveConnected,
    });
  } catch (err) {
    return toErrorResponse(err);
  }
}
