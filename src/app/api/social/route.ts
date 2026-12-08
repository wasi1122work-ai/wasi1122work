// /api/social — list + create. Drafts only: this app NEVER auto-publishes
// to any social platform. Posting is always a manual action by Wasi.

import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { queryAll, run } from "@/lib/db";
import { mapSocial, type SocialRow } from "@/lib/rows";
import { jsonError, jsonOk, nowIso, stringifyJson, toErrorResponse } from "@/lib/utils";
import { socialCreateSchema } from "@/lib/validation";


// Cloudflare Pages (via @cloudflare/next-on-pages) requires every
// non-static route to run on the Edge Runtime. Without this the adapter
// refuses to produce a Pages build.
export const runtime = "edge";

export async function GET(req: NextRequest): Promise<Response> {
  try {
    const user = await requireAuth(req);
    const q = req.nextUrl.searchParams;
    const status = q.get("status")?.trim() ?? "";
    const platform = q.get("platform")?.trim() ?? "";
    const where: string[] = ["user_id = ?"];
    const params: unknown[] = [user.id];
    if (status) {
      where.push("status = ?");
      params.push(status);
    }
    if (platform) {
      where.push("platform = ?");
      params.push(platform);
    }
    const rows = await queryAll<SocialRow>(
      `SELECT * FROM social_posts WHERE ${where.join(" AND ")} ORDER BY created_at DESC, id DESC LIMIT 500`,
      params,
    );
    return jsonOk(rows.map(mapSocial));
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function POST(req: NextRequest): Promise<Response> {
  try {
    const user = await requireAuth(req);
    const body: unknown = await req.json().catch(() => null);
    const parsed = socialCreateSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(400, parsed.error.issues[0]?.message ?? "Invalid social post.");
    }
    const d = parsed.data;
    const now = nowIso();
    const res = await run(
      `INSERT INTO social_posts
         (user_id, platform, caption, hashtags, status, scheduled_for, media_ids, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        user.id, d.platform, d.caption, stringifyJson(d.hashtags), d.status,
        d.scheduledFor ?? null, stringifyJson(d.mediaIds), now, now,
      ],
    );
    const row = await queryAll<SocialRow>("SELECT * FROM social_posts WHERE id = ?", [res.lastRowId]);
    if (!row[0]) return jsonError(500, "Could not save the social post.");
    return jsonOk(mapSocial(row[0]), 201);
  } catch (err) {
    return toErrorResponse(err);
  }
}
