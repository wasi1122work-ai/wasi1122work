// /api/events — list + create.

import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { queryAll, run } from "@/lib/db";
import { mapEvent, type EventRow } from "@/lib/rows";
import { jsonError, jsonOk, nowIso, stringifyJson, toErrorResponse } from "@/lib/utils";
import { eventCreateSchema } from "@/lib/validation";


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
      where.push("(title LIKE ? OR description LIKE ? OR location LIKE ? OR category LIKE ?)");
      const like = `%${search}%`;
      params.push(like, like, like, like);
    }
    const rows = await queryAll<EventRow>(
      `SELECT * FROM events WHERE ${where.join(" AND ")} ORDER BY event_date DESC, id DESC LIMIT 500`,
      params,
    );
    return jsonOk(rows.map(mapEvent));
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function POST(req: NextRequest): Promise<Response> {
  try {
    const user = await requireAuth(req);
    const body: unknown = await req.json().catch(() => null);
    const parsed = eventCreateSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(400, parsed.error.issues[0]?.message ?? "Invalid event.");
    }
    const d = parsed.data;
    const now = nowIso();
    const res = await run(
      `INSERT INTO events
         (user_id, title, event_date, location, description, category, media_ids, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        user.id, d.title, d.eventDate, d.location, d.description, d.category,
        stringifyJson(d.mediaIds), now, now,
      ],
    );
    const row = await queryAll<EventRow>("SELECT * FROM events WHERE id = ?", [res.lastRowId]);
    if (!row[0]) return jsonError(500, "Could not save the event.");
    return jsonOk(mapEvent(row[0]), 201);
  } catch (err) {
    return toErrorResponse(err);
  }
}
