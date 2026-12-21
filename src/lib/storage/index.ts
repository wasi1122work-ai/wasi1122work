// RESCUE WORKSPACE 1122 — storage provider interface + selection.
//
// Selection rule:
//   1. Google Drive, when at least one account is connected — uploads go to
//      the connected account with enough free space (most free first), so
//      several free 15 GB accounts combine into one bigger store.
//   2. LocalProvider, only when NODE_ENV=development — local dev without Drive.
//   3. Otherwise a NotConfigured provider that throws a clear error telling
//      the user to connect Google Drive in Settings.
//
// Media is NEVER deleted automatically: no provider method is called on a
// schedule or on quota pressure; deletion only happens from an explicit
// DELETE /api/media/[id] request.

import { getServerEnv } from "../db";
import { getDriveAccounts, setAccountRootFolder, type DriveAccount } from "../drive-accounts";
import { ApiError } from "../utils";
import { createRootFolder, GoogleDriveProvider } from "./google-drive";
import { LocalProvider } from "./local";

export interface UploadInput {
  filename: string;
  mimeType: string;
  bytes: Uint8Array;
  folder: string;
  /** Explicit Drive parent folder id (overrides the workspace root). */
  parentFolderId?: string;
}

export interface UploadResult {
  providerFileId: string;
  sizeBytes: number;
  /** Which Drive account the file was stored in (null for local dev). */
  accountId?: string | null;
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
  download(
    providerFileId: string,
    accountId?: string | null,
  ): Promise<{ bytes: Uint8Array; mimeType: string; filename: string }>;
  delete(providerFileId: string, accountId?: string | null): Promise<void>;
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

/**
 * All connected Drive accounts behind one StorageProvider.
 * Upload picks the account with the most free space that fits the file;
 * download/delete use the account recorded on the media row, falling back
 * to trying the other accounts (covers rows saved before multi-account).
 */
export class MultiDriveProvider implements StorageProvider {
  readonly name = "google-drive";

  constructor(private accounts: DriveAccount[]) {}

  private providersInOrder(accountId?: string | null): GoogleDriveProvider[] {
    const ordered = [...this.accounts].sort((a, b) =>
      a.id === accountId ? -1 : b.id === accountId ? 1 : 0,
    );
    return ordered.map((a) => new GoogleDriveProvider(a));
  }

  async upload(input: UploadInput): Promise<UploadResult> {
    const sized: { account: DriveAccount; freeBytes: number }[] = [];
    for (const account of this.accounts) {
      let freeBytes = Number.POSITIVE_INFINITY; // unknown quota: try it
      try {
        const q = await new GoogleDriveProvider(account).getQuota();
        if (q.quotaBytes !== null) freeBytes = q.quotaBytes - q.usedBytes;
      } catch {
        // Quota unreadable for this account; still eligible, upload will surface real errors.
      }
      sized.push({ account, freeBytes });
    }
    const candidates = sized
      .filter((c) => c.freeBytes >= input.bytes.length)
      .sort((a, b) => b.freeBytes - a.freeBytes);
    if (candidates.length === 0) {
      throw new ApiError(
        507,
        "All connected Google Drive accounts are full — there is not enough space for this file in any of them. Connect another free Drive account in Settings, or free up space, then try again. Nothing was deleted.",
      );
    }
    let lastError: unknown = null;
    for (const { account } of candidates) {
      try {
        if (!account.rootFolderId) {
          account.rootFolderId = await createRootFolder(account.refreshToken);
          await setAccountRootFolder(account.id, account.rootFolderId);
        }
        return await new GoogleDriveProvider(account).upload(input);
      } catch (err) {
        lastError = err;
      }
    }
    throw lastError instanceof Error ? lastError : new Error("Upload to Google Drive failed. Please try again.");
  }

  async download(
    providerFileId: string,
    accountId?: string | null,
  ): Promise<{ bytes: Uint8Array; mimeType: string; filename: string }> {
    let lastError: unknown = null;
    for (const provider of this.providersInOrder(accountId)) {
      try {
        return await provider.download(providerFileId);
      } catch (err) {
        lastError = err;
      }
    }
    throw lastError instanceof Error ? lastError : new Error("Could not download that file from Google Drive.");
  }

  async delete(providerFileId: string, accountId?: string | null): Promise<void> {
    // The recorded account first; GoogleDriveProvider.delete already treats
    // 404 as success, so stop at the first account that accepts it.
    let lastError: unknown = null;
    for (const provider of this.providersInOrder(accountId)) {
      try {
        await provider.delete(providerFileId);
        return;
      } catch (err) {
        lastError = err;
      }
    }
    if (lastError) throw lastError;
  }

  /** Combined quota across every connected account. */
  async getQuota(): Promise<{ usedBytes: number; quotaBytes: number | null }> {
    let usedBytes = 0;
    let quotaBytes: number | null = 0;
    for (const account of this.accounts) {
      try {
        const q = await new GoogleDriveProvider(account).getQuota();
        usedBytes += q.usedBytes;
        if (q.quotaBytes === null) quotaBytes = null;
        else if (quotaBytes !== null) quotaBytes += q.quotaBytes;
      } catch {
        // One unreachable account must not hide the others' quota.
      }
    }
    return { usedBytes, quotaBytes };
  }

  async list(folder?: string): Promise<StorageFile[]> {
    const all: StorageFile[] = [];
    for (const account of this.accounts) {
      try {
        all.push(...(await new GoogleDriveProvider(account).list(folder)));
      } catch {
        // Skip unreachable accounts.
      }
    }
    return all;
  }
}

export async function isDriveConnected(): Promise<boolean> {
  return (await getDriveAccounts()).length > 0;
}

export async function getStorageProvider(): Promise<StorageProvider> {
  const accounts = await getDriveAccounts();
  if (accounts.length > 0) return new MultiDriveProvider(accounts);
  const nodeEnv = getServerEnv("NODE_ENV");
  if (nodeEnv === "development" || !nodeEnv) return new LocalProvider();
  return new NotConfiguredProvider();
}
