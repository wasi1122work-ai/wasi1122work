// GET /api/auth/me — { user } when signed in, otherwise 401.

import { NextRequest } from "next/server";
import { getSessionUserFromRequest } from "@/lib/auth";
import { jsonError, jsonOk, toErrorResponse } from "@/lib/utils";


// Cloudflare Pages (via @cloudflare/next-on-pages) requires every
// non-static route to run on the Edge Runtime. Without this the adapter
// refuses to produce a Pages build.
export const runtime = "edge";

export async function GET(req: NextRequest): Promise<Response> {
  try {
    const user = await getSessionUserFromRequest(req);
    if (!user) return jsonError(401, "Not signed in. Please log in.");
    return jsonOk({ user: { id: user.id, username: user.username, role: user.role } });
  } catch (err) {
    return toErrorResponse(err);
  }
}
