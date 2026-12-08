// RESCUE WORKSPACE 1122 — shared utilities (dates, JSON guards, errors).

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** JSON error response, e.g. { error: "message" }. */
export function jsonError(status: number, message: string): Response {
  return Response.json({ error: message }, { status });
}

/** Convert any thrown error into a safe JSON response (never leaks internals). */
export function toErrorResponse(err: unknown): Response {
  if (err instanceof ApiError) return jsonError(err.status, err.message);
  if (err instanceof Error) {
    // D1-missing case: surface the clear message, everything else stays generic.
    if (err.message.includes("D1 is not available")) {
      return jsonError(503, err.message);
    }
    console.error("[api]", err);
    return jsonError(500, "Something went wrong. Please try again.");
  }
  console.error("[api]", err);
  return jsonError(500, "Something went wrong. Please try again.");
}

export function jsonOk<T>(data: T, status = 200): Response {
  return Response.json(data, { status });
}

/** Today's date in Asia/Karachi as YYYY-MM-DD. */
export function today(): string {
  return toDateString(new Date());
}

export function toDateString(d: Date): string {
  // Use the user's timezone (Asia/Karachi) so "today" matches Wasi's day.
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Karachi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/** "YYYY-MM" for a date string (defaults to today). */
export function monthKey(dateStr?: string): string {
  return (dateStr ?? today()).slice(0, 7);
}

/** ISO week key "YYYY-Www" for a date string (defaults to today). */
export function weekKey(dateStr?: string): string {
  const d = dateStr ? new Date(`${dateStr}T00:00:00Z`) : new Date();
  // ISO week algorithm (Thursday rule).
  const target = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const day = (target.getUTCDay() + 6) % 7; // Mon=0
  target.setUTCDate(target.getUTCDate() - day + 3);
  const firstThursday = new Date(Date.UTC(target.getUTCFullYear(), 0, 4));
  const firstDay = (firstThursday.getUTCDay() + 6) % 7;
  firstThursday.setUTCDate(firstThursday.getUTCDate() - firstDay + 3);
  const week = 1 + Math.round((target.getTime() - firstThursday.getTime()) / (7 * 24 * 3600 * 1000));
  return `${target.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}

/** Monday..Sunday date range (YYYY-MM-DD) for an ISO week key "YYYY-Www". */
export function isoWeekRange(week: string): { start: string; end: string } {
  const m = /^(\d{4})-W(\d{2})$/.exec(week);
  if (!m) throw new ApiError(400, "Invalid week format. Use YYYY-Www, e.g. 2026-W50.");
  const year = Number(m[1]);
  const weekNum = Number(m[2]);
  if (weekNum < 1 || weekNum > 53) throw new ApiError(400, "Invalid week number.");
  // Jan 4 is always in ISO week 1.
  const jan4 = new Date(Date.UTC(year, 0, 4));
  const jan4Day = (jan4.getUTCDay() + 6) % 7;
  const mondayW1 = new Date(jan4);
  mondayW1.setUTCDate(jan4.getUTCDate() - jan4Day);
  const start = new Date(mondayW1);
  start.setUTCDate(mondayW1.getUTCDate() + (weekNum - 1) * 7);
  const end = new Date(start);
  end.setUTCDate(start.getUTCDate() + 6);
  const fmt = (d: Date) => d.toISOString().slice(0, 10);
  return { start: fmt(start), end: fmt(end) };
}

/** Parse a JSON text column into an array; returns [] on bad/missing input. */
export function parseJsonArray<T = string>(value: string | null | undefined): T[] {
  if (!value) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export function parseJsonNumberArray(value: string | null | undefined): number[] {
  return parseJsonArray<unknown>(value)
    .map((v) => Number(v))
    .filter((n) => Number.isFinite(n));
}

export function stringifyJson(value: unknown): string {
  return JSON.stringify(value ?? []);
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let i = 0;
  let n = bytes;
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024;
    i++;
  }
  return `${n >= 100 || i === 0 ? Math.round(n) : n.toFixed(1)} ${units[i]}`;
}

export function isValidDateString(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

export function nowIso(): string {
  return new Date().toISOString();
}
