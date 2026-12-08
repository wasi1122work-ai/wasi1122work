// POST /api/ai/ask — { question } -> { answer, source }.
// source is "ai" when an external AI key is configured, "local" otherwise.

import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { askAI } from "@/lib/ai";
import { jsonError, jsonOk, toErrorResponse } from "@/lib/utils";
import { aiAskSchema } from "@/lib/validation";


// Cloudflare Pages (via @cloudflare/next-on-pages) requires every
// non-static route to run on the Edge Runtime. Without this the adapter
// refuses to produce a Pages build.
export const runtime = "edge";

export async function POST(req: NextRequest): Promise<Response> {
  try {
    await requireAuth(req);
    const body: unknown = await req.json().catch(() => null);
    const parsed = aiAskSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(400, parsed.error.issues[0]?.message ?? "A question is required.");
    }
    const result = await askAI(parsed.data.question);
    return jsonOk(result);
  } catch (err) {
    return toErrorResponse(err);
  }
}
