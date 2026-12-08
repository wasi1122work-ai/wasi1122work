// GET /api/stats — DashboardStats for the signed-in user.

import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { queryAll, queryOne } from "@/lib/db";
import { mapEvent, mapJournal, type EventRow, type JournalRow } from "@/lib/rows";
import { getStorageProvider, isDriveConnected } from "@/lib/storage/index";
import type { DashboardStats } from "@/lib/types";
import { monthKey, today, toErrorResponse, jsonOk } from "@/lib/utils";


// Cloudflare Pages (via @cloudflare/next-on-pages) requires every
// non-static route to run on the Edge Runtime. Without this the adapter
// refuses to produce a Pages build.
export const runtime = "edge";

export async function GET(req: NextRequest): Promise<Response> {
  try {
    const user = await requireAuth(req);
    const monthPrefix = `${monthKey()}%`;
    const t = today();

    const count = async (sql: string, params: unknown[]): Promise<number> => {
      const row = await queryOne<{ c: number }>(sql, params);
      return row ? Number(row.c) : 0;
    };

    const [
      totalJournalEntries,
      entriesThisMonth,
      totalTrainingSessions,
      trainingThisMonth,
      totalParticipants,
      totalEmtActivities,
      totalMedia,
      totalPhotos,
      totalVideos,
      totalDocuments,
      byCategoryRows,
      byTrainingTypeRows,
      recentRows,
      upcomingRows,
    ] = await Promise.all([
      count("SELECT COUNT(*) AS c FROM journal_entries WHERE user_id = ?", [user.id]),
      count("SELECT COUNT(*) AS c FROM journal_entries WHERE user_id = ? AND date LIKE ?", [user.id, monthPrefix]),
      count("SELECT COUNT(*) AS c FROM training_sessions WHERE user_id = ?", [user.id]),
      count("SELECT COUNT(*) AS c FROM training_sessions WHERE user_id = ? AND training_date LIKE ?", [user.id, monthPrefix]),
      count("SELECT COALESCE(SUM(participants), 0) AS c FROM training_sessions WHERE user_id = ?", [user.id]),
      count("SELECT COUNT(*) AS c FROM emt_activities WHERE user_id = ?", [user.id]),
      count("SELECT COUNT(*) AS c FROM media_files WHERE user_id = ?", [user.id]),
      count("SELECT COUNT(*) AS c FROM media_files WHERE user_id = ? AND kind = 'photo'", [user.id]),
      count("SELECT COUNT(*) AS c FROM media_files WHERE user_id = ? AND kind = 'video'", [user.id]),
      count("SELECT COUNT(*) AS c FROM media_files WHERE user_id = ? AND kind = 'document'", [user.id]),
      queryAll<{ category: string; count: number }>(
        "SELECT category, COUNT(*) AS count FROM journal_entries WHERE user_id = ? GROUP BY category ORDER BY count DESC",
        [user.id],
      ),
      queryAll<{ type: string; count: number }>(
        "SELECT type, COUNT(*) AS count FROM training_sessions WHERE user_id = ? GROUP BY type ORDER BY count DESC",
        [user.id],
      ),
      queryAll<JournalRow>(
        "SELECT * FROM journal_entries WHERE user_id = ? ORDER BY date DESC, time DESC, id DESC LIMIT 5",
        [user.id],
      ),
      queryAll<EventRow>(
        "SELECT * FROM events WHERE user_id = ? AND event_date >= ? ORDER BY event_date ASC, id ASC LIMIT 5",
        [user.id, t],
      ),
    ]);

    let storageUsedBytes = 0;
    let storageQuotaBytes: number | null = null;
    try {
      const provider = await getStorageProvider();
      const quota = await provider.getQuota();
      storageUsedBytes = quota.usedBytes;
      storageQuotaBytes = quota.quotaBytes;
    } catch {
      // Stats must not fail when storage is unreachable.
    }
    const driveConnected = await isDriveConnected().catch(() => false);

    const stats: DashboardStats = {
      totalJournalEntries,
      entriesThisMonth,
      totalTrainingSessions,
      trainingThisMonth,
      totalParticipants,
      totalEmtActivities,
      totalMedia,
      totalPhotos,
      totalVideos,
      totalDocuments,
      storageUsedBytes,
      storageQuotaBytes,
      driveConnected,
      byCategory: byCategoryRows.map((r) => ({ category: r.category, count: r.count })),
      byTrainingType: byTrainingTypeRows.map((r) => ({ type: r.type, count: r.count })),
      recentEntries: recentRows.map(mapJournal),
      upcomingEvents: upcomingRows.map(mapEvent),
    };
    return jsonOk(stats);
  } catch (err) {
    return toErrorResponse(err);
  }
}
