// /api/emt/[id] — get, update, delete one EMT activity.

import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { queryAll, run } from "@/lib/db";
import { mapEmt, type EmtRow } from "@/lib/rows";
import { jsonError, jsonOk, nowIso, stringifyJson, toErrorResponse } from "@/lib/utils";
import { emtUpdateSchema } from "@/lib/validation";


// Cloudflare Pages (via @cloudflare/next-on-pages) requires every
// non-static route to run on the Edge Runtime. Without this the adapter
// refuses to produce a Pages build.
export const runtime = "edge";

type Ctx = { params: Promise<{ id: string }> };

function parseId(raw: string): number | null {
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : null;
}

async function findOwned(userId: number, id: number): Promise<EmtRow | null> {
  const rows = await queryAll<EmtRow>(
    "SELECT * FROM emt_activities WHERE id = ? AND user_id = ?",
    [id, userId],
  );
  return rows[0] ?? null;
}

export async function GET(req: NextRequest, ctx: Ctx): Promise<Response> {
  try {
    const user = await requireAuth(req);
    const id = parseId((await ctx.params).id);
    if (id === null) return jsonError(400, "Invalid EMT activity id.");
    const row = await findOwned(user.id, id);
    if (!row) return jsonError(404, "EMT activity not found.");
    return jsonOk(mapEmt(row));
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function PATCH(req: NextRequest, ctx: Ctx): Promise<Response> {
  try {
    const user = await requireAuth(req);
    const id = parseId((await ctx.params).id);
    if (id === null) return jsonError(400, "Invalid EMT activity id.");
    const existing = await findOwned(user.id, id);
    if (!existing) return jsonError(404, "EMT activity not found.");
    const body: unknown = await req.json().catch(() => null);
    const parsed = emtUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(400, parsed.error.issues[0]?.message ?? "Invalid EMT activity.");
    }
    const d = parsed.data;
    const sets: string[] = ["updated_at = ?"];
    const params: unknown[] = [nowIso()];
    const set = (col: string, value: unknown) => {
      sets.push(`${col} = ?`);
      params.push(value);
    };
    if (d.activityType !== undefined) set("activity_type", d.activityType);
    if (d.date !== undefined) set("date", d.date);
    if (d.title !== undefined) set("title", d.title);
    if (d.description !== undefined) set("description", d.description);
    if (d.location !== undefined) set("location", d.location);
    if (d.notes !== undefined) set("notes", d.notes);
    if (d.mediaIds !== undefined) set("media_ids", stringifyJson(d.mediaIds));
    await run(`UPDATE emt_activities SET ${sets.join(", ")} WHERE id = ? AND user_id = ?`, [...params, id, user.id]);
    const row = await findOwned(user.id, id);
    if (!row) return jsonError(404, "EMT activity not found.");
    return jsonOk(mapEmt(row));
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function DELETE(req: NextRequest, ctx: Ctx): Promise<Response> {
  try {
    const user = await requireAuth(req);
    const id = parseId((await ctx.params).id);
    if (id === null) return jsonError(400, "Invalid EMT activity id.");
    const existing = await findOwned(user.id, id);
    if (!existing) return jsonError(404, "EMT activity not found.");
    await run("DELETE FROM emt_activities WHERE id = ? AND user_id = ?", [id, user.id]);
    return jsonOk({ ok: true });
  } catch (err) {
    return toErrorResponse(err);
  }
}
