// RESCUE WORKSPACE 1122 — D1 database access.
//
// NOTE on the Cloudflare binding: @cloudflare/next-on-pages 1.13.16 exports
// `getRequestContext` (the `getCloudflareContext` name used in newer versions
// does not exist in this pinned version). We use getRequestContext().env.DB.
// In plain `next dev` (no Pages runtime) getRequestContext throws, and getDb()
// converts that into a clear, actionable error instead of a crash.

import { getRequestContext } from "@cloudflare/next-on-pages";

// Minimal structural types for the Cloudflare D1 API. These match the real
// D1Database shape, so the bound object can be used without the
// @cloudflare/workers-types package.
export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(colName?: string): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{
    results: T[];
    success: boolean;
    meta?: unknown;
  }>;
  run(): Promise<{
    success: boolean;
    meta?: { last_row_id?: number; changes?: number };
  }>;
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch<T = unknown>(statements: D1PreparedStatement[]): Promise<T[]>;
  exec(query: string): Promise<{ count: number; duration: number }>;
}

export interface CloudflareBindings {
  DB?: D1Database;
  [key: string]: unknown;
}

/** Read a server-side env var: Cloudflare Pages binding first, then Node. */
export function getServerEnv(name: string): string | undefined {
  try {
    const env = getRequestContext().env as Record<string, unknown>;
    const v = env[name];
    if (typeof v === "string" && v.length > 0) return v;
  } catch {
    // Not running under Pages (plain next dev) — fall through to process.env.
  }
  if (typeof process !== "undefined" && process.env) {
    const v = process.env[name];
    if (v && v.length > 0) return v;
  }
  return undefined;
}

/** The bound D1 database. Throws a clear error when it is not available. */
export function getDb(): D1Database {
  let db: D1Database | undefined;
  try {
    const env = getRequestContext().env as unknown as CloudflareBindings;
    db = env.DB;
  } catch {
    db = undefined;
  }
  if (!db) {
    throw new Error(
      "D1 is not available in plain next dev — run npm run pages:dev",
    );
  }
  return db;
}

export async function queryAll<T>(sql: string, params: unknown[] = []): Promise<T[]> {
  const db = getDb();
  const res = await db.prepare(sql).bind(...params).all<T>();
  return res.results ?? [];
}

export async function queryOne<T>(sql: string, params: unknown[] = []): Promise<T | null> {
  const db = getDb();
  return db.prepare(sql).bind(...params).first<T>();
}

export async function run(
  sql: string,
  params: unknown[] = [],
): Promise<{ lastRowId: number | null; changes: number }> {
  const db = getDb();
  const res = await db.prepare(sql).bind(...params).run();
  return {
    lastRowId: res.meta?.last_row_id ?? null,
    changes: res.meta?.changes ?? 0,
  };
}

/** Run a list of prepared statements as one batch (used for restore). */
export async function batchRun(statements: { sql: string; params: unknown[] }[]): Promise<void> {
  const db = getDb();
  const prepared = statements.map((s) => db.prepare(s.sql).bind(...s.params));
  // D1 batch is limited in practice; chunk to stay well under limits.
  const CHUNK = 100;
  for (let i = 0; i < prepared.length; i += CHUNK) {
    await db.batch(prepared.slice(i, i + CHUNK));
  }
}

// ---- settings table helpers (key/value store) ----

export async function getSetting(key: string): Promise<string | null> {
  const row = await queryOne<{ value: string }>(
    "SELECT value FROM settings WHERE key = ?",
    [key],
  );
  return row ? row.value : null;
}

export async function setSetting(key: string, value: string): Promise<void> {
  await run(
    `INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
    [key, value, new Date().toISOString()],
  );
}

export async function deleteSetting(key: string): Promise<void> {
  await run("DELETE FROM settings WHERE key = ?", [key]);
}
