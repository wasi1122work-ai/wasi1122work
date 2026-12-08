// RESCUE WORKSPACE 1122 — single-admin authentication.
//
// Passwords: WebCrypto PBKDF2, SHA-256, 100,000 iterations, per-user random
// salt. The users table stores password_hash + salt (base64), never plaintext.
// Sessions: random token stored in the sessions table, HMAC-signed
// (WebCrypto HMAC-SHA256 with SESSION_SECRET) in an httpOnly cookie
// "rw1122_session", 30-day expiry.
//
// FIRST RUN: if no user exists and ADMIN_USERNAME + ADMIN_PASSWORD env vars
// are set, the admin account is created on the first successful login
// attempt (username + password must match the env values). After that first
// login, REMOVE ADMIN_PASSWORD from the environment — the hashed password in
// D1 is the only credential from then on.

import { getServerEnv, queryAll, queryOne, run } from "./db";
import { ApiError, nowIso } from "./utils";
import { SESSION_COOKIE } from "./constants";

export { SESSION_COOKIE };
export const SESSION_MAX_AGE_SECONDS = 30 * 24 * 60 * 60; // 30 days

export interface SessionUser {
  id: number;
  username: string;
  role: string;
}

const PBKDF2_ITERATIONS = 100_000;
const KEY_LENGTH_BITS = 256;

function base64Encode(bytes: Uint8Array): string {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

function base64Decode(s: string): Uint8Array {
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function randomBytes(n: number): Uint8Array {
  const b = new Uint8Array(n);
  crypto.getRandomValues(b);
  return b;
}

function getSessionSecret(): string {
  const secret = getServerEnv("SESSION_SECRET");
  if (!secret) {
    throw new ApiError(
      500,
      "SESSION_SECRET is not configured. Set it in the environment and redeploy.",
    );
  }
  return secret;
}

/** PBKDF2-SHA256 hash. Returns { hash, salt } (both base64). */
export async function hashPassword(
  password: string,
  saltB64?: string,
): Promise<{ hash: string; salt: string }> {
  const salt = saltB64 ? base64Decode(saltB64) : randomBytes(16);
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: salt as BufferSource, iterations: PBKDF2_ITERATIONS, hash: "SHA-256" },
    keyMaterial,
    KEY_LENGTH_BITS,
  );
  return { hash: base64Encode(new Uint8Array(bits)), salt: base64Encode(salt) };
}

/** Constant-time-ish comparison of a password against a stored hash+salt. */
export async function verifyPassword(
  password: string,
  storedHash: string,
  storedSalt: string,
): Promise<boolean> {
  const { hash } = await hashPassword(password, storedSalt);
  if (hash.length !== storedHash.length) return false;
  let diff = 0;
  for (let i = 0; i < hash.length; i++) {
    diff |= hash.charCodeAt(i) ^ storedHash.charCodeAt(i);
  }
  return diff === 0;
}

async function hmacSign(secret: string, data: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data));
  return base64Encode(new Uint8Array(sig));
}

/** Create a session row and return the signed cookie value "token.signature". */
export async function createSession(userId: number): Promise<string> {
  const token = base64Encode(randomBytes(32)).replace(/[^A-Za-z0-9]/g, "").slice(0, 43);
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE_SECONDS * 1000).toISOString();
  await run(
    "INSERT INTO sessions (id, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)",
    [token, userId, expiresAt, nowIso()],
  );
  const sig = await hmacSign(getSessionSecret(), token);
  return `${token}.${sig}`;
}

/** Build the Set-Cookie header value for a session (or for clearing it). */
export function sessionCookieHeader(value: string, maxAge: number): string {
  const isProd =
    getServerEnv("NODE_ENV") === "production" ||
    getServerEnv("CF_PAGES") === "1";
  const parts = [
    `${SESSION_COOKIE}=${value}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${maxAge}`,
  ];
  if (isProd) parts.push("Secure");
  return parts.join("; ");
}

export function clearSessionCookieHeader(): string {
  return sessionCookieHeader("", 0);
}

interface SessionRow {
  id: string;
  user_id: number;
  expires_at: string;
}

/** Validate a cookie value and return the session user, or null. */
export async function getSessionUser(cookieValue: string | null | undefined): Promise<SessionUser | null> {
  if (!cookieValue) return null;
  const dot = cookieValue.lastIndexOf(".");
  if (dot <= 0) return null;
  const token = cookieValue.slice(0, dot);
  const sig = cookieValue.slice(dot + 1);
  let expected: string;
  try {
    expected = await hmacSign(getSessionSecret(), token);
  } catch {
    return null;
  }
  if (sig.length !== expected.length) return null;
  let diff = 0;
  for (let i = 0; i < sig.length; i++) diff |= sig.charCodeAt(i) ^ expected.charCodeAt(i);
  if (diff !== 0) return null;

  const row = await queryOne<SessionRow>("SELECT id, user_id, expires_at FROM sessions WHERE id = ?", [token]);
  if (!row) return null;
  if (new Date(row.expires_at).getTime() <= Date.now()) {
    await run("DELETE FROM sessions WHERE id = ?", [token]).catch(() => undefined);
    return null;
  }
  const user = await queryOne<{ id: number; username: string; role: string }>(
    "SELECT id, username, role FROM users WHERE id = ?",
    [row.user_id],
  );
  if (!user) return null;
  return { id: user.id, username: user.username, role: user.role ?? "admin" };
}

/** Read the session cookie from a Request and return the user, or null. */
export async function getSessionUserFromRequest(req: Request): Promise<SessionUser | null> {
  const cookie = req.headers.get("cookie") ?? "";
  const match = /(?:^|;\s*)rw1122_session=([^;]*)/.exec(cookie);
  return getSessionUser(match ? decodeURIComponent(match[1]) : null);
}

/** Require a logged-in user for an API route; throws ApiError(401) otherwise. */
export async function requireAuth(req: Request): Promise<SessionUser> {
  const user = await getSessionUserFromRequest(req);
  if (!user) throw new ApiError(401, "Not signed in. Please log in.");
  return user;
}

/** Delete a session row (logout). */
export async function deleteSession(cookieValue: string | null | undefined): Promise<void> {
  if (!cookieValue) return;
  const token = cookieValue.split(".")[0];
  if (token) await run("DELETE FROM sessions WHERE id = ?", [token]);
}

interface UserRow {
  id: number;
  username: string;
  password_hash: string;
  salt: string;
  role: string;
}

/**
 * Authenticate a username/password. Handles first-run admin creation:
 * if no user exists and the env ADMIN_USERNAME/ADMIN_PASSWORD match,
 * the admin is created in D1 (hashed) and returned.
 */
export async function authenticate(username: string, password: string): Promise<SessionUser> {
  const users = await queryAll<UserRow>("SELECT id, username, password_hash, salt, role FROM users LIMIT 10");
  if (users.length === 0) {
    const envUser = getServerEnv("ADMIN_USERNAME");
    const envPass = getServerEnv("ADMIN_PASSWORD");
    if (!envUser || !envPass) {
      throw new ApiError(
        401,
        "No admin account exists yet. Set ADMIN_USERNAME and ADMIN_PASSWORD in the environment, then log in once to create it.",
      );
    }
    if (username !== envUser || password !== envPass) {
      throw new ApiError(401, "Invalid username or password.");
    }
    const { hash, salt } = await hashPassword(password);
    const res = await run(
      "INSERT INTO users (username, password_hash, salt, role, created_at) VALUES (?, ?, ?, 'admin', ?)",
      [username, hash, salt, nowIso()],
    );
    return { id: res.lastRowId ?? 1, username, role: "admin" };
  }

  const user = users.find((u) => u.username === username);
  if (!user) throw new ApiError(401, "Invalid username or password.");
  const ok = await verifyPassword(password, user.password_hash, user.salt);
  if (!ok) throw new ApiError(401, "Invalid username or password.");
  return { id: user.id, username: user.username, role: user.role ?? "admin" };
}
