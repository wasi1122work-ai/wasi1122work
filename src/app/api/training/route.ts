// /api/training — list (type/search filters) + create.

import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { queryAll, run } from "@/lib/db";
import { mapTraining, type TrainingRow } from "@/lib/rows";
import { jsonError, jsonOk, nowIso, stringifyJson, toErrorResponse } from "@/lib/utils";
import { trainingCreateSchema } from "@/lib/validation";


// Cloudflare Pages (via @cloudflare/next-on-pages) requires every
// non-static route to run on the Edge Runtime. Without this the adapter
// refuses to produce a Pages build.
export const runtime = "edge";

export async function GET(req: NextRequest): Promise<Response> {
  try {
    const user = await requireAuth(req);
    const q = req.nextUrl.searchParams;
    const type = q.get("type")?.trim() ?? "";
    const search = q.get("search")?.trim() ?? "";
    const where: string[] = ["user_id = ?"];
    const params: unknown[] = [user.id];
    if (type) {
      where.push("type = ?");
      params.push(type);
    }
    if (search) {
      where.push("(topic LIKE ? OR institution LIKE ? OR location LIKE ? OR instructor LIKE ?)");
      const like = `%${search}%`;
      params.push(like, like, like, like);
    }
    const rows = await queryAll<TrainingRow>(
      `SELECT * FROM training_sessions WHERE ${where.join(" AND ")} ORDER BY training_date DESC, id DESC LIMIT 500`,
      params,
    );
    return jsonOk(rows.map(mapTraining));
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function POST(req: NextRequest): Promise<Response> {
  try {
    const user = await requireAuth(req);
    const body: unknown = await req.json().catch(() => null);
    const parsed = trainingCreateSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(400, parsed.error.issues[0]?.message ?? "Invalid training session.");
    }
    const d = parsed.data;
    const now = nowIso();
    const res = await run(
      `INSERT INTO training_sessions
         (user_id, type, institution, training_date, location, participants, topic, instructor, feedback, achievements, media_ids, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        user.id, d.type, d.institution, d.trainingDate, d.location, d.participants,
        d.topic, d.instructor, d.feedback, d.achievements, stringifyJson(d.mediaIds), now, now,
      ],
    );
    const row = await queryAll<TrainingRow>("SELECT * FROM training_sessions WHERE id = ?", [res.lastRowId]);
    if (!row[0]) return jsonError(500, "Could not save the training session.");
    return jsonOk(mapTraining(row[0]), 201);
  } catch (err) {
    return toErrorResponse(err);
  }
}
