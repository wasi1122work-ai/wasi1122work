// RESCUE WORKSPACE 1122 — AI assistant (optional external AI + local fallback).
//
// If AI_API_KEY + AI_API_BASE_URL are set, questions/captions go to an
// OpenAI-compatible /chat/completions endpoint (model from AI_MODEL or
// "gpt-4o-mini"). Otherwise the LOCAL fallback answers — it never fails:
// it computes real aggregates from D1 (today's entries, this month's
// trainings, CPR sessions, weekly/monthly report text, achievements,
// best-photo suggestions by recency/category) and builds captions from
// templates + the entry's own title/description.
// Every result reports its source: "ai" | "local".

import { getServerEnv, queryAll, queryOne } from "./db";
import { buildMonthlyReport, buildWeeklyReport, reportToText } from "./reports";
import { monthKey, today, weekKey } from "./utils";

export type AiSource = "ai" | "local";

export interface AskResult {
  answer: string;
  source: AiSource;
}

export interface CaptionInput {
  title: string;
  description?: string;
  platform?: string;
  category?: string;
}

export interface CaptionResult {
  caption: string;
  hashtags: string[];
  source: AiSource;
}

interface ChatMessage {
  role: "system" | "user";
  content: string;
}

async function callExternalAI(messages: ChatMessage[]): Promise<string | null> {
  const apiKey = getServerEnv("AI_API_KEY");
  const baseUrl = getServerEnv("AI_API_BASE_URL");
  if (!apiKey || !baseUrl) return null;
  const model = getServerEnv("AI_MODEL") || "gpt-4o-mini";
  const url = `${baseUrl.replace(/\/$/, "")}/chat/completions`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({ model, messages, temperature: 0.7 }),
  });
  if (!res.ok) return null;
  const data = (await res.json().catch(() => null)) as {
    choices?: { message?: { content?: string } }[];
  } | null;
  const content = data?.choices?.[0]?.message?.content;
  return typeof content === "string" && content.trim() ? content.trim() : null;
}

// ---------- local fallback: real aggregates from D1 ----------

async function localContextSummary(): Promise<string> {
  const t = today();
  const m = monthKey();
  const [todayRows, monthTrainings, cprRows, totals] = await Promise.all([
    queryAll<{ title: string; category: string; time: string }>(
      "SELECT title, category, time FROM journal_entries WHERE date = ? ORDER BY time ASC",
      [t],
    ),
    queryAll<{ type: string; topic: string; participants: number; training_date: string }>(
      "SELECT type, topic, participants, training_date FROM training_sessions WHERE training_date LIKE ? ORDER BY training_date DESC",
      [`${m}%`],
    ),
    queryAll<{ topic: string; institution: string; training_date: string; participants: number }>(
      "SELECT topic, institution, training_date, participants FROM training_sessions WHERE type = 'CPR' ORDER BY training_date DESC LIMIT 10",
      [],
    ),
    queryOne<{ j: number; tr: number; e: number; p: number }>(
      "SELECT (SELECT COUNT(*) FROM journal_entries) AS j, (SELECT COUNT(*) FROM training_sessions) AS tr, (SELECT COUNT(*) FROM emt_activities) AS e, (SELECT COALESCE(SUM(participants),0) FROM training_sessions) AS p",
      [],
    ),
  ]);
  const lines = [
    `Today (${t}): ${todayRows.length} journal ${todayRows.length === 1 ? "entry" : "entries"}.`,
  ];
  for (const r of todayRows) lines.push(`  - ${r.time} ${r.title} (${r.category})`);
  lines.push(`This month: ${monthTrainings.length} training sessions.`);
  const participants = monthTrainings.reduce((s, r) => s + (r.participants ?? 0), 0);
  lines.push(`Participants trained this month: ${participants}.`);
  lines.push(`CPR sessions on record: ${cprRows.length} (latest 10 shown).`);
  for (const r of cprRows) {
    lines.push(`  - ${r.training_date}: ${r.topic} at ${r.institution} (${r.participants} participants)`);
  }
  if (totals) {
    lines.push(
      `All time: ${totals.j} journal entries, ${totals.tr} training sessions, ${totals.e} EMT activities, ${totals.p} participants trained.`,
    );
  }
  return lines.join("\n");
}

async function localAnswer(question: string): Promise<string> {
  const q = question.toLowerCase();
  try {
    if (q.includes("today") || q.includes("aaj")) {
      const rows = await queryAll<{ title: string; category: string; time: string }>(
        "SELECT title, category, time FROM journal_entries WHERE date = ? ORDER BY time ASC",
        [today()],
      );
      if (rows.length === 0) return `No journal entries recorded for today (${today()}) yet.`;
      return `Today (${today()}) you recorded ${rows.length} ${rows.length === 1 ? "entry" : "entries"}:\n` +
        rows.map((r) => `- ${r.time} — ${r.title} (${r.category})`).join("\n");
    }
    if (q.includes("week")) {
      return reportToText(await buildWeeklyReport(weekKey()));
    }
    if (q.includes("month")) {
      return reportToText(await buildMonthlyReport(monthKey()));
    }
    if (q.includes("cpr")) {
      const rows = await queryAll<{ topic: string; institution: string; training_date: string; participants: number }>(
        "SELECT topic, institution, training_date, participants FROM training_sessions WHERE type = 'CPR' ORDER BY training_date DESC LIMIT 10",
        [],
      );
      if (rows.length === 0) return "No CPR training sessions recorded yet.";
      const total = rows.reduce((s, r) => s + (r.participants ?? 0), 0);
      return `Latest CPR sessions (${rows.length} shown, ${total} participants in these):\n` +
        rows.map((r) => `- ${r.training_date}: ${r.topic} at ${r.institution} (${r.participants} participants)`).join("\n");
    }
    if (q.includes("training")) {
      const rows = await queryAll<{ type: string; topic: string; training_date: string; participants: number }>(
        "SELECT type, topic, training_date, participants FROM training_sessions ORDER BY training_date DESC LIMIT 10",
        [],
      );
      if (rows.length === 0) return "No training sessions recorded yet.";
      return "Latest training sessions:\n" +
        rows.map((r) => `- ${r.training_date}: ${r.type} — ${r.topic} (${r.participants} participants)`).join("\n");
    }
    if (q.includes("achievement")) {
      const rows = await queryAll<{ achievements: string; topic: string; training_date: string }>(
        "SELECT achievements, topic, training_date FROM training_sessions WHERE achievements <> '' ORDER BY training_date DESC LIMIT 10",
        [],
      );
      if (rows.length === 0) return "No achievements recorded yet. Add achievements to a training session and they will show up here.";
      return "Recent achievements:\n" + rows.map((r) => `- ${r.training_date} (${r.topic}): ${r.achievements}`).join("\n");
    }
    if (q.includes("photo") || q.includes("best")) {
      const rows = await queryAll<{ filename: string; kind: string; folder: string; created_at: string }>(
        "SELECT filename, kind, folder, created_at FROM media_files ORDER BY created_at DESC LIMIT 8",
        [],
      );
      if (rows.length === 0) return "No photos uploaded yet, so there is nothing to suggest. Upload some work photos first.";
      return "Your most recent photos (best candidates for a post — newest first):\n" +
        rows.map((r) => `- ${r.filename} (${r.kind}${r.folder ? `, ${r.folder}` : ""}, ${r.created_at.slice(0, 10)})`).join("\n");
    }
    return await localContextSummary();
  } catch (err) {
    // The local fallback must never fail the request.
    console.error("[ai local]", err);
    return "I could not read your workspace data right now. Your entries, trainings and reports are still safe in the app — please try again in a moment.";
  }
}

export async function askAI(question: string): Promise<AskResult> {
  const context = await localContextSummary().catch(() => "");
  const external = await callExternalAI([
    {
      role: "system",
      content:
        "You are the assistant inside RESCUE WORKSPACE 1122, a work journal for Waseem Akram, an EMT and Community Instructor at Rescue 1122 Minchinabad (Pakistan). Answer briefly and practically, in the user's language (English or Roman Urdu). Use the workspace summary below as your facts; do not invent entries, dates or numbers. Never include patient-identifying information.",
    },
    { role: "user", content: `Workspace summary:\n${context}\n\nQuestion: ${question}` },
  ]).catch(() => null);
  if (external) return { answer: external, source: "ai" };
  return { answer: await localAnswer(question), source: "local" };
}

// ---------- captions ----------

const CATEGORY_HASHTAGS: Record<string, string[]> = {
  CPR: ["CPR", "LifeSaver", "PAKLIFESAVER"],
  "First Aid": ["FirstAid", "BePrepared"],
  "Fire Safety": ["FireSafety", "StaySafe"],
  "Road Safety": ["RoadSafety", "DriveSafe"],
  Training: ["Training", "Rescue1122"],
  Awareness: ["Awareness", "Community"],
  Duty: ["Rescue1122", "OnDuty"],
  Operation: ["Rescue1122", "EmergencyResponse"],
  Community: ["Community", "Minchinabad"],
  Other: ["Rescue1122"],
};

function localCaption(input: CaptionInput): CaptionResult {
  const cat = input.category ?? "Community";
  const baseTags = CATEGORY_HASHTAGS[cat] ?? ["Rescue1122"];
  const platformTags =
    input.platform === "Instagram"
      ? ["Rescue1122", "Minchinabad"]
      : input.platform === "TikTok"
        ? ["Rescue1122", "Pakistan"]
        : [];
  const hashtags = Array.from(new Set([...baseTags, ...platformTags, "Rescue1122"]));
  const desc = (input.description ?? "").trim();
  const caption = desc
    ? `${input.title}\n\n${desc}\n\n— Waseem Akram, Community Instructor & EMT, Rescue 1122 Minchinabad`
    : `${input.title}\n\n— Waseem Akram, Community Instructor & EMT, Rescue 1122 Minchinabad`;
  return { caption, hashtags, source: "local" };
}

export async function generateCaption(input: CaptionInput): Promise<CaptionResult> {
  const external = await callExternalAI([
    {
      role: "system",
      content:
        "Write one short, warm social-media caption (2-4 lines) for a Rescue 1122 community instructor's work post, plus 5-8 hashtags. Reply with the caption first, then a line starting with HASHTAGS: followed by comma-separated hashtags (without #). Keep it in the user's language.",
    },
    {
      role: "user",
      content: `Title: ${input.title}\nDescription: ${input.description ?? ""}\nCategory: ${input.category ?? ""}\nPlatform: ${input.platform ?? ""}`,
    },
  ]).catch(() => null);
  if (external) {
    const [captionPart, tagsPart] = external.split(/HASHTAGS:/i);
    const caption = (captionPart ?? external).trim();
    const hashtags = tagsPart
      ? tagsPart.split(/[,\n]/).map((t) => t.trim().replace(/^#/, "")).filter(Boolean)
      : [];
    return {
      caption: caption || external,
      hashtags: hashtags.length > 0 ? hashtags : localCaption(input).hashtags,
      source: "ai",
    };
  }
  return localCaption(input);
}
