// /api/journal — list (with filters) + create.
// GET /api/journal?search=&category=&from=&to=  -> JournalEntry[]
// POST /api/journal                            -> created JournalEntry

import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { queryAll, run } from "@/lib/db";
import { mapJournal, type JournalRow } from "@/lib/rows";
import { jsonError, jsonOk, nowIso, stringifyJson, toErrorResponse } from "@/lib/utils";
import { journalCreateSchema } from "@/lib/validation";


// Cloudflare Pages (via @cloudflare/next-on-pages) requires every
// non-static route to run on the Edge Runtime. Without this the adapter
// refuses to produce a Pages build.
export const runtime = "edge";

export async function GET(req: NextRequest): Promise<Response> {
  try {
    const user = await requireAuth(req);
    const q = req.nextUrl.searchParams;
    const search = q.get("search")?.trim() ?? "";
    const category = q.get("category")?.trim() ?? "";
    const from = q.get("from")?.trim() ?? "";
    const to = q.get("to")?.trim() ?? "";
    const where: string[] = ["user_id = ?"];
    const params: unknown[] = [user.id];
    if (category) {
      where.push("category = ?");
      params.push(category);
    }
    if (from) {
      where.push("date >= ?");
      params.push(from);
    }
    if (to) {
      where.push("date <= ?");
      params.push(to);
    }
    if (search) {
      where.push("(title LIKE ? OR description LIKE ? OR location LIKE ? OR notes LIKE ?)");
      const like = `%${search}%`;
      params.push(like, like, like, like);
    }
    const rows = await queryAll<JournalRow>(
      `SELECT * FROM journal_entries WHERE ${where.join(" AND ")} ORDER BY date DESC, time DESC, id DESC LIMIT 500`,
      params,
    );
    return jsonOk(rows.map(mapJournal));
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function POST(req: NextRequest): Promise<Response> {
  try {
    const user = await requireAuth(req);
    const body: unknown = await req.json().catch(() => null);
    const parsed = journalCreateSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(400, parsed.error.issues[0]?.message ?? "Invalid journal entry.");
    }
    const d = parsed.data;
    const now = nowIso();
    const res = await run(
      `INSERT INTO journal_entries
         (user_id, date, time, title, description, category, location, tags, notes, media_ids, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        user.id, d.date, d.time, d.title, d.description, d.category, d.location,
        stringifyJson(d.tags), d.notes, stringifyJson(d.mediaIds), now, now,
      ],
    );
    const row = await queryAll<JournalRow>("SELECT * FROM journal_entries WHERE id = ?", [res.lastRowId]);
    if (!row[0]) return jsonError(500, "Could not save the journal entry.");
    return jsonOk(mapJournal(row[0]), 201);
  } catch (err) {
    return toErrorResponse(err);
  }
}
