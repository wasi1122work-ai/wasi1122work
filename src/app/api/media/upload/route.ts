// POST /api/media/upload — multipart FormData upload.
// Fields: file (required), kind (photo|video|document), folder, tags
// (comma-separated or JSON), journalId? / trainingId? / eventId?
// Limits: 25 MB per file (413 if larger). If Drive quota would be exceeded,
// 507 — and media is NEVER deleted automatically to make room.

import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { queryAll, run } from "@/lib/db";
import { mapMedia, type MediaRow } from "@/lib/rows";
import { getStorageProvider, isDriveConnected } from "@/lib/storage/index";
import { getOrCreateRootFolder } from "@/lib/drive";
import { jsonError, jsonOk, nowIso, stringifyJson, toErrorResponse } from "@/lib/utils";
import { mediaMetaSchema } from "@/lib/validation";
import { MAX_FILE_BYTES } from "@/lib/constants";


// Cloudflare Pages (via @cloudflare/next-on-pages) requires every
// non-static route to run on the Edge Runtime. Without this the adapter
// refuses to produce a Pages build.
export const runtime = "edge";

function parseTags(raw: string | null): string[] {
  if (!raw) return [];
  const trimmed = raw.trim();
  if (!trimmed) return [];
  if (trimmed.startsWith("[")) {
    try {
      const parsed: unknown = JSON.parse(trimmed);
      if (Array.isArray(parsed)) return parsed.map(String).slice(0, 30);
    } catch {
      // fall through to comma-split
    }
  }
  return trimmed.split(",").map((t) => t.trim()).filter(Boolean).slice(0, 30);
}

function parseOptionalId(raw: string | null): number | null {
  if (!raw) return null;
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : null;
}

export async function POST(req: NextRequest): Promise<Response> {
  try {
    const user = await requireAuth(req);
    const form = await req.formData();
    const file = form.get("file");
    if (!file || typeof file !== "object" || !("arrayBuffer" in file)) {
      return jsonError(400, "No file was uploaded. Attach a file to the 'file' field.");
    }
    const uploadFile = file as File;
    const bytes = new Uint8Array(await uploadFile.arrayBuffer());
    if (bytes.length > MAX_FILE_BYTES) {
      return jsonError(
        413,
        "That file is larger than 25 MB. Please choose a smaller file or compress it first.",
      );
    }
    if (bytes.length === 0) {
      return jsonError(400, "The uploaded file is empty.");
    }

    const meta = mediaMetaSchema.safeParse({
      kind: form.get("kind") ?? "photo",
      folder: form.get("folder") ?? "",
      tags: parseTags(
        typeof form.get("tags") === "string" ? (form.get("tags") as string) : null,
      ),
      journalId: parseOptionalId(
        typeof form.get("journalId") === "string" ? (form.get("journalId") as string) : null,
      ),
      trainingId: parseOptionalId(
        typeof form.get("trainingId") === "string" ? (form.get("trainingId") as string) : null,
      ),
      eventId: parseOptionalId(
        typeof form.get("eventId") === "string" ? (form.get("eventId") as string) : null,
      ),
    });
    if (!meta.success) {
      return jsonError(400, meta.error.issues[0]?.message ?? "Invalid upload details.");
    }
    const m = meta.data;

    // Linked records must belong to this user.
    const linkChecks: [string, number | null | undefined][] = [
      ["journal_entries", m.journalId],
      ["training_sessions", m.trainingId],
      ["events", m.eventId],
    ];
    for (const [table, id] of linkChecks) {
      if (id) {
        const rows = await queryAll<{ id: number }>(
          `SELECT id FROM ${table} WHERE id = ? AND user_id = ?`,
          [id, user.id],
        );
        if (rows.length === 0) {
          return jsonError(400, `The linked ${table.replace("_", " ")} record was not found.`);
        }
      }
    }

    const provider = await getStorageProvider();

    // Stop safely when the Drive quota is full — never delete media to make room.
    try {
      const quota = await provider.getQuota();
      if (quota.quotaBytes !== null && quota.usedBytes + bytes.length > quota.quotaBytes) {
        return jsonError(
          507,
          "Google Drive is full — there is not enough space for this file. Free up space in Drive or connect a different account, then try again. Nothing was deleted.",
        );
      }
    } catch (err) {
      // A quota read failure on Drive should not block the upload outright
      // when Drive is connected (the upload itself will surface real errors);
      // but if the provider is NotConfigured, getQuota succeeds (0/null).
      if (provider.name === "not-configured") throw err;
    }

    // Ensure the Drive root folder exists before uploading there.
    if (await isDriveConnected()) {
      await getOrCreateRootFolder();
    }

    const filename = uploadFile.name || "upload";
    const result = await provider.upload({
      filename,
      mimeType: uploadFile.type || "application/octet-stream",
      bytes,
      folder: m.folder || "uploads",
    });

    const now = nowIso();
    const res = await run(
      `INSERT INTO media_files
         (user_id, drive_file_id, filename, mime_type, size_bytes, kind, folder, tags, journal_id, training_id, event_id, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        user.id,
        result.providerFileId,
        filename,
        uploadFile.type || "application/octet-stream",
        result.sizeBytes,
        m.kind,
        m.folder,
        stringifyJson(m.tags),
        m.journalId ?? null,
        m.trainingId ?? null,
        m.eventId ?? null,
        now,
      ],
    );
    const row = await queryAll<MediaRow>("SELECT * FROM media_files WHERE id = ?", [res.lastRowId]);
    if (!row[0]) return jsonError(500, "The file was uploaded but could not be recorded.");
    return jsonOk(mapMedia(row[0]), 201);
  } catch (err) {
    return toErrorResponse(err);
  }
}
