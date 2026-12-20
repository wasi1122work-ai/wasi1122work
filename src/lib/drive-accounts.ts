// RESCUE WORKSPACE 1122 — multiple Google Drive accounts (server-side only).
//
// Accounts live in the D1 settings table under `drive_accounts` as a JSON
// array: [{ id, email, refreshToken, rootFolderId, connectedAt }]. Refresh
// tokens are NEVER sent to the frontend.
//
// Backward compatibility: the original single-account keys
// (drive_refresh_token / drive_email / drive_root_folder_id) are migrated
// into the array as the first account on first read, and are kept in sync
// with the first account afterwards, so an in-flight OAuth consent or an
// older deployment never loses the existing connection.

import { deleteSetting, getSetting, run, setSetting } from "./db";

export interface DriveAccount {
  id: string;
  email: string | null;
  refreshToken: string;
  rootFolderId: string | null;
  connectedAt: string;
}

const ACCOUNTS_KEY = "drive_accounts";

function parseAccounts(raw: string | null): DriveAccount[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (a): a is DriveAccount =>
        !!a &&
        typeof a === "object" &&
        typeof (a as DriveAccount).id === "string" &&
        typeof (a as DriveAccount).refreshToken === "string" &&
        (a as DriveAccount).refreshToken.length > 0,
    ).map((a) => ({
      id: a.id,
      email: typeof a.email === "string" ? a.email : null,
      refreshToken: a.refreshToken,
      rootFolderId: typeof a.rootFolderId === "string" ? a.rootFolderId : null,
      connectedAt: typeof a.connectedAt === "string" ? a.connectedAt : new Date().toISOString(),
    }));
  } catch {
    return [];
  }
}

export function newAccountId(): string {
  return `acct-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** Keep the legacy single-account keys pointing at the first account. */
async function syncLegacyKeys(accounts: DriveAccount[]): Promise<void> {
  const first = accounts[0];
  if (!first) {
    await deleteSetting("drive_refresh_token");
    await deleteSetting("drive_connected");
    await deleteSetting("drive_email");
    // drive_root_folder_id is kept so reconnecting reuses the same folder.
    return;
  }
  await setSetting("drive_refresh_token", first.refreshToken);
  await setSetting("drive_connected", "1");
  if (first.email) await setSetting("drive_email", first.email);
  else await deleteSetting("drive_email");
  if (first.rootFolderId) await setSetting("drive_root_folder_id", first.rootFolderId);
}

async function saveAccounts(accounts: DriveAccount[]): Promise<void> {
  await setSetting(ACCOUNTS_KEY, JSON.stringify(accounts));
  await syncLegacyKeys(accounts);
}

/**
 * All connected Drive accounts, migrating the legacy single-account
 * connection into the list as the first account when needed.
 */
export async function getDriveAccounts(): Promise<DriveAccount[]> {
  const accounts = parseAccounts(await getSetting(ACCOUNTS_KEY));
  const legacyToken = await getSetting("drive_refresh_token");
  if (legacyToken && !accounts.some((a) => a.refreshToken === legacyToken)) {
    // A connection made by the old single-account flow (or one whose
    // consent completed just before this deploy) — adopt it, never drop it.
    const legacyEmail = await getSetting("drive_email");
    const legacyRoot = await getSetting("drive_root_folder_id");
    const adopted: DriveAccount = {
      id: "legacy",
      email: legacyEmail,
      refreshToken: legacyToken,
      rootFolderId: legacyRoot,
      connectedAt: new Date().toISOString(),
    };
    // Same email already present with a different token = reconnected
    // account; the newest token wins, in its original position.
    const idx = legacyEmail
      ? accounts.findIndex((a) => a.email?.toLowerCase() === legacyEmail.toLowerCase())
      : -1;
    if (idx >= 0) accounts[idx] = { ...accounts[idx], ...adopted, id: accounts[idx].id, rootFolderId: accounts[idx].rootFolderId ?? legacyRoot };
    else accounts.unshift(adopted);
    await saveAccounts(accounts);
  }
  return accounts;
}

/** Add (or refresh, when the same email reconnects) a Drive account. */
export async function addDriveAccount(refreshToken: string, email: string | null): Promise<DriveAccount> {
  const accounts = await getDriveAccounts();
  const idx = email
    ? accounts.findIndex((a) => a.email?.toLowerCase() === email.toLowerCase())
    : -1;
  if (idx >= 0) {
    accounts[idx] = { ...accounts[idx], refreshToken, email };
    await saveAccounts(accounts);
    return accounts[idx];
  }
  const account: DriveAccount = {
    id: newAccountId(),
    email,
    refreshToken,
    rootFolderId: null,
    connectedAt: new Date().toISOString(),
  };
  accounts.push(account);
  await saveAccounts(accounts);
  return account;
}

/** Remove one account's tokens (or all when accountId is omitted). Files in Drive are never touched. */
export async function removeDriveAccount(accountId?: string | null): Promise<void> {
  if (!accountId) {
    await saveAccounts([]);
    return;
  }
  const accounts = (await getDriveAccounts()).filter((a) => a.id !== accountId);
  await saveAccounts(accounts);
}

/** Persist an account's root folder id after creating it in that Drive. */
export async function setAccountRootFolder(accountId: string, rootFolderId: string): Promise<void> {
  const accounts = await getDriveAccounts();
  const idx = accounts.findIndex((a) => a.id === accountId);
  if (idx < 0) return;
  accounts[idx] = { ...accounts[idx], rootFolderId };
  await saveAccounts(accounts);
}

let mediaColumnReady = false;

/**
 * media_files.drive_account_id records which Drive account a file lives in.
 * Added at runtime (idempotent) because Pages deploys do not run D1
 * migrations; migrations/0002_drive_account_id.sql documents the same change.
 */
export async function ensureMediaAccountColumn(): Promise<void> {
  if (mediaColumnReady) return;
  try {
    await run("ALTER TABLE media_files ADD COLUMN drive_account_id TEXT");
  } catch {
    // Column already exists — expected on every run after the first.
  }
  mediaColumnReady = true;
}
