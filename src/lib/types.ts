// RESCUE WORKSPACE 1122 — shared types.
// Single source of truth used by the frontend pages and the API routes.
// Do not change field names without updating both sides.

export type JournalCategory =
  | "Duty"
  | "Training"
  | "CPR"
  | "First Aid"
  | "Fire Safety"
  | "Road Safety"
  | "Awareness"
  | "Operation"
  | "Community"
  | "Other";

export type TrainingType =
  | "CPR"
  | "Basic Life Support"
  | "First Aid"
  | "Fire Safety"
  | "Fire Extinguisher Demonstration"
  | "School Safety"
  | "College Awareness"
  | "Road Safety"
  | "Disaster Preparedness"
  | "Community Awareness";

export type EmtActivityType =
  | "Ambulance Duty"
  | "Medical Response Training"
  | "Practical Demonstration"
  | "Equipment Inspection"
  | "Professional Development"
  | "Emergency Preparedness"
  | "Skills Development";

export type MediaKind = "photo" | "video" | "document";
export type WorkStatus = "draft" | "ready" | "posted";
export type SocialPlatform = "Facebook" | "Instagram" | "TikTok" | "YouTube";

export interface JournalEntry {
  id: number;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  title: string;
  description: string;
  category: JournalCategory;
  location: string;
  tags: string[];
  notes: string;
  mediaIds: number[];
  createdAt: string;
  updatedAt: string;
}

export interface TrainingSession {
  id: number;
  type: TrainingType;
  institution: string;
  trainingDate: string; // YYYY-MM-DD
  location: string;
  participants: number;
  topic: string;
  instructor: string;
  feedback: string;
  achievements: string;
  mediaIds: number[];
  createdAt: string;
  updatedAt: string;
}

export interface EmtActivity {
  id: number;
  activityType: EmtActivityType;
  date: string; // YYYY-MM-DD
  title: string;
  description: string;
  location: string;
  notes: string;
  mediaIds: number[];
  createdAt: string;
  updatedAt: string;
}

export interface EventItem {
  id: number;
  title: string;
  eventDate: string; // YYYY-MM-DD
  location: string;
  description: string;
  category: string;
  mediaIds: number[];
  createdAt: string;
  updatedAt: string;
}

export interface MediaFile {
  id: number;
  driveFileId: string | null;
  /** Which connected Drive account holds the file (null = legacy/first). */
  driveAccountId: string | null;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  kind: MediaKind;
  folder: string;
  tags: string[];
  journalId: number | null;
  trainingId: number | null;
  eventId: number | null;
  createdAt: string;
}

export interface SocialPost {
  id: number;
  platform: SocialPlatform;
  caption: string;
  hashtags: string[];
  status: WorkStatus;
  scheduledFor: string | null; // ISO datetime or null
  mediaIds: number[];
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalJournalEntries: number;
  entriesThisMonth: number;
  totalTrainingSessions: number;
  trainingThisMonth: number;
  totalParticipants: number;
  totalEmtActivities: number;
  totalMedia: number;
  totalPhotos: number;
  totalVideos: number;
  totalDocuments: number;
  storageUsedBytes: number;
  storageQuotaBytes: number | null;
  driveConnected: boolean;
  byCategory: { category: string; count: number }[];
  byTrainingType: { type: string; count: number }[];
  recentEntries: JournalEntry[];
  upcomingEvents: EventItem[];
}

export interface DriveAccountStatus {
  id: string;
  email: string | null;
  quotaUsedBytes: number | null;
  quotaTotalBytes: number | null;
  rootFolderId: string | null;
  connectedAt: string;
}

export interface DriveStatus {
  connected: boolean;
  /** First connected account's email (kept for older UI). */
  email: string | null;
  /** Combined quota across all connected accounts. */
  quotaUsedBytes: number | null;
  quotaTotalBytes: number | null;
  rootFolderId: string | null;
  accounts: DriveAccountStatus[];
}

export interface BackupStatus {
  lastBackupAt: string | null;
  totalRecords: number;
  driveConnected: boolean;
  storageUsedBytes: number;
  storageQuotaBytes: number | null;
}
