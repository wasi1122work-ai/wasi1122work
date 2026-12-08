// /api/events/[id] — get, update, delete one event.

import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { queryAll, run } from "@/lib/db";
import { mapEvent, type EventRow } from "@/lib/rows";
import { jsonError, jsonOk, nowIso, stringifyJson, toErrorResponse } from "@/lib/utils";
import { eventUpdateSchema } from "@/lib/validation";


// Cloudflare Pages (via @cloudflare/next-on-pages) requires every
// non-static route to run on the Edge Runtime. Without this the adapter
// refuses to produce a Pages build.
export const runtime = "edge";

type Ctx = { params: Promise<{ id: string }> };

function parseId(raw: string): number | null {
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : null;
}

async function findOwned(userId: number, id: number): Promise<EventRow | null> {
  const rows = await queryAll<EventRow>(
    "SELECT * FROM events WHERE id = ? AND user_id = ?",
    [id, userId],
  );
  return rows[0] ?? null;
}

export async function GET(req: NextRequest, ctx: Ctx): Promise<Response> {
  try {
    const user = await requireAuth(req);
    const id = parseId((await ctx.params).id);
    if (id === null) return jsonError(400, "Invalid event id.");
    const row = await findOwned(user.id, id);
    if (!row) return jsonError(404, "Event not found.");
    return jsonOk(mapEvent(row));
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function PATCH(req: NextRequest, ctx: Ctx): Promise<Response> {
  try {
    const user = await requireAuth(req);
    const id = parseId((await ctx.params).id);
    if (id === null) return jsonError(400, "Invalid event id.");
    const existing = await findOwned(user.id, id);
    if (!existing) return jsonError(404, "Event not found.");
    const body: unknown = await req.json().catch(() => null);
    const parsed = eventUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(400, parsed.error.issues[0]?.message ?? "Invalid event.");
    }
    const d = parsed.data;
    const sets: string[] = ["updated_at = ?"];
    const params: unknown[] = [nowIso()];
    const set = (col: string, value: unknown) => {
      sets.push(`${col} = ?`);
      params.push(value);
    };
    if (d.title !== undefined) set("title", d.title);
    if (d.eventDate !== undefined) set("event_date", d.eventDate);
    if (d.location !== undefined) set("location", d.location);
    if (d.description !== undefined) set("description", d.description);
    if (d.category !== undefined) set("category", d.category);
    if (d.mediaIds !== undefined) set("media_ids", stringifyJson(d.mediaIds));
    await run(`UPDATE events SET ${sets.join(", ")} WHERE id = ? AND user_id = ?`, [...params, id, user.id]);
    const row = await findOwned(user.id, id);
    if (!row) return jsonError(404, "Event not found.");
    return jsonOk(mapEvent(row));
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function DELETE(req: NextRequest, ctx: Ctx): Promise<Response> {
  try {
    const user = await requireAuth(req);
    const id = parseId((await ctx.params).id);
    if (id === null) return jsonError(400, "Invalid event id.");
    const existing = await findOwned(user.id, id);
    if (!existing) return jsonError(404, "Event not found.");
    // Media files stay untouched: deleting an event never deletes its media.
    await run("UPDATE media_files SET event_id = NULL WHERE event_id = ? AND user_id = ?", [id, user.id]);
    await run("DELETE FROM events WHERE id = ? AND user_id = ?", [id, user.id]);
    return jsonOk({ ok: true });
  } catch (err) {
    return toErrorResponse(err);
  }
}
