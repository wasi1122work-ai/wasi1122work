// GET /api/backup/export — full JSON dump of all the user's tables.
// Downloads as rescue-workspace-backup-YYYY-MM-DD.json and records a row
// in the backups table. The file contains NO tokens or passwords.

import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { queryAll, run } from "@/lib/db";
import {
  mapEmt,
  mapEvent,
  mapJournal,
  mapMedia,
  mapSocial,
  mapTraining,
  type EmtRow,
  type EventRow,
  type JournalRow,
  type MediaRow,
  type SocialRow,
  type TrainingRow,
} from "@/lib/rows";
import { nowIso, today, toErrorResponse } from "@/lib/utils";


// Cloudflare Pages (via @cloudflare/next-on-pages) requires every
// non-static route to run on the Edge Runtime. Without this the adapter
// refuses to produce a Pages build.
export const runtime = "edge";

export async function GET(req: NextRequest): Promise<Response> {
  try {
    const user = await requireAuth(req);
    const [journal, training, emt, events, media, social] = await Promise.all([
      queryAll<JournalRow>("SELECT * FROM journal_entries WHERE user_id = ? ORDER BY id ASC", [user.id]),
      queryAll<TrainingRow>("SELECT * FROM training_sessions WHERE user_id = ? ORDER BY id ASC", [user.id]),
      queryAll<EmtRow>("SELECT * FROM emt_activities WHERE user_id = ? ORDER BY id ASC", [user.id]),
      queryAll<EventRow>("SELECT * FROM events WHERE user_id = ? ORDER BY id ASC", [user.id]),
      queryAll<MediaRow>("SELECT * FROM media_files WHERE user_id = ? ORDER BY id ASC", [user.id]),
      queryAll<SocialRow>("SELECT * FROM social_posts WHERE user_id = ? ORDER BY id ASC", [user.id]),
    ]);
    const dump = {
      app: "rescue-workspace-1122",
      version: 1,
      exportedAt: nowIso(),
      user: { username: user.username },
      tables: {
        journal_entries: journal.map(mapJournal),
        training_sessions: training.map(mapTraining),
        emt_activities: emt.map(mapEmt),
        events: events.map(mapEvent),
        media_files: media.map(mapMedia),
        social_posts: social.map(mapSocial),
      },
    };
    const body = JSON.stringify(dump, null, 2);
    const filename = `rescue-workspace-backup-${today()}.json`;
    await run(
      "INSERT INTO backups (user_id, created_at, format, size_bytes, note) VALUES (?, ?, 'json', ?, ?)",
      [user.id, nowIso(), new TextEncoder().encode(body).length, `Exported ${filename}`],
    );
    return new Response(body, {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (err) {
    return toErrorResponse(err);
  }
}
