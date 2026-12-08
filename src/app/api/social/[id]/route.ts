// /api/social/[id] — update (PATCH) / delete (DELETE) a social post.
// There is no publish endpoint: nothing here posts to social media.

import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { queryAll, run } from "@/lib/db";
import { mapSocial, type SocialRow } from "@/lib/rows";
import { jsonError, jsonOk, nowIso, stringifyJson, toErrorResponse } from "@/lib/utils";
import { socialUpdateSchema } from "@/lib/validation";


// Cloudflare Pages (via @cloudflare/next-on-pages) requires every
// non-static route to run on the Edge Runtime. Without this the adapter
// refuses to produce a Pages build.
export const runtime = "edge";

type Ctx = { params: Promise<{ id: string }> };

function parseId(raw: string): number | null {
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : null;
}

async function findOwned(userId: number, id: number): Promise<SocialRow | null> {
  const rows = await queryAll<SocialRow>(
    "SELECT * FROM social_posts WHERE id = ? AND user_id = ?",
    [id, userId],
  );
  return rows[0] ?? null;
}

export async function PATCH(req: NextRequest, ctx: Ctx): Promise<Response> {
  try {
    const user = await requireAuth(req);
    const id = parseId((await ctx.params).id);
    if (id === null) return jsonError(400, "Invalid social post id.");
    const existing = await findOwned(user.id, id);
    if (!existing) return jsonError(404, "Social post not found.");
    const body: unknown = await req.json().catch(() => null);
    const parsed = socialUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(400, parsed.error.issues[0]?.message ?? "Invalid social post.");
    }
    const d = parsed.data;
    const sets: string[] = ["updated_at = ?"];
    const params: unknown[] = [nowIso()];
    const set = (col: string, value: unknown) => {
      sets.push(`${col} = ?`);
      params.push(value);
    };
    if (d.platform !== undefined) set("platform", d.platform);
    if (d.caption !== undefined) set("caption", d.caption);
    if (d.hashtags !== undefined) set("hashtags", stringifyJson(d.hashtags));
    if (d.status !== undefined) set("status", d.status);
    if (d.scheduledFor !== undefined) set("scheduled_for", d.scheduledFor);
    if (d.mediaIds !== undefined) set("media_ids", stringifyJson(d.mediaIds));
    await run(`UPDATE social_posts SET ${sets.join(", ")} WHERE id = ? AND user_id = ?`, [...params, id, user.id]);
    const row = await findOwned(user.id, id);
    if (!row) return jsonError(404, "Social post not found.");
    return jsonOk(mapSocial(row));
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function DELETE(req: NextRequest, ctx: Ctx): Promise<Response> {
  try {
    const user = await requireAuth(req);
    const id = parseId((await ctx.params).id);
    if (id === null) return jsonError(400, "Invalid social post id.");
    const existing = await findOwned(user.id, id);
    if (!existing) return jsonError(404, "Social post not found.");
    await run("DELETE FROM social_posts WHERE id = ? AND user_id = ?", [id, user.id]);
    return jsonOk({ ok: true });
  } catch (err) {
    return toErrorResponse(err);
  }
}
