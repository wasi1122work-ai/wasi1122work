// CPR certificates — private storage, public exact-match search only.
// PDFs + hashed identifiers live in D1 (never in the public repo).
// A search returns ONLY the one matching person + a short-lived signed
// download token. There is no list endpoint.
import { getServerEnv, queryAll, queryOne, run } from "./db";
import { ApiError } from "./utils";

export interface CertificateRow {
  id: string;
  name: string;
  name_norm: string;
  institute: string;
  cnic_hash: string;
  phone_hash: string | null;
  email_hash: string | null;
  filename: string;
  pdf_base64: string;
  drive_file_id: string | null;
  drive_link: string | null;
  created_at: string;
}

let tableReady = false;
export async function ensureCertificatesTable(): Promise<void> {
  if (tableReady) return;
  await run(`CREATE TABLE IF NOT EXISTS certificates (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    name_norm TEXT NOT NULL,
    institute TEXT NOT NULL,
    cnic_hash TEXT NOT NULL UNIQUE,
    phone_hash TEXT,
    email_hash TEXT,
    filename TEXT NOT NULL,
    pdf_base64 TEXT NOT NULL,
    drive_file_id TEXT,
    drive_link TEXT,
    created_at TEXT NOT NULL
  )`);
  await run("CREATE INDEX IF NOT EXISTS idx_cert_name ON certificates(name_norm)");
  await run("CREATE INDEX IF NOT EXISTS idx_cert_phone ON certificates(phone_hash)");
  await run("CREATE INDEX IF NOT EXISTS idx_cert_email ON certificates(email_hash)");
  tableReady = true;
}

export function normalizeName(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().replace(/\s+/g, " ");
}
export function digits(s: string): string {
  return s.replace(/\D/g, "");
}
/** Canonical phone: last 10 digits (03xx / +92 3xx both map the same). */
export function normalizePhone(s: string): string {
  const d = digits(s);
  return d.length > 10 ? d.slice(-10) : d;
}
export function normalizeEmail(s: string): string {
  return s.trim().toLowerCase();
}

function secret(): string {
  const v = getServerEnv("CERT_SEARCH_SECRET") ?? getServerEnv("SESSION_SECRET");
  if (!v) throw new ApiError(500, "Certificate search is not configured.");
  return v;
}

function b64url(bytes: Uint8Array): string {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function hmac(data: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data));
  return b64url(new Uint8Array(sig));
}

/** Salted hash of an identifier; raw CNIC/phone/email are never stored. */
export async function hashIdentifier(kind: string, value: string): Promise<string> {
  return hmac(`cert:${kind}:${value}`);
}

export async function makeDownloadToken(id: string): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + 10 * 60;
  const payload = `${id}.${exp}`;
  return `${payload}.${await hmac(`dl:${payload}`)}`;
}

export async function verifyDownloadToken(token: string): Promise<string | null> {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [id, expStr, sig] = parts;
  if (Number(expStr) < Math.floor(Date.now() / 1000)) return null;
  const expected = await hmac(`dl:${id}.${expStr}`);
  if (sig.length !== expected.length) return null;
  let diff = 0;
  for (let i = 0; i < sig.length; i++) diff |= sig.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0 ? id : null;
}

export type SearchResult =
  | { found: true; name: string; institute: string; token: string }
  | { found: false; reason: "not_found" | "multiple" | "invalid" };

export async function searchCertificate(rawQuery: string): Promise<SearchResult> {
  await ensureCertificatesTable();
  const q = rawQuery.trim();
  if (q.length < 3 || q.length > 120) return { found: false, reason: "invalid" };

  let rows: CertificateRow[] = [];
  if (q.includes("@")) {
    const h = await hashIdentifier("email", normalizeEmail(q));
    rows = await queryAll<CertificateRow>("SELECT * FROM certificates WHERE email_hash = ?", [h]);
  } else if (digits(q).length >= 10 && /^[+\d][\d\s-]*$/.test(q)) {
    const d = digits(q);
    if (d.length === 13) {
      const h = await hashIdentifier("cnic", d);
      rows = await queryAll<CertificateRow>("SELECT * FROM certificates WHERE cnic_hash = ?", [h]);
    } else {
      const h = await hashIdentifier("phone", normalizePhone(q));
      rows = await queryAll<CertificateRow>("SELECT * FROM certificates WHERE phone_hash = ?", [h]);
    }
  } else {
    rows = await queryAll<CertificateRow>(
      "SELECT * FROM certificates WHERE name_norm = ?",
      [normalizeName(q)],
    );
  }

  if (rows.length === 0) return { found: false, reason: "not_found" };
  // Same name / shared phone or email: never list people — ask for CNIC.
  if (rows.length > 1) return { found: false, reason: "multiple" };
  const row = rows[0];
  return {
    found: true,
    name: row.name,
    // Public display is always Rescue 1122 Minchinabad; the private
    // institute name stays internal (Drive folders only), never shown.
    institute: "Rescue 1122 Minchinabad",
    token: await makeDownloadToken(row.id),
  };
}

export async function getCertificateById(id: string): Promise<CertificateRow | null> {
  await ensureCertificatesTable();
  return queryOne<CertificateRow>("SELECT * FROM certificates WHERE id = ?", [id]);
}

export function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
export function bytesToBase64(bytes: Uint8Array): string {
  let bin = "";
  const CHUNK = 0x8000;
  for (let i = 0; i < bytes.length; i += CHUNK) {
    bin += String.fromCharCode(...bytes.subarray(i, i + CHUNK));
  }
  return btoa(bin);
}
