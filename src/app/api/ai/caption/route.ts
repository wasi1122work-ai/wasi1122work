// POST /api/ai/caption — { title, description, platform } ->
// { caption, hashtags, source }.

import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { generateCaption } from "@/lib/ai";
import { jsonError, jsonOk, toErrorResponse } from "@/lib/utils";
import { aiCaptionSchema } from "@/lib/validation";


// Cloudflare Pages (via @cloudflare/next-on-pages) requires every
// non-static route to run on the Edge Runtime. Without this the adapter
// refuses to produce a Pages build.
export const runtime = "edge";

export async function POST(req: NextRequest): Promise<Response> {
  try {
    await requireAuth(req);
    const body: unknown = await req.json().catch(() => null);
    const parsed = aiCaptionSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(400, parsed.error.issues[0]?.message ?? "Invalid caption request.");
    }
    const result = await generateCaption(parsed.data);
    return jsonOk(result);
  } catch (err) {
    return toErrorResponse(err);
  }
}
