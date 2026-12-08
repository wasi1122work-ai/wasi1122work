// RESCUE WORKSPACE 1122 — Google Drive connect-flow helpers (server-side only).
// Settings keys: drive_connected, drive_refresh_token, drive_email,
// drive_root_folder_id. The refresh token lives in D1 (private to this
// Cloudflare account) and is never sent to the frontend.

import { deleteSetting, getSetting, setSetting } from "./db";
import { GoogleDriveProvider, buildAuthUrl, exchangeCode } from "./storage/google-drive";
import { isDriveConnected } from "./storage/index";
import type { DriveStatus } from "./types";

export { buildAuthUrl };

/** Current Drive connection status (for /api/drive/status). */
export async function getDriveStatus(): Promise<DriveStatus> {
  const connected = await isDriveConnected();
  const email = await getSetting("drive_email");
  const rootFolderId = await getSetting("drive_root_folder_id");
  let quotaUsedBytes: number | null = null;
  let quotaTotalBytes: number | null = null;
  if (connected) {
    try {
      const q = await new GoogleDriveProvider().getQuota();
      quotaUsedBytes = q.usedBytes;
      quotaTotalBytes = q.quotaBytes;
    } catch {
      // Status must not fail just because quota could not be read.
    }
  }
  return { connected, email, quotaUsedBytes, quotaTotalBytes, rootFolderId };
}

/** Store the tokens returned by the OAuth callback. */
export async function saveDriveTokens(refreshToken: string, email: string | null): Promise<void> {
  await setSetting("drive_refresh_token", refreshToken);
  await setSetting("drive_connected", "1");
  if (email) await setSetting("drive_email", email);
  else await deleteSetting("drive_email");
}

/** Disconnect Drive. Clears tokens only — NEVER deletes Drive files. */
export async function clearDriveTokens(): Promise<void> {
  await deleteSetting("drive_refresh_token");
  await deleteSetting("drive_connected");
  await deleteSetting("drive_email");
  // drive_root_folder_id is kept: reconnecting reuses the same folder.
}

/**
 * Return the Drive root folder id, creating the "RESCUE WORKSPACE 1122"
 * folder in the user's Drive on first use.
 */
export async function getOrCreateRootFolder(): Promise<string> {
  const existing = await getSetting("drive_root_folder_id");
  if (existing) return existing;
  const envFolder = (await import("./db")).getServerEnv("GOOGLE_DRIVE_ROOT_FOLDER_ID");
  if (envFolder) {
    await setSetting("drive_root_folder_id", envFolder);
    return envFolder;
  }
  // Create the folder via the Drive API (files.create with folder mime type).
  const { refreshAccessToken } = await import("./storage/google-drive");
  const token = await getSetting("drive_refresh_token");
  if (!token) throw new Error("Google Drive is not connected.");
  const accessToken = await refreshAccessToken(token);
  const res = await fetch("https://www.googleapis.com/drive/v3/files?fields=id", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: "RESCUE WORKSPACE 1122",
      mimeType: "application/vnd.google-apps.folder",
    }),
  });
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok || typeof data.id !== "string") {
    throw new Error("Could not create the Drive folder for uploads.");
  }
  await setSetting("drive_root_folder_id", data.id as string);
  return data.id as string;
}

/** Complete the OAuth callback: exchange code -> store tokens. */
export async function handleDriveCallback(code: string): Promise<{ email: string | null }> {
  const { refreshToken, email } = await exchangeCode(code);
  await saveDriveTokens(refreshToken, email);
  return { email };
}
