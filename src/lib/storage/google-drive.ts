// RESCUE WORKSPACE 1122 — Google Drive storage provider (Drive API v3, plain fetch).
//
// No Google SDK is used. OAuth2 flow:
//   1. buildAuthUrl() -> user consents in Google -> Google redirects to
//      /api/drive/callback?code=...
//   2. exchangeCode(code) -> refresh token + user email (stored in D1 settings).
//   3. Every API call uses a short-lived access token from
//      refreshAccessToken(refreshToken); on a 401 the token is refreshed once
//      and the request retried.
//
// SECURITY: tokens are NEVER logged and NEVER returned to the frontend.
// The refresh token lives in the D1 settings table — D1 is private to this
// Cloudflare account, and only server-side code ever reads it.

import { getServerEnv } from "../db";
import type { DriveAccount } from "../drive-accounts";
import type { StorageFile, StorageProvider, UploadInput, UploadResult } from "./index";

const DRIVE_API = "https://www.googleapis.com/drive/v3";
const OAUTH_TOKEN_URL = "https://oauth2.googleapis.com/token";
const OAUTH_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";

export const DRIVE_SCOPES = [
  "https://www.googleapis.com/auth/drive.file",
  "https://www.googleapis.com/auth/userinfo.email",
].join(" ");

function clientId(): string {
  const v = getServerEnv("GOOGLE_CLIENT_ID");
  if (!v) throw new Error("GOOGLE_CLIENT_ID is not configured.");
  return v;
}

function clientSecret(): string {
  const v = getServerEnv("GOOGLE_CLIENT_SECRET");
  if (!v) throw new Error("GOOGLE_CLIENT_SECRET is not configured.");
  return v;
}

function redirectUri(): string {
  const v = getServerEnv("GOOGLE_REDIRECT_URI");
  if (v) return v;
  const base = getServerEnv("NEXT_PUBLIC_APP_URL") ?? "http://localhost:3000";
  return `${base.replace(/\/$/, "")}/api/drive/callback`;
}

/** Google OAuth consent URL (access_type=offline so we get a refresh token). */
export function buildAuthUrl(): string {
  const params = new URLSearchParams({
    client_id: clientId(),
    redirect_uri: redirectUri(),
    response_type: "code",
    scope: DRIVE_SCOPES,
    access_type: "offline",
    prompt: "select_account consent",
  });
  return `${OAUTH_AUTH_URL}?${params.toString()}`;
}

/** Exchange an authorization code for a refresh token + the user's email. */
export async function exchangeCode(code: string): Promise<{ refreshToken: string; email: string | null }> {
  const res = await fetch(OAUTH_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId(),
      client_secret: clientSecret(),
      redirect_uri: redirectUri(),
      grant_type: "authorization_code",
    }),
  });
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok || typeof data.refresh_token !== "string") {
    throw new Error("Google did not return a refresh token. Please try connecting Drive again.");
  }
  let email: string | null = null;
  try {
    const accessToken = data.access_token as string | undefined;
    if (accessToken) {
      const me = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const profile = (await me.json().catch(() => ({}))) as Record<string, unknown>;
      if (typeof profile.email === "string") email = profile.email;
    }
  } catch {
    // Email is informational only; a failure here must not break the connect.
  }
  return { refreshToken: data.refresh_token as string, email };
}

/** Mint a short-lived access token from a stored refresh token. */
export async function refreshAccessToken(refreshToken: string): Promise<string> {
  const res = await fetch(OAUTH_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      refresh_token: refreshToken,
      client_id: clientId(),
      client_secret: clientSecret(),
      grant_type: "refresh_token",
    }),
  });
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok || typeof data.access_token !== "string") {
    throw new Error("Could not refresh the Google Drive access token. Please reconnect Drive in Settings.");
  }
  return data.access_token as string;
}

/** Create the "RESCUE WORKSPACE 1122" root folder in one account's Drive. */
export async function createRootFolder(refreshToken: string): Promise<string> {
  const accessToken = await refreshAccessToken(refreshToken);
  const res = await fetch(`${DRIVE_API}/files?fields=id`, {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
    body: JSON.stringify({ name: "RESCUE WORKSPACE 1122", mimeType: "application/vnd.google-apps.folder" }),
  });
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok || typeof data.id !== "string") {
    throw new Error("Could not create the Drive folder for uploads.");
  }
  return data.id as string;
}

export class GoogleDriveProvider implements StorageProvider {
  readonly name = "google-drive";

  constructor(private account: DriveAccount) {}

  get accountId(): string {
    return this.account.id;
  }

  /** fetch() wrapper: adds this account's access token, refreshes once on 401. */
  private async driveFetch(path: string, init: RequestInit = {}): Promise<Response> {
    const token = await refreshAccessToken(this.account.refreshToken);
    const headers = new Headers(init.headers);
    headers.set("Authorization", `Bearer ${token}`);
    const url = path.startsWith("http") ? path : `${DRIVE_API}${path}`;
    let res = await fetch(url, { ...init, headers });
    if (res.status === 401) {
      const fresh = await refreshAccessToken(this.account.refreshToken);
      headers.set("Authorization", `Bearer ${fresh}`);
      res = await fetch(url, { ...init, headers });
    }
    return res;
  }

  private rootFolderId(): string | undefined {
    return this.account.rootFolderId ?? getServerEnv("GOOGLE_DRIVE_ROOT_FOLDER_ID") ?? undefined;
  }

  async upload(input: UploadInput): Promise<UploadResult> {
    const parents = input.parentFolderId ?? this.rootFolderId();
    const metadata: Record<string, unknown> = {
      name: input.filename,
      mimeType: input.mimeType,
    };
    if (parents) metadata.parents = [parents];
    // Multipart upload: metadata JSON part + file bytes part.
    const boundary = `rw1122-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    const metaPart = `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n`;
    const fileHeader = `--${boundary}\r\nContent-Type: ${input.mimeType}\r\n\r\n`;
    const footer = `\r\n--${boundary}--`;
    const enc = new TextEncoder();
    const body = new Uint8Array(
      enc.encode(metaPart).length + enc.encode(fileHeader).length + input.bytes.length + enc.encode(footer).length,
    );
    let offset = 0;
    for (const part of [enc.encode(metaPart), enc.encode(fileHeader), input.bytes, enc.encode(footer)]) {
      body.set(part, offset);
      offset += part.length;
    }
    const res = await this.driveFetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,size", {
      method: "POST",
      headers: { "Content-Type": `multipart/related; boundary=${boundary}` },
      body,
    });
    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok || typeof data.id !== "string") {
      throw new Error(`Upload to Google Drive failed (${res.status}): ${JSON.stringify(data).slice(0, 300)}`);
    }
    return {
      accountId: this.account.id,
      providerFileId: data.id as string,
      sizeBytes: typeof data.size === "string" ? Number(data.size) : input.bytes.length,
    };
  }

  /** Find (app-created) or create a folder by name under an optional parent. */
  async ensureFolder(name: string, parentId?: string): Promise<string> {
    const safe = name.replace(/'/g, "\\'");
    const q = parentId
      ? `name = '${safe}' and '${parentId}' in parents and mimeType = 'application/vnd.google-apps.folder' and trashed = false`
      : `name = '${safe}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`;
    const params = new URLSearchParams({ q, fields: "files(id,name)", pageSize: "10" });
    const listRes = await this.driveFetch(`/files?${params.toString()}`);
    const list = (await listRes.json().catch(() => ({}))) as { files?: { id: string }[] };
    if (listRes.ok && list.files && list.files.length > 0) return list.files[0].id;
    const body: Record<string, unknown> = {
      name,
      mimeType: "application/vnd.google-apps.folder",
    };
    if (parentId) body.parents = [parentId];
    const res = await this.driveFetch("/files?fields=id", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok || typeof data.id !== "string") {
      throw new Error(`Could not create the Drive folder (${res.status}): ${JSON.stringify(data).slice(0, 300)}`);
    }
    return data.id as string;
  }

  async getWebViewLink(fileId: string): Promise<string | null> {
    const res = await this.driveFetch(
      `/files/${encodeURIComponent(fileId)}?fields=webViewLink`,
    );
    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    return res.ok && typeof data.webViewLink === "string" ? data.webViewLink : null;
  }

  async download(providerFileId: string): Promise<{ bytes: Uint8Array; mimeType: string; filename: string }> {
    const metaRes = await this.driveFetch(`/files/${encodeURIComponent(providerFileId)}?fields=name,mimeType`);
    const meta = (await metaRes.json().catch(() => ({}))) as Record<string, unknown>;
    const res = await this.driveFetch(`/files/${encodeURIComponent(providerFileId)}?alt=media`);
    if (!res.ok) throw new Error("Could not download that file from Google Drive.");
    const buf = new Uint8Array(await res.arrayBuffer());
    return {
      bytes: buf,
      mimeType: (meta.mimeType as string) || "application/octet-stream",
      filename: (meta.name as string) || "file",
    };
  }

  async delete(providerFileId: string): Promise<void> {
    const res = await this.driveFetch(`/files/${encodeURIComponent(providerFileId)}`, { method: "DELETE" });
    if (!res.ok && res.status !== 404) {
      throw new Error("Could not delete that file from Google Drive.");
    }
  }

  async getQuota(): Promise<{ usedBytes: number; quotaBytes: number | null }> {
    const res = await this.driveFetch("/about?fields=storageQuota");
    const data = (await res.json().catch(() => ({}))) as {
      storageQuota?: { usage?: string; limit?: string };
    };
    if (!res.ok) throw new Error("Could not read Google Drive quota.");
    const usage = Number(data.storageQuota?.usage ?? 0);
    const limit = data.storageQuota?.limit ? Number(data.storageQuota.limit) : null;
    return { usedBytes: Number.isFinite(usage) ? usage : 0, quotaBytes: limit };
  }

  async list(folder?: string): Promise<StorageFile[]> {
    const parent = folder ?? this.rootFolderId();
    const q = parent
      ? `'${parent}' in parents and trashed = false`
      : "trashed = false";
    const params = new URLSearchParams({
      q,
      fields: "files(id,name,mimeType,size)",
      pageSize: "100",
    });
    const res = await this.driveFetch(`/files?${params.toString()}`);
    const data = (await res.json().catch(() => ({}))) as {
      files?: { id: string; name: string; mimeType: string; size?: string }[];
    };
    if (!res.ok) throw new Error("Could not list Google Drive files.");
    return (data.files ?? []).map((f) => ({
      id: f.id,
      name: f.name,
      mimeType: f.mimeType,
      sizeBytes: f.size ? Number(f.size) : 0,
    }));
  }
}

