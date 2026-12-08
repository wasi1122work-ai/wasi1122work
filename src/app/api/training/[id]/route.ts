// /api/training/[id] — get, update, delete one training session.

import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { queryAll, run } from "@/lib/db";
import { mapTraining, type TrainingRow } from "@/lib/rows";
import { jsonError, jsonOk, nowIso, stringifyJson, toErrorResponse } from "@/lib/utils";
import { trainingUpdateSchema } from "@/lib/validation";


// Cloudflare Pages (via @cloudflare/next-on-pages) requires every
// non-static route to run on the Edge Runtime. Without this the adapter
// refuses to produce a Pages build.
export const runtime = "edge";

type Ctx = { params: Promise<{ id: string }> };

function parseId(raw: string): number | null {
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : null;
}

async function findOwned(userId: number, id: number): Promise<TrainingRow | null> {
  const rows = await queryAll<TrainingRow>(
    "SELECT * FROM training_sessions WHERE id = ? AND user_id = ?",
    [id, userId],
  );
  return rows[0] ?? null;
}

export async function GET(req: NextRequest, ctx: Ctx): Promise<Response> {
  try {
    const user = await requireAuth(req);
    const id = parseId((await ctx.params).id);
    if (id === null) return jsonError(400, "Invalid training id.");
    const row = await findOwned(user.id, id);
    if (!row) return jsonError(404, "Training session not found.");
    return jsonOk(mapTraining(row));
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function PATCH(req: NextRequest, ctx: Ctx): Promise<Response> {
  try {
    const user = await requireAuth(req);
    const id = parseId((await ctx.params).id);
    if (id === null) return jsonError(400, "Invalid training id.");
    const existing = await findOwned(user.id, id);
    if (!existing) return jsonError(404, "Training session not found.");
    const body: unknown = await req.json().catch(() => null);
    const parsed = trainingUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(400, parsed.error.issues[0]?.message ?? "Invalid training session.");
    }
    const d = parsed.data;
    const sets: string[] = ["updated_at = ?"];
    const params: unknown[] = [nowIso()];
    const set = (col: string, value: unknown) => {
      sets.push(`${col} = ?`);
      params.push(value);
    };
    if (d.type !== undefined) set("type", d.type);
    if (d.institution !== undefined) set("institution", d.institution);
    if (d.trainingDate !== undefined) set("training_date", d.trainingDate);
    if (d.location !== undefined) set("location", d.location);
    if (d.participants !== undefined) set("participants", d.participants);
    if (d.topic !== undefined) set("topic", d.topic);
    if (d.instructor !== undefined) set("instructor", d.instructor);
    if (d.feedback !== undefined) set("feedback", d.feedback);
    if (d.achievements !== undefined) set("achievements", d.achievements);
    if (d.mediaIds !== undefined) set("media_ids", stringifyJson(d.mediaIds));
    await run(`UPDATE training_sessions SET ${sets.join(", ")} WHERE id = ? AND user_id = ?`, [...params, id, user.id]);
    const row = await findOwned(user.id, id);
    if (!row) return jsonError(404, "Training session not found.");
    return jsonOk(mapTraining(row));
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function DELETE(req: NextRequest, ctx: Ctx): Promise<Response> {
  try {
    const user = await requireAuth(req);
    const id = parseId((await ctx.params).id);
    if (id === null) return jsonError(400, "Invalid training id.");
    const existing = await findOwned(user.id, id);
    if (!existing) return jsonError(404, "Training session not found.");
    // Media files stay untouched: deleting a session never deletes its media.
    await run("UPDATE media_files SET training_id = NULL WHERE training_id = ? AND user_id = ?", [id, user.id]);
    await run("DELETE FROM training_sessions WHERE id = ? AND user_id = ?", [id, user.id]);
    return jsonOk({ ok: true });
  } catch (err) {
    return toErrorResponse(err);
  }
}
