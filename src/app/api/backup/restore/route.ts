// POST /api/backup/restore — accepts an exported backup JSON, validates its
// shape with zod, then replaces the user's data (all six data tables) in a
// transaction-like sequence: delete the user's rows, then insert the backup
// rows in dependency-safe order. Returns per-table counts.
//
// NOTE: this restores DATABASE rows only. Media files themselves live in
// Google Drive / local storage and are not re-uploaded by a restore —
// media_files rows keep their drive_file_id so they reconnect to the same
// Drive files. Sessions, users and settings are never touched.

import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { run } from "@/lib/db";
import { ensureMediaAccountColumn } from "@/lib/drive-accounts";
import { jsonError, jsonOk, nowIso, stringifyJson, toErrorResponse } from "@/lib/utils";
import { backupRestoreSchema } from "@/lib/validation";


// Cloudflare Pages (via @cloudflare/next-on-pages) requires every
// non-static route to run on the Edge Runtime. Without this the adapter
// refuses to produce a Pages build.
export const runtime = "edge";

const TABLES = [
  "journal_entries",
  "training_sessions",
  "emt_activities",
  "events",
  "media_files",
  "social_posts",
] as const;

export async function POST(req: NextRequest): Promise<Response> {
  try {
    const user = await requireAuth(req);
    const body: unknown = await req.json().catch(() => null);
    const parsed = backupRestoreSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(
        400,
        `That file is not a valid RESCUE WORKSPACE 1122 backup: ${parsed.error.issues[0]?.message ?? "invalid shape"}`,
      );
    }
    const t = parsed.data.tables;

    // 1) Delete the user's existing rows (children first where it matters).
    for (const table of TABLES) {
      await run(`DELETE FROM ${table} WHERE user_id = ?`, [user.id]);
    }

    // 2) Insert the backup rows, preserving original ids where present.
    const counts: Record<string, number> = {};
    const now = nowIso();

    const insert = async (sql: string, params: unknown[]) => {
      await run(sql, params);
    };

    for (const j of t.journal_entries) {
      await insert(
        `INSERT INTO journal_entries
           (id, user_id, date, time, title, description, category, location, tags, notes, media_ids, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          j.id ?? null, user.id, j.date, j.time, j.title, j.description, j.category,
          j.location, stringifyJson(j.tags), j.notes, stringifyJson(j.mediaIds), now, now,
        ],
      );
    }
    counts.journal_entries = t.journal_entries.length;

    for (const tr of t.training_sessions) {
      await insert(
        `INSERT INTO training_sessions
           (id, user_id, type, institution, training_date, location, participants, topic, instructor, feedback, achievements, media_ids, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          tr.id ?? null, user.id, tr.type, tr.institution, tr.trainingDate, tr.location,
          tr.participants, tr.topic, tr.instructor, tr.feedback, tr.achievements,
          stringifyJson(tr.mediaIds), now, now,
        ],
      );
    }
    counts.training_sessions = t.training_sessions.length;

    for (const e of t.emt_activities) {
      await insert(
        `INSERT INTO emt_activities
           (id, user_id, activity_type, date, title, description, location, notes, media_ids, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          e.id ?? null, user.id, e.activityType, e.date, e.title, e.description,
          e.location, e.notes, stringifyJson(e.mediaIds), now, now,
        ],
      );
    }
    counts.emt_activities = t.emt_activities.length;

    for (const ev of t.events) {
      await insert(
        `INSERT INTO events
           (id, user_id, title, event_date, location, description, category, media_ids, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          ev.id ?? null, user.id, ev.title, ev.eventDate, ev.location, ev.description,
          ev.category, stringifyJson(ev.mediaIds), now, now,
        ],
      );
    }
    counts.events = t.events.length;

    await ensureMediaAccountColumn();
    for (const m of t.media_files) {
      await insert(
        `INSERT INTO media_files
           (id, user_id, drive_file_id, drive_account_id, filename, mime_type, size_bytes, kind, folder, tags, journal_id, training_id, event_id, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          m.id ?? null, user.id, m.driveFileId ?? null, m.driveAccountId ?? null, m.filename, m.mimeType,
          m.sizeBytes, m.kind, m.folder, stringifyJson(m.tags),
          m.journalId ?? null, m.trainingId ?? null, m.eventId ?? null,
          m.createdAt ?? now,
        ],
      );
    }
    counts.media_files = t.media_files.length;

    for (const s of t.social_posts) {
      await insert(
        `INSERT INTO social_posts
           (id, user_id, platform, caption, hashtags, status, scheduled_for, media_ids, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          s.id ?? null, user.id, s.platform, s.caption, stringifyJson(s.hashtags),
          s.status, s.scheduledFor ?? null, stringifyJson(s.mediaIds), now, now,
        ],
      );
    }
    counts.social_posts = t.social_posts.length;

    await run(
      "INSERT INTO backups (user_id, created_at, format, size_bytes, note) VALUES (?, ?, 'json', ?, ?)",
      [user.id, now, 0, "Restore completed"],
    );

    return jsonOk({ ok: true, counts });
  } catch (err) {
    return toErrorResponse(err);
  }
}
