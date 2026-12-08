// POST /api/auth/login — { username, password } -> { user } + session cookie.
// First run: if no user exists, a matching ADMIN_USERNAME/ADMIN_PASSWORD
// creates the admin account (see src/lib/auth.ts).

import { NextRequest } from "next/server";
import {
  authenticate,
  createSession,
  SESSION_MAX_AGE_SECONDS,
  sessionCookieHeader,
} from "@/lib/auth";
import { jsonError, jsonOk, toErrorResponse } from "@/lib/utils";
import { loginSchema } from "@/lib/validation";


// Cloudflare Pages (via @cloudflare/next-on-pages) requires every
// non-static route to run on the Edge Runtime. Without this the adapter
// refuses to produce a Pages build.
export const runtime = "edge";

export async function POST(req: NextRequest): Promise<Response> {
  try {
    const body: unknown = await req.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(400, parsed.error.issues[0]?.message ?? "Invalid login details.");
    }
    const user = await authenticate(parsed.data.username, parsed.data.password);
    const cookieValue = await createSession(user.id);
    const res = jsonOk({ user: { id: user.id, username: user.username, role: user.role } });
    res.headers.set(
      "Set-Cookie",
      sessionCookieHeader(cookieValue, SESSION_MAX_AGE_SECONDS),
    );
    return res;
  } catch (err) {
    if (err instanceof Error && err.message.includes("D1 is not available")) {
      return jsonError(503, err.message);
    }
    return toErrorResponse(err);
  }
}
