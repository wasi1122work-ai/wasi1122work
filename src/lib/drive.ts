// RESCUE WORKSPACE 1122 — Google Drive connect-flow helpers (server-side only).
// Multiple Drive accounts are supported (see drive-accounts.ts); each free
// Google account adds its own 15 GB. Refresh tokens live in D1 (private to
// this Cloudflare account) and are never sent to the frontend.

import {
  addDriveAccount,
  getDriveAccounts,
  removeDriveAccount,
  setAccountRootFolder,
} from "./drive-accounts";
import { GoogleDriveProvider, buildAuthUrl, createRootFolder, exchangeCode } from "./storage/google-drive";
import type { DriveAccountStatus, DriveStatus } from "./types";

export { buildAuthUrl };

/** Current Drive connection status, per account and combined (for /api/drive/status). */
export async function getDriveStatus(): Promise<DriveStatus> {
  const accounts = await getDriveAccounts();
  const statuses: DriveAccountStatus[] = [];
  let quotaUsedBytes: number | null = accounts.length > 0 ? 0 : null;
  let quotaTotalBytes: number | null = accounts.length > 0 ? 0 : null;
  for (const account of accounts) {
    let used: number | null = null;
    let total: number | null = null;
    try {
      const q = await new GoogleDriveProvider(account).getQuota();
      used = q.usedBytes;
      total = q.quotaBytes;
    } catch {
      // Status must not fail just because one account's quota is unreadable.
    }
    if (used !== null && quotaUsedBytes !== null) quotaUsedBytes += used;
    if (total === null) quotaTotalBytes = null;
    else if (quotaTotalBytes !== null) quotaTotalBytes += total;
    statuses.push({
      id: account.id,
      email: account.email,
      quotaUsedBytes: used,
      quotaTotalBytes: total,
      rootFolderId: account.rootFolderId,
      connectedAt: account.connectedAt,
    });
  }
  return {
    connected: accounts.length > 0,
    email: accounts[0]?.email ?? null,
    quotaUsedBytes,
    quotaTotalBytes,
    rootFolderId: accounts[0]?.rootFolderId ?? null,
    accounts: statuses,
  };
}

/** Store the tokens returned by the OAuth callback as an added account. */
export async function saveDriveTokens(refreshToken: string, email: string | null): Promise<void> {
  await addDriveAccount(refreshToken, email);
}

/**
 * Disconnect one Drive account by id (or all when omitted).
 * Clears tokens only — NEVER deletes Drive files.
 */
export async function clearDriveTokens(accountId?: string | null): Promise<void> {
  await removeDriveAccount(accountId);
}

/**
 * Return the first account's Drive root folder id, creating the
 * "RESCUE WORKSPACE 1122" folder in that Drive on first use.
 * (Uploads create each account's folder lazily in MultiDriveProvider.)
 */
export async function getOrCreateRootFolder(): Promise<string> {
  const accounts = await getDriveAccounts();
  const first = accounts[0];
  if (!first) throw new Error("Google Drive is not connected.");
  if (first.rootFolderId) return first.rootFolderId;
  const folderId = await createRootFolder(first.refreshToken);
  await setAccountRootFolder(first.id, folderId);
  return folderId;
}

/** Complete the OAuth callback: exchange code -> add account. */
export async function handleDriveCallback(code: string): Promise<{ email: string | null }> {
  const { refreshToken, email } = await exchangeCode(code);
  await saveDriveTokens(refreshToken, email);
  return { email };
}
