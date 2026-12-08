// /api/emt — list + create.
// NOTE: EMT records never carry patient-identifying fields (no patient
// name / CNIC / phone). The validation schema enforces this by omission.

import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { queryAll, run } from "@/lib/db";
import { mapEmt, type EmtRow } from "@/lib/rows";
import { jsonError, jsonOk, nowIso, stringifyJson, toErrorResponse } from "@/lib/utils";
import { emtCreateSchema } from "@/lib/validation";


// Cloudflare Pages (via @cloudflare/next-on-pages) requires every
// non-static route to run on the Edge Runtime. Without this the adapter
// refuses to produce a Pages build.
export const runtime = "edge";

export async function GET(req: NextRequest): Promise<Response> {
  try {
    const user = await requireAuth(req);
    const q = req.nextUrl.searchParams;
    const search = q.get("search")?.trim() ?? "";
    const where: string[] = ["user_id = ?"];
    const params: unknown[] = [user.id];
    if (search) {
      where.push("(title LIKE ? OR description LIKE ? OR location LIKE ? OR notes LIKE ?)");
      const like = `%${search}%`;
      params.push(like, like, like, like);
    }
    const rows = await queryAll<EmtRow>(
      `SELECT * FROM emt_activities WHERE ${where.join(" AND ")} ORDER BY date DESC, id DESC LIMIT 500`,
      params,
    );
    return jsonOk(rows.map(mapEmt));
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function POST(req: NextRequest): Promise<Response> {
  try {
    const user = await requireAuth(req);
    const body: unknown = await req.json().catch(() => null);
    const parsed = emtCreateSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(400, parsed.error.issues[0]?.message ?? "Invalid EMT activity.");
    }
    const d = parsed.data;
    const now = nowIso();
    const res = await run(
      `INSERT INTO emt_activities
         (user_id, activity_type, date, title, description, location, notes, media_ids, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        user.id, d.activityType, d.date, d.title, d.description, d.location,
        d.notes, stringifyJson(d.mediaIds), now, now,
      ],
    );
    const row = await queryAll<EmtRow>("SELECT * FROM emt_activities WHERE id = ?", [res.lastRowId]);
    if (!row[0]) return jsonError(500, "Could not save the EMT activity.");
    return jsonOk(mapEmt(row[0]), 201);
  } catch (err) {
    return toErrorResponse(err);
  }
}
