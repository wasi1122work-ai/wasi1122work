// RESCUE WORKSPACE 1122 — storage provider interface + selection.
//
// Selection rule:
//   1. Google Drive, when connected (settings drive_connected=1 AND a refresh
//      token exists) — the production path; free tier, unlimited-ish via the
//      user's own Google account.
//   2. LocalProvider, only when NODE_ENV=development — local dev without Drive.
//   3. Otherwise a NotConfigured provider that throws a clear error telling
//      the user to connect Google Drive in Settings.
//
// Media is NEVER deleted automatically: no provider method is called on a
// schedule or on quota pressure; deletion only happens from an explicit
// DELETE /api/media/[id] request.

import { getServerEnv, getSetting } from "../db";
import { GoogleDriveProvider } from "./google-drive";
import { LocalProvider } from "./local";

export interface UploadInput {
  filename: string;
  mimeType: string;
  bytes: Uint8Array;
  folder: string;
}

export interface UploadResult {
  providerFileId: string;
  sizeBytes: number;
}

export interface StorageFile {
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
}

export interface StorageProvider {
  readonly name: string;
  upload(input: UploadInput): Promise<UploadResult>;
  download(providerFileId: string): Promise<{ bytes: Uint8Array; mimeType: string; filename: string }>;
  delete(providerFileId: string): Promise<void>;
  getQuota(): Promise<{ usedBytes: number; quotaBytes: number | null }>;
  list(folder?: string): Promise<StorageFile[]>;
}

export class NotConfiguredProvider implements StorageProvider {
  readonly name = "not-configured";
  private err(): Error {
    return new Error(
      "No storage is connected. Connect Google Drive in Settings to upload media.",
    );
  }
  async upload(): Promise<UploadResult> {
    throw this.err();
  }
  async download(): Promise<{ bytes: Uint8Array; mimeType: string; filename: string }> {
    throw this.err();
  }
  async delete(): Promise<void> {
    throw this.err();
  }
  async getQuota(): Promise<{ usedBytes: number; quotaBytes: number | null }> {
    return { usedBytes: 0, quotaBytes: null };
  }
  async list(): Promise<StorageFile[]> {
    return [];
  }
}

export async function isDriveConnected(): Promise<boolean> {
  const flag = await getSetting("drive_connected");
  const token = await getSetting("drive_refresh_token");
  return flag === "1" && !!token;
}

export async function getStorageProvider(): Promise<StorageProvider> {
  if (await isDriveConnected()) return new GoogleDriveProvider();
  const nodeEnv = getServerEnv("NODE_ENV");
  if (nodeEnv === "development" || !nodeEnv) return new LocalProvider();
  return new NotConfiguredProvider();
}
