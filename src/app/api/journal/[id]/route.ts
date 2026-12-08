// /api/journal/[id] — get, update, delete one journal entry.

import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { queryAll, run } from "@/lib/db";
import { mapJournal, type JournalRow } from "@/lib/rows";
import { jsonError, jsonOk, nowIso, stringifyJson, toErrorResponse } from "@/lib/utils";
import { journalUpdateSchema } from "@/lib/validation";


// Cloudflare Pages (via @cloudflare/next-on-pages) requires every
// non-static route to run on the Edge Runtime. Without this the adapter
// refuses to produce a Pages build.
export const runtime = "edge";

type Ctx = { params: Promise<{ id: string }> };

async function findOwned(userId: number, id: number): Promise<JournalRow | null> {
  const rows = await queryAll<JournalRow>(
    "SELECT * FROM journal_entries WHERE id = ? AND user_id = ?",
    [id, userId],
  );
  return rows[0] ?? null;
}

function parseId(raw: string): number | null {
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : null;
}

export async function GET(req: NextRequest, ctx: Ctx): Promise<Response> {
  try {
    const user = await requireAuth(req);
    const id = parseId((await ctx.params).id);
    if (id === null) return jsonError(400, "Invalid journal entry id.");
    const row = await findOwned(user.id, id);
    if (!row) return jsonError(404, "Journal entry not found.");
    return jsonOk(mapJournal(row));
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function PATCH(req: NextRequest, ctx: Ctx): Promise<Response> {
  try {
    const user = await requireAuth(req);
    const id = parseId((await ctx.params).id);
    if (id === null) return jsonError(400, "Invalid journal entry id.");
    const existing = await findOwned(user.id, id);
    if (!existing) return jsonError(404, "Journal entry not found.");
    const body: unknown = await req.json().catch(() => null);
    const parsed = journalUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(400, parsed.error.issues[0]?.message ?? "Invalid journal entry.");
    }
    const d = parsed.data;
    const sets: string[] = ["updated_at = ?"];
    const params: unknown[] = [nowIso()];
    if (d.date !== undefined) { sets.push("date = ?"); params.push(d.date); }
    if (d.time !== undefined) { sets.push("time = ?"); params.push(d.time); }
    if (d.title !== undefined) { sets.push("title = ?"); params.push(d.title); }
    if (d.description !== undefined) { sets.push("description = ?"); params.push(d.description); }
    if (d.category !== undefined) { sets.push("category = ?"); params.push(d.category); }
    if (d.location !== undefined) { sets.push("location = ?"); params.push(d.location); }
    if (d.tags !== undefined) { sets.push("tags = ?"); params.push(stringifyJson(d.tags)); }
    if (d.notes !== undefined) { sets.push("notes = ?"); params.push(d.notes); }
    if (d.mediaIds !== undefined) { sets.push("media_ids = ?"); params.push(stringifyJson(d.mediaIds)); }
    await run(`UPDATE journal_entries SET ${sets.join(", ")} WHERE id = ? AND user_id = ?`, [...params, id, user.id]);
    const row = await findOwned(user.id, id);
    if (!row) return jsonError(404, "Journal entry not found.");
    return jsonOk(mapJournal(row));
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function DELETE(req: NextRequest, ctx: Ctx): Promise<Response> {
  try {
    const user = await requireAuth(req);
    const id = parseId((await ctx.params).id);
    if (id === null) return jsonError(400, "Invalid journal entry id.");
    const existing = await findOwned(user.id, id);
    if (!existing) return jsonError(404, "Journal entry not found.");
    // Media files stay untouched: deleting an entry never deletes its media.
    await run("UPDATE media_files SET journal_id = NULL WHERE journal_id = ? AND user_id = ?", [id, user.id]);
    await run("DELETE FROM journal_entries WHERE id = ? AND user_id = ?", [id, user.id]);
    return jsonOk({ ok: true });
  } catch (err) {
    return toErrorResponse(err);
  }
}
