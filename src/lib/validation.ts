// RESCUE WORKSPACE 1122 — zod schemas for every API request body.
// NOTE: EMT endpoints deliberately accept NO patient-identifying fields
// (no patient name / CNIC / phone). Never add them.

import { z } from "zod";

const dateStr = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD");
const timeStr = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Time must be HH:MM");
const tagsSchema = z.array(z.string().max(60)).max(30).default([]);
const mediaIdsSchema = z.array(z.number().int().positive()).max(100).default([]);
const optionalText = z.string().max(5000).default("");

export const journalCategorySchema = z.enum([
  "Duty",
  "Training",
  "CPR",
  "First Aid",
  "Fire Safety",
  "Road Safety",
  "Awareness",
  "Operation",
  "Community",
  "Other",
]);

export const trainingTypeSchema = z.enum([
  "CPR",
  "Basic Life Support",
  "First Aid",
  "Fire Safety",
  "Fire Extinguisher Demonstration",
  "School Safety",
  "College Awareness",
  "Road Safety",
  "Disaster Preparedness",
  "Community Awareness",
]);

export const emtActivityTypeSchema = z.enum([
  "Ambulance Duty",
  "Medical Response Training",
  "Practical Demonstration",
  "Equipment Inspection",
  "Professional Development",
  "Emergency Preparedness",
  "Skills Development",
]);

export const mediaKindSchema = z.enum(["photo", "video", "document"]);
export const socialPlatformSchema = z.enum(["Facebook", "Instagram", "TikTok", "YouTube"]);
export const workStatusSchema = z.enum(["draft", "ready", "posted"]);

export const journalCreateSchema = z.object({
  date: dateStr,
  time: timeStr,
  title: z.string().min(1, "Title is required").max(300),
  description: optionalText,
  category: journalCategorySchema,
  location: z.string().max(300).default(""),
  tags: tagsSchema,
  notes: optionalText,
  mediaIds: mediaIdsSchema,
});
export const journalUpdateSchema = journalCreateSchema.partial();

export const trainingCreateSchema = z.object({
  type: trainingTypeSchema,
  institution: z.string().min(1, "Institution is required").max(300),
  trainingDate: dateStr,
  location: z.string().max(300).default(""),
  participants: z.number().int().min(0).max(100000).default(0),
  topic: z.string().min(1, "Topic is required").max(500),
  instructor: z.string().max(200).default(""),
  feedback: optionalText,
  achievements: optionalText,
  mediaIds: mediaIdsSchema,
});
export const trainingUpdateSchema = trainingCreateSchema.partial();

export const emtCreateSchema = z.object({
  activityType: emtActivityTypeSchema,
  date: dateStr,
  title: z.string().min(1, "Title is required").max(300),
  description: optionalText,
  location: z.string().max(300).default(""),
  notes: optionalText,
  mediaIds: mediaIdsSchema,
});
export const emtUpdateSchema = emtCreateSchema.partial();

export const eventCreateSchema = z.object({
  title: z.string().min(1, "Title is required").max(300),
  eventDate: dateStr,
  location: z.string().max(300).default(""),
  description: optionalText,
  category: z.string().max(120).default(""),
  mediaIds: mediaIdsSchema,
});
export const eventUpdateSchema = eventCreateSchema.partial();

export const mediaMetaSchema = z.object({
  kind: mediaKindSchema,
  folder: z.string().max(200).default(""),
  tags: tagsSchema,
  journalId: z.number().int().positive().nullable().optional(),
  trainingId: z.number().int().positive().nullable().optional(),
  eventId: z.number().int().positive().nullable().optional(),
});

export const socialCreateSchema = z.object({
  platform: socialPlatformSchema,
  caption: z.string().min(1, "Caption is required").max(10000),
  hashtags: z.array(z.string().max(80)).max(50).default([]),
  status: workStatusSchema.default("draft"),
  scheduledFor: z.string().nullable().optional(),
  mediaIds: mediaIdsSchema,
});
export const socialUpdateSchema = socialCreateSchema.partial();

export const loginSchema = z.object({
  username: z.string().min(1, "Username is required").max(100),
  password: z.string().min(1, "Password is required").max(500),
});

export const aiAskSchema = z.object({
  question: z.string().min(1, "Question is required").max(2000),
});

export const aiCaptionSchema = z.object({
  title: z.string().min(1, "Title is required").max(300),
  description: z.string().max(5000).default(""),
  platform: socialPlatformSchema.optional(),
  category: z.string().max(120).optional(),
});

// ---- Backup restore ----
// The exported JSON uses the API (camelCase) shapes, same as the create
// schemas, plus an optional id per row so restores keep original ids.

const withId = <T extends z.ZodRawShape>(shape: T) =>
  z.object({ id: z.number().int().positive().optional(), ...shape }).passthrough();

export const backupRestoreSchema = z.object({
  version: z.number().optional(),
  exportedAt: z.string().optional(),
  app: z.string().optional(),
  tables: z.object({
    journal_entries: z.array(withId(journalCreateSchema.shape)).default([]),
    training_sessions: z.array(withId(trainingCreateSchema.shape)).default([]),
    emt_activities: z.array(withId(emtCreateSchema.shape)).default([]),
    events: z.array(withId(eventCreateSchema.shape)).default([]),
    social_posts: z.array(withId(socialCreateSchema.shape)).default([]),
    media_files: z
      .array(
        z
          .object({
            id: z.number().int().positive().optional(),
            driveFileId: z.string().nullable().optional(),
            driveAccountId: z.string().nullable().optional(),
            filename: z.string().min(1).max(500),
            mimeType: z.string().max(200),
            sizeBytes: z.number().int().min(0),
            kind: mediaKindSchema,
            folder: z.string().max(200).default(""),
            tags: tagsSchema,
            journalId: z.number().int().positive().nullable().optional(),
            trainingId: z.number().int().positive().nullable().optional(),
            eventId: z.number().int().positive().nullable().optional(),
            createdAt: z.string().optional(),
          })
          .passthrough(),
      )
      .default([]),
  }),
});
