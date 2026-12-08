// GET /api/backup/status — BackupStatus { lastBackupAt, totalRecords,
// driveConnected, storageUsedBytes, storageQuotaBytes }.

import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { queryOne } from "@/lib/db";
import { getStorageProvider, isDriveConnected } from "@/lib/storage/index";
import type { BackupStatus } from "@/lib/types";
import { jsonOk, toErrorResponse } from "@/lib/utils";


// Cloudflare Pages (via @cloudflare/next-on-pages) requires every
// non-static route to run on the Edge Runtime. Without this the adapter
// refuses to produce a Pages build.
export const runtime = "edge";

export async function GET(req: NextRequest): Promise<Response> {
  try {
    const user = await requireAuth(req);
    const tables = [
      "journal_entries",
      "training_sessions",
      "emt_activities",
      "events",
      "media_files",
      "social_posts",
    ];
    let totalRecords = 0;
    for (const t of tables) {
      const row = await queryOne<{ c: number }>(
        `SELECT COUNT(*) AS c FROM ${t} WHERE user_id = ?`,
        [user.id],
      );
      totalRecords += row ? Number(row.c) : 0;
    }
    const last = await queryOne<{ created_at: string }>(
      "SELECT created_at FROM backups WHERE user_id = ? ORDER BY created_at DESC LIMIT 1",
      [user.id],
    );
    let storageUsedBytes = 0;
    let storageQuotaBytes: number | null = null;
    try {
      const quota = await (await getStorageProvider()).getQuota();
      storageUsedBytes = quota.usedBytes;
      storageQuotaBytes = quota.quotaBytes;
    } catch {
      // Status must not fail when storage is unreachable.
    }
    const status: BackupStatus = {
      lastBackupAt: last ? last.created_at : null,
      totalRecords,
      driveConnected: await isDriveConnected().catch(() => false),
      storageUsedBytes,
      storageQuotaBytes,
    };
    return jsonOk(status);
  } catch (err) {
    return toErrorResponse(err);
  }
}
