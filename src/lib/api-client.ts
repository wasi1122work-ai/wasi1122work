// RESCUE WORKSPACE 1122 — typed API client.
// Talks only to the /api/* routes. Never imports server-only code.
import type {
  BackupStatus,
  DashboardStats,
  DriveStatus,
  EmtActivity,
  EventItem,
  JournalEntry,
  MediaFile,
  SocialPost,
  TrainingSession,
} from "./types";

export type JournalInput = Omit<JournalEntry, "id" | "createdAt" | "updatedAt"> & {
  mediaIds?: number[];
};
export type TrainingInput = Omit<TrainingSession, "id" | "createdAt" | "updatedAt"> & {
  mediaIds?: number[];
};
export type EmtInput = Omit<EmtActivity, "id" | "createdAt" | "updatedAt"> & {
  mediaIds?: number[];
};
export type EventInput = Omit<EventItem, "id" | "createdAt" | "updatedAt"> & {
  mediaIds?: number[];
};
export type SocialInput = Omit<SocialPost, "id" | "createdAt" | "updatedAt">;

export interface ListResponse<T> {
  items: T[];
}

export interface AuthUser {
  id: number;
  username: string;
  role: string;
}

export interface AiAskResponse {
  answer: string;
  source: "ai" | "local";
}

export interface AiCaptionResponse {
  caption: string;
  hashtags: string[];
  source: "ai" | "local";
}

export interface MediaQuota {
  usedBytes: number;
  quotaBytes: number | null;
  driveConnected: boolean;
}

export interface ReportEntrySummary {
  id: number;
  date: string;
  title: string;
  category: string;
}

export interface ReportSummary {
  period: string;
  totalEntries: number;
  totalTrainings: number;
  totalParticipants: number;
  totalEmtActivities: number;
  totalEvents: number;
  totalMedia: number;
  byCategory: { category: string; count: number }[];
  byTrainingType: { type: string; count: number }[];
  achievements: string[];
  // Backend report entries are { id, date, title, category } only;
  // the backend returns no full trainings array.
  entries: ReportEntrySummary[];
  trainings: TrainingSession[];
}

async function req<T>(url: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      ...init,
      headers: {
        ...(init?.body instanceof FormData
          ? {}
          : { "Content-Type": "application/json" }),
        ...(init?.headers ?? {}),
      },
    });
  } catch {
    throw new Error("Network error — check your connection and try again.");
  }
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = (await res.json()) as { error?: string; message?: string };
      if (data.error) message = data.error;
      else if (data.message) message = data.message;
    } catch {
      // keep default message
    }
    if (res.status === 401) message = "Please log in to continue.";
    throw new Error(message);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

function qs(params: Record<string, string | undefined>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "") sp.set(k, v);
  }
  const s = sp.toString();
  return s ? `?${s}` : "";
}

// List endpoints return a bare JSON array (not { items: [...] }).
// Accept both shapes so the client keeps working either way.
async function listReq<T>(url: string): Promise<ListResponse<T>> {
  const raw = await req<unknown>(url);
  if (Array.isArray(raw)) return { items: raw as T[] };
  if (raw && typeof raw === "object" && Array.isArray((raw as { items?: unknown }).items)) {
    return { items: (raw as { items: T[] }).items };
  }
  return { items: [] };
}

// ---------- Auth ----------
export const getMe = () => req<{ user: AuthUser }>("/api/auth/me");
export const login = (username: string, password: string) =>
  req<{ user: AuthUser }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
export const logout = () => req<{ ok: boolean }>("/api/auth/logout", { method: "POST" });

// ---------- Stats ----------
export const getStats = () => req<DashboardStats>("/api/stats");

// ---------- Journal ----------
export const listJournal = (p?: { search?: string; category?: string; from?: string; to?: string }) =>
  listReq<JournalEntry>(`/api/journal${qs(p ?? {})}`);
export const createJournal = (d: JournalInput) =>
  req<JournalEntry>("/api/journal", { method: "POST", body: JSON.stringify(d) });
export const updateJournal = (id: number, d: Partial<JournalInput>) =>
  req<JournalEntry>(`/api/journal/${id}`, { method: "PATCH", body: JSON.stringify(d) });
export const deleteJournal = (id: number) =>
  req<{ ok: boolean }>(`/api/journal/${id}`, { method: "DELETE" });

// ---------- Training ----------
export const listTraining = (p?: { type?: string; search?: string }) =>
  listReq<TrainingSession>(`/api/training${qs(p ?? {})}`);
export const createTraining = (d: TrainingInput) =>
  req<TrainingSession>("/api/training", { method: "POST", body: JSON.stringify(d) });
export const updateTraining = (id: number, d: Partial<TrainingInput>) =>
  req<TrainingSession>(`/api/training/${id}`, { method: "PATCH", body: JSON.stringify(d) });
export const deleteTraining = (id: number) =>
  req<{ ok: boolean }>(`/api/training/${id}`, { method: "DELETE" });

// ---------- EMT ----------
export const listEmt = () => listReq<EmtActivity>("/api/emt");
export const createEmt = (d: EmtInput) =>
  req<EmtActivity>("/api/emt", { method: "POST", body: JSON.stringify(d) });
export const updateEmt = (id: number, d: Partial<EmtInput>) =>
  req<EmtActivity>(`/api/emt/${id}`, { method: "PATCH", body: JSON.stringify(d) });
export const deleteEmt = (id: number) =>
  req<{ ok: boolean }>(`/api/emt/${id}`, { method: "DELETE" });

// ---------- Events ----------
export const listEvents = () => listReq<EventItem>("/api/events");
export const createEvent = (d: EventInput) =>
  req<EventItem>("/api/events", { method: "POST", body: JSON.stringify(d) });
export const updateEvent = (id: number, d: Partial<EventInput>) =>
  req<EventItem>(`/api/events/${id}`, { method: "PATCH", body: JSON.stringify(d) });
export const deleteEvent = (id: number) =>
  req<{ ok: boolean }>(`/api/events/${id}`, { method: "DELETE" });

// ---------- Media ----------
export const listMedia = (p?: { kind?: string; folder?: string; search?: string; from?: string; to?: string }) =>
  listReq<MediaFile>(`/api/media${qs(p ?? {})}`);
export const mediaDownloadUrl = (id: number) => `/api/media/${id}`;
export async function uploadMedia(
  file: File,
  meta: { kind: string; folder?: string; tags?: string; journalId?: number; trainingId?: number; eventId?: number },
): Promise<MediaFile> {
  const fd = new FormData();
  fd.append("file", file);
  fd.append("kind", meta.kind);
  if (meta.folder) fd.append("folder", meta.folder);
  if (meta.tags) fd.append("tags", meta.tags);
  if (meta.journalId !== undefined) fd.append("journalId", String(meta.journalId));
  if (meta.trainingId !== undefined) fd.append("trainingId", String(meta.trainingId));
  if (meta.eventId !== undefined) fd.append("eventId", String(meta.eventId));
  return req<MediaFile>("/api/media/upload", { method: "POST", body: fd });
}
export const deleteMedia = (id: number) =>
  req<{ ok: boolean }>(`/api/media/${id}`, { method: "DELETE" });
export const getMediaQuota = () => req<MediaQuota>("/api/media/quota");

// ---------- Reports ----------
function num(v: unknown): number {
  return typeof v === "number" && Number.isFinite(v) ? v : 0;
}
function str(v: unknown, fallback = ""): string {
  return typeof v === "string" ? v : fallback;
}
function arr<T>(v: unknown): T[] {
  return Array.isArray(v) ? (v as T[]) : [];
}

export function normalizeReport(raw: unknown, period: string): ReportSummary {
  const r = (raw ?? {}) as Record<string, unknown>;
  const counts = (r.counts ?? {}) as Record<string, unknown>;
  return {
    period: str(r.period ?? r.week ?? r.month, period),
    totalEntries: num(r.totalEntries ?? r.entriesCount ?? counts.journal ?? counts.entries),
    totalTrainings: num(r.totalTrainings ?? r.trainingsCount ?? counts.training ?? counts.trainings),
    totalParticipants: num(r.totalParticipants ?? r.participants ?? counts.participants),
    totalEmtActivities: num(r.totalEmtActivities ?? r.emtCount ?? counts.emt),
    totalEvents: num(r.totalEvents ?? r.eventsCount ?? counts.events),
    totalMedia: num(r.totalMedia ?? r.mediaCount ?? counts.media),
    byCategory: arr<{ category: string; count: number }>(r.byCategory ?? r.topCategories),
    byTrainingType: arr<{ type: string; count: number }>(r.byTrainingType ?? r.trainingsByType),
    achievements: arr<string>(r.achievements),
    entries: arr<ReportEntrySummary>(r.entries),
    trainings: arr<TrainingSession>(r.trainings),
  };
}

export async function getWeeklyReport(week: string): Promise<ReportSummary> {
  const raw = await req<unknown>(`/api/reports/weekly?week=${encodeURIComponent(week)}`);
  return normalizeReport(raw, week);
}
export async function getMonthlyReport(month: string): Promise<ReportSummary> {
  const raw = await req<unknown>(`/api/reports/monthly?month=${encodeURIComponent(month)}`);
  return normalizeReport(raw, month);
}
export const weeklyCsvUrl = (week: string) =>
  `/api/reports/weekly?week=${encodeURIComponent(week)}&format=csv`;
export const monthlyCsvUrl = (month: string) =>
  `/api/reports/monthly?month=${encodeURIComponent(month)}&format=csv`;

// ---------- Social ----------
export const listSocial = () => listReq<SocialPost>("/api/social");
export const createSocial = (d: SocialInput) =>
  req<SocialPost>("/api/social", { method: "POST", body: JSON.stringify(d) });
export const updateSocial = (id: number, d: Partial<SocialInput>) =>
  req<SocialPost>(`/api/social/${id}`, { method: "PATCH", body: JSON.stringify(d) });
export const deleteSocial = (id: number) =>
  req<{ ok: boolean }>(`/api/social/${id}`, { method: "DELETE" });

// ---------- AI ----------
export const aiAsk = (question: string) =>
  req<AiAskResponse>("/api/ai/ask", { method: "POST", body: JSON.stringify({ question }) });
export const aiCaption = (d: { title: string; description: string; platform: string; category?: string }) =>
  req<AiCaptionResponse>("/api/ai/caption", { method: "POST", body: JSON.stringify(d) });

// ---------- Drive ----------
export const getDriveStatus = () => req<DriveStatus>("/api/drive/status");
export const getDriveAuthUrl = () => req<{ url: string }>("/api/drive/auth-url");
export const disconnectDrive = (accountId?: string) =>
  req<{ ok: boolean }>("/api/drive/disconnect", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(accountId ? { accountId } : {}),
  });

// ---------- Backup ----------
export const getBackupStatus = () => req<BackupStatus>("/api/backup/status");
export const backupExportUrl = "/api/backup/export";
export async function restoreBackup(file: File): Promise<{ ok: boolean; counts?: Record<string, number> }> {
  const fd = new FormData();
  fd.append("file", file);
  return req<{ ok: boolean; counts?: Record<string, number> }>("/api/backup/restore", {
    method: "POST",
    body: fd,
  });
}

// ---------- Helpers ----------
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let v = bytes;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i += 1;
  }
  return `${v >= 100 ? Math.round(v) : v.toFixed(1)} ${units[i]}`;
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function currentWeek(): string {
  const d = new Date();
  const day = (d.getDay() + 6) % 7; // Monday = 0
  const thursday = new Date(d);
  thursday.setDate(d.getDate() - day + 3);
  const firstThursday = new Date(thursday.getFullYear(), 0, 4);
  const fday = (firstThursday.getDay() + 6) % 7;
  firstThursday.setDate(firstThursday.getDate() - fday + 3);
  const week = 1 + Math.round((thursday.getTime() - firstThursday.getTime()) / (7 * 86400000));
  return `${thursday.getFullYear()}-W${String(week).padStart(2, "0")}`;
}

export function currentMonth(): string {
  return new Date().toISOString().slice(0, 7);
}
