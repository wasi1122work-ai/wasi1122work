// GET /api/media — list media with filters.
// GET /api/media?kind=&folder=&search=&from=&to=  -> MediaFile[]

import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { queryAll } from "@/lib/db";
import { mapMedia, type MediaRow } from "@/lib/rows";
import { jsonOk, toErrorResponse } from "@/lib/utils";


// Cloudflare Pages (via @cloudflare/next-on-pages) requires every
// non-static route to run on the Edge Runtime. Without this the adapter
// refuses to produce a Pages build.
export const runtime = "edge";

export async function GET(req: NextRequest): Promise<Response> {
  try {
    const user = await requireAuth(req);
    const q = req.nextUrl.searchParams;
    const kind = q.get("kind")?.trim() ?? "";
    const folder = q.get("folder")?.trim() ?? "";
    const search = q.get("search")?.trim() ?? "";
    const from = q.get("from")?.trim() ?? "";
    const to = q.get("to")?.trim() ?? "";
    const where: string[] = ["user_id = ?"];
    const params: unknown[] = [user.id];
    if (kind) {
      where.push("kind = ?");
      params.push(kind);
    }
    if (folder) {
      where.push("folder = ?");
      params.push(folder);
    }
    if (from) {
      where.push("date(created_at) >= ?");
      params.push(from);
    }
    if (to) {
      where.push("date(created_at) <= ?");
      params.push(to);
    }
    if (search) {
      where.push("(filename LIKE ? OR folder LIKE ?)");
      const like = `%${search}%`;
      params.push(like, like);
    }
    const rows = await queryAll<MediaRow>(
      `SELECT * FROM media_files WHERE ${where.join(" AND ")} ORDER BY created_at DESC, id DESC LIMIT 500`,
      params,
    );
    return jsonOk(rows.map(mapMedia));
  } catch (err) {
    return toErrorResponse(err);
  }
}
