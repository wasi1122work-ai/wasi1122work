-- RESCUE WORKSPACE 1122 — D1 schema (migration 0002)
-- Records which connected Google Drive account each media file lives in,
-- so preview/download/delete use the correct account when several free
-- Drive accounts are connected. NULL = legacy file in the first account.
-- The app also adds this column at runtime (ensureMediaAccountColumn),
-- because Cloudflare Pages deploys do not run D1 migrations.

ALTER TABLE media_files ADD COLUMN drive_account_id TEXT;
