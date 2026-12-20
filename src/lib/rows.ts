// RESCUE WORKSPACE 1122 — DB row (snake_case) <-> API (camelCase) mapping.
// Tags / mediaIds live in D1 as JSON text; they are parsed here on read.

import type {
  EmtActivity,
  EventItem,
  JournalEntry,
  MediaFile,
  SocialPost,
  TrainingSession,
} from "./types";
import { parseJsonArray, parseJsonNumberArray } from "./utils";

export interface JournalRow {
  id: number;
  date: string;
  time: string;
  title: string;
  description: string;
  category: string;
  location: string;
  tags: string;
  notes: string;
  media_ids: string;
  created_at: string;
  updated_at: string;
}

export function mapJournal(row: JournalRow): JournalEntry {
  return {
    id: row.id,
    date: row.date,
    time: row.time,
    title: row.title,
    description: row.description ?? "",
    category: row.category as JournalEntry["category"],
    location: row.location ?? "",
    tags: parseJsonArray(row.tags),
    notes: row.notes ?? "",
    mediaIds: parseJsonNumberArray(row.media_ids),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export interface TrainingRow {
  id: number;
  type: string;
  institution: string;
  training_date: string;
  location: string;
  participants: number;
  topic: string;
  instructor: string;
  feedback: string;
  achievements: string;
  media_ids: string;
  created_at: string;
  updated_at: string;
}

export function mapTraining(row: TrainingRow): TrainingSession {
  return {
    id: row.id,
    type: row.type as TrainingSession["type"],
    institution: row.institution,
    trainingDate: row.training_date,
    location: row.location ?? "",
    participants: row.participants ?? 0,
    topic: row.topic,
    instructor: row.instructor ?? "",
    feedback: row.feedback ?? "",
    achievements: row.achievements ?? "",
    mediaIds: parseJsonNumberArray(row.media_ids),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export interface EmtRow {
  id: number;
  activity_type: string;
  date: string;
  title: string;
  description: string;
  location: string;
  notes: string;
  media_ids: string;
  created_at: string;
  updated_at: string;
}

export function mapEmt(row: EmtRow): EmtActivity {
  return {
    id: row.id,
    activityType: row.activity_type as EmtActivity["activityType"],
    date: row.date,
    title: row.title,
    description: row.description ?? "",
    location: row.location ?? "",
    notes: row.notes ?? "",
    mediaIds: parseJsonNumberArray(row.media_ids),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export interface EventRow {
  id: number;
  title: string;
  event_date: string;
  location: string;
  description: string;
  category: string;
  media_ids: string;
  created_at: string;
  updated_at: string;
}

export function mapEvent(row: EventRow): EventItem {
  return {
    id: row.id,
    title: row.title,
    eventDate: row.event_date,
    location: row.location ?? "",
    description: row.description ?? "",
    category: row.category ?? "",
    mediaIds: parseJsonNumberArray(row.media_ids),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export interface MediaRow {
  id: number;
  drive_file_id: string | null;
  drive_account_id?: string | null;
  filename: string;
  mime_type: string;
  size_bytes: number;
  kind: string;
  folder: string;
  tags: string;
  journal_id: number | null;
  training_id: number | null;
  event_id: number | null;
  created_at: string;
}

export function mapMedia(row: MediaRow): MediaFile {
  return {
    id: row.id,
    driveFileId: row.drive_file_id ?? null,
    driveAccountId: row.drive_account_id ?? null,
    filename: row.filename,
    mimeType: row.mime_type,
    sizeBytes: row.size_bytes,
    kind: row.kind as MediaFile["kind"],
    folder: row.folder ?? "",
    tags: parseJsonArray(row.tags),
    journalId: row.journal_id ?? null,
    trainingId: row.training_id ?? null,
    eventId: row.event_id ?? null,
    createdAt: row.created_at,
  };
}

export interface SocialRow {
  id: number;
  platform: string;
  caption: string;
  hashtags: string;
  status: string;
  scheduled_for: string | null;
  media_ids: string;
  created_at: string;
  updated_at: string;
}

export function mapSocial(row: SocialRow): SocialPost {
  return {
    id: row.id,
    platform: row.platform as SocialPost["platform"],
    caption: row.caption,
    hashtags: parseJsonArray(row.hashtags),
    status: row.status as SocialPost["status"],
    scheduledFor: row.scheduled_for ?? null,
    mediaIds: parseJsonNumberArray(row.media_ids),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
