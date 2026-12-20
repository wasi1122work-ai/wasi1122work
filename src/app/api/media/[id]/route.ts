// /api/media/[id]
// GET    — stream the original file bytes (correct content-type/disposition).
// DELETE — delete from the storage provider AND the DB row. Only ever called
//          from an explicit user delete; media is never auto-deleted.

import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { queryAll, run } from "@/lib/db";
import type { MediaRow } from "@/lib/rows";
import { getStorageProvider } from "@/lib/storage/index";
import { jsonError, jsonOk, toErrorResponse } from "@/lib/utils";


// Cloudflare Pages (via @cloudflare/next-on-pages) requires every
// non-static route to run on the Edge Runtime. Without this the adapter
// refuses to produce a Pages build.
export const runtime = "edge";

type Ctx = { params: Promise<{ id: string }> };

function parseId(raw: string): number | null {
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : null;
}

async function findOwned(userId: number, id: number): Promise<MediaRow | null> {
  const rows = await queryAll<MediaRow>(
    "SELECT * FROM media_files WHERE id = ? AND user_id = ?",
    [id, userId],
  );
  return rows[0] ?? null;
}

export async function GET(req: NextRequest, ctx: Ctx): Promise<Response> {
  try {
    const user = await requireAuth(req);
    const id = parseId((await ctx.params).id);
    if (id === null) return jsonError(400, "Invalid media id.");
    const row = await findOwned(user.id, id);
    if (!row) return jsonError(404, "Media file not found.");
    if (!row.drive_file_id) return jsonError(404, "This media file has no stored copy.");
    const provider = await getStorageProvider();
    const file = await provider.download(row.drive_file_id, row.drive_account_id ?? null);
    const filename = file.filename || row.filename;
    const headers = new Headers();
    headers.set("Content-Type", file.mimeType || row.mime_type);
    headers.set("Content-Length", String(file.bytes.length));
    const safeName = filename.replace(/["\r\n]/g, "_");
    const isViewable = /^(image|video|audio|application\/pdf|text\/)/.test(file.mimeType || "");
    headers.set(
      "Content-Disposition",
      `${isViewable ? "inline" : "attachment"}; filename="${safeName}"`,
    );
    // Cast: Response accepts a Uint8Array body.
    return new Response(file.bytes as BodyInit, { headers });
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function DELETE(req: NextRequest, ctx: Ctx): Promise<Response> {
  try {
    const user = await requireAuth(req);
    const id = parseId((await ctx.params).id);
    if (id === null) return jsonError(400, "Invalid media id.");
    const row = await findOwned(user.id, id);
    if (!row) return jsonError(404, "Media file not found.");
    if (row.drive_file_id) {
      const provider = await getStorageProvider();
      // Best effort on the provider side: a file already gone from Drive
      // (404) must not block removing the DB row.
      await provider.delete(row.drive_file_id, row.drive_account_id ?? null).catch(() => undefined);
    }
    await run("DELETE FROM media_files WHERE id = ? AND user_id = ?", [id, user.id]);
    return jsonOk({ ok: true });
  } catch (err) {
    return toErrorResponse(err);
  }
}
