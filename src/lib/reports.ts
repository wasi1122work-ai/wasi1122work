// RESCUE WORKSPACE 1122 — weekly / monthly report aggregates from D1.

import { queryAll, queryOne } from "./db";
import { mapJournal, type JournalRow } from "./rows";
import { ApiError, isoWeekRange, monthKey, weekKey } from "./utils";

export interface ReportEntry {
  id: number;
  date: string;
  title: string;
  category: string;
}

export interface WeeklyReport {
  kind: "weekly";
  week: string;
  startDate: string;
  endDate: string;
  totalEntries: number;
  totalTrainings: number;
  totalParticipants: number;
  totalEmtActivities: number;
  trainingsByType: { type: string; count: number }[];
  topCategories: { category: string; count: number }[];
  achievements: string[];
  entries: ReportEntry[];
}

export interface MonthlyReport {
  kind: "monthly";
  month: string;
  totalEntries: number;
  totalTrainings: number;
  totalParticipants: number;
  totalEmtActivities: number;
  totalMedia: number;
  trainingsByType: { type: string; count: number }[];
  topCategories: { category: string; count: number }[];
  achievements: string[];
  entries: ReportEntry[];
}

type CountRow = { key: string; count: number };

async function groupCounts(
  sql: string,
  params: unknown[],
): Promise<{ key: string; count: number }[]> {
  const rows = await queryAll<CountRow>(sql, params);
  return rows.map((r) => ({ key: r.key, count: r.count }));
}

export async function buildWeeklyReport(week?: string): Promise<WeeklyReport> {
  const w = week ?? weekKey();
  const { start, end } = isoWeekRange(w);
  const [entriesCount, trainingsCount, participants, emtCount, byType, byCat, achRows, entryRows] =
    await Promise.all([
      queryOneCount("SELECT COUNT(*) AS c FROM journal_entries WHERE date >= ? AND date <= ?", [start, end]),
      queryOneCount("SELECT COUNT(*) AS c FROM training_sessions WHERE training_date >= ? AND training_date <= ?", [start, end]),
      queryOneCount("SELECT COALESCE(SUM(participants), 0) AS c FROM training_sessions WHERE training_date >= ? AND training_date <= ?", [start, end]),
      queryOneCount("SELECT COUNT(*) AS c FROM emt_activities WHERE date >= ? AND date <= ?", [start, end]),
      groupCounts(
        "SELECT type AS key, COUNT(*) AS count FROM training_sessions WHERE training_date >= ? AND training_date <= ? GROUP BY type ORDER BY count DESC",
        [start, end],
      ),
      groupCounts(
        "SELECT category AS key, COUNT(*) AS count FROM journal_entries WHERE date >= ? AND date <= ? GROUP BY category ORDER BY count DESC",
        [start, end],
      ),
      queryAll<{ achievements: string }>(
        "SELECT achievements FROM training_sessions WHERE training_date >= ? AND training_date <= ? AND achievements <> ''",
        [start, end],
      ),
      queryAll<JournalRow>(
        "SELECT * FROM journal_entries WHERE date >= ? AND date <= ? ORDER BY date ASC, time ASC",
        [start, end],
      ),
    ]);
  return {
    kind: "weekly",
    week: w,
    startDate: start,
    endDate: end,
    totalEntries: entriesCount,
    totalTrainings: trainingsCount,
    totalParticipants: participants,
    totalEmtActivities: emtCount,
    trainingsByType: byType.map((r) => ({ type: r.key, count: r.count })),
    topCategories: byCat.map((r) => ({ category: r.key, count: r.count })),
    achievements: achRows.map((r) => r.achievements).filter(Boolean),
    entries: entryRows.map((r) => {
      const j = mapJournal(r);
      return { id: j.id, date: j.date, title: j.title, category: j.category };
    }),
  };
}

export async function buildMonthlyReport(month?: string): Promise<MonthlyReport> {
  const m = month ?? monthKey();
  if (!/^\d{4}-\d{2}$/.test(m)) throw new ApiError(400, "Invalid month format. Use YYYY-MM.");
  const prefix = `${m}%`;
  const [entriesCount, trainingsCount, participants, emtCount, mediaCount, byType, byCat, achRows, entryRows] =
    await Promise.all([
      queryOneCount("SELECT COUNT(*) AS c FROM journal_entries WHERE date LIKE ?", [prefix]),
      queryOneCount("SELECT COUNT(*) AS c FROM training_sessions WHERE training_date LIKE ?", [prefix]),
      queryOneCount("SELECT COALESCE(SUM(participants), 0) AS c FROM training_sessions WHERE training_date LIKE ?", [prefix]),
      queryOneCount("SELECT COUNT(*) AS c FROM emt_activities WHERE date LIKE ?", [prefix]),
      queryOneCount("SELECT COUNT(*) AS c FROM media_files WHERE created_at LIKE ?", [`${m}%`]),
      groupCounts(
        "SELECT type AS key, COUNT(*) AS count FROM training_sessions WHERE training_date LIKE ? GROUP BY type ORDER BY count DESC",
        [prefix],
      ),
      groupCounts(
        "SELECT category AS key, COUNT(*) AS count FROM journal_entries WHERE date LIKE ? GROUP BY category ORDER BY count DESC",
        [prefix],
      ),
      queryAll<{ achievements: string }>(
        "SELECT achievements FROM training_sessions WHERE training_date LIKE ? AND achievements <> ''",
        [prefix],
      ),
      queryAll<JournalRow>(
        "SELECT * FROM journal_entries WHERE date LIKE ? ORDER BY date ASC, time ASC",
        [prefix],
      ),
    ]);
  return {
    kind: "monthly",
    month: m,
    totalEntries: entriesCount,
    totalTrainings: trainingsCount,
    totalParticipants: participants,
    totalEmtActivities: emtCount,
    totalMedia: mediaCount,
    trainingsByType: byType.map((r) => ({ type: r.key, count: r.count })),
    topCategories: byCat.map((r) => ({ category: r.key, count: r.count })),
    achievements: achRows.map((r) => r.achievements).filter(Boolean),
    entries: entryRows.map((r) => {
      const j = mapJournal(r);
      return { id: j.id, date: j.date, title: j.title, category: j.category };
    }),
  };
}

async function queryOneCount(sql: string, params: unknown[]): Promise<number> {
  const row = await queryOne<{ c: number }>(sql, params);
  return row ? Number(row.c) : 0;
}

/** Plain-text summary used by the AI local fallback. */
export function reportToText(report: WeeklyReport | MonthlyReport): string {
  const period =
    report.kind === "weekly"
      ? `Week ${report.week} (${report.startDate} to ${report.endDate})`
      : `Month ${report.month}`;
  const lines = [
    `Report — ${period}`,
    `Journal entries: ${report.totalEntries}`,
    `Training sessions: ${report.totalTrainings}`,
    `Participants trained: ${report.totalParticipants}`,
    `EMT activities: ${report.totalEmtActivities}`,
  ];
  if (report.kind === "monthly") lines.push(`Media files: ${report.totalMedia}`);
  if (report.trainingsByType.length > 0) {
    lines.push("Trainings by type:");
    for (const t of report.trainingsByType) lines.push(`  - ${t.type}: ${t.count}`);
  }
  if (report.topCategories.length > 0) {
    lines.push("Top categories:");
    for (const c of report.topCategories) lines.push(`  - ${c.category}: ${c.count}`);
  }
  if (report.achievements.length > 0) {
    lines.push("Achievements:");
    for (const a of report.achievements) lines.push(`  - ${a}`);
  }
  return lines.join("\n");
}

/** CSV download for a weekly or monthly report. */
export function toCSV(report: WeeklyReport | MonthlyReport): string {
  const esc = (v: string | number): string => {
    const s = String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const period =
    report.kind === "weekly"
      ? `${report.week} (${report.startDate} to ${report.endDate})`
      : report.month;
  const out: string[] = [];
  out.push(`Rescue Workspace 1122 — ${report.kind} report,${esc(period)}`);
  out.push("");
  out.push("Summary");
  out.push(`Journal entries,${report.totalEntries}`);
  out.push(`Training sessions,${report.totalTrainings}`);
  out.push(`Participants trained,${report.totalParticipants}`);
  out.push(`EMT activities,${report.totalEmtActivities}`);
  if (report.kind === "monthly") out.push(`Media files,${report.totalMedia}`);
  out.push("");
  out.push("Trainings by type");
  out.push("Type,Count");
  for (const t of report.trainingsByType) out.push(`${esc(t.type)},${t.count}`);
  out.push("");
  out.push("Top categories");
  out.push("Category,Count");
  for (const c of report.topCategories) out.push(`${esc(c.category)},${c.count}`);
  out.push("");
  out.push("Achievements");
  for (const a of report.achievements) out.push(esc(a));
  out.push("");
  out.push("Entries");
  out.push("Date,Title,Category");
  for (const e of report.entries) out.push(`${e.date},${esc(e.title)},${esc(e.category)}`);
  return out.join("\n");
}
