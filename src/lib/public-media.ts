import data from "@/lib/media.json";

/**
 * Public training-media data (Nov–Dec 2026).
 *
 * Source: 599 public items (566 photos + 33 videos) from Wasi's Google Drive
 * training archive. Categories are session-level, from sampled visual
 * analysis per filename-date cluster — a multi-module day tags all its
 * media with that day's modules. Program names (PLSP / CADRE / Road
 * Safety / Community Safety) are NOT assigned from visuals alone; they
 * appear only where a document corroborates them (CADRE schedule
 * 26–30 Nov 2026, PLSP/RSC attendance 11 Dec 2026).
 *
 * Date honesty: 11 Dec 2026 = Confirmed (attendance sheet);
 * 26/28/30 Nov = Schedule confirmed (CADRE timetable);
 * every other filename date is
 * labelled "Probable date". No participant names, CNIC, mobile numbers
 * or GPS data are published — totals, dates, venues and categories only.
 */

export type MediaItem = {
  id: string;
  filename: string;
  date: string;
  dateStatus: string;
  type: "photo" | "video";
  categories: string[];
  featured?: string;
};

export type MediaSession = {
  date: string;
  dateStatus: string;
  categories: string[];
  confidence: string;
  photos: number;
  videos: number;
  featured: string[];
};

/**
 * Wasi's category rules (2026-12-21):
 * - Fire-extinguisher cylinder photos = RSC Training
 * - Dummy chest compression = CPR Training
 * - Wood / bucket-brigade / slab / rope carrying practicals = CADRE Training
 * - Group line-up, flag teams, females/males/instructors competing =
 *   CERT Challenge (teams from different tehsils)
 * Applied session-level by date (multi-module days keep their modules).
 */
const CERT_CHALLENGE_DATES = new Set(["2026-11-16", "2026-11-17"]);
const CADRE_DATES = new Set(["2026-11-28", "2026-11-30", "2026-12-08", "2026-12-09"]);

function recategorize(item: MediaItem): MediaItem {
  const cats = new Set<string>();
  for (const c of item.categories) {
    if (c === "CPR") cats.add("CPR Training");
    else if (c === "Fire Safety" || c === "RSC") cats.add("RSC Training");
    else cats.add(c);
  }
  if (CERT_CHALLENGE_DATES.has(item.date)) {
    cats.add("CERT Challenge");
    cats.delete("Awareness");
  }
  if (CADRE_DATES.has(item.date)) cats.add("CADRE Training");
  return { ...item, categories: [...cats] };
}

// Wasi (2026-12-21): the Review Required photo/category is removed from
// the public gallery entirely. The Drive original is untouched.
const isReviewRequired = (categories: string[], dateStatus: string) =>
  categories.includes("Review Required") || dateStatus === "Review Required";

export const MEDIA_ITEMS = (data.items as MediaItem[])
  .filter((i) => !isReviewRequired(i.categories, i.dateStatus))
  .map(recategorize);
export const MEDIA_SESSIONS = (data.sessions as MediaSession[])
  .filter((s) => !isReviewRequired(s.categories, s.dateStatus))
  .map((s) => ({
  ...s,
  categories: recategorize({
    id: "", filename: "", date: s.date, dateStatus: s.dateStatus,
    type: "photo", categories: s.categories,
  }).categories,
}));

export const TOTAL_PHOTOS = MEDIA_ITEMS.filter((i) => i.type === "photo").length;
export const TOTAL_VIDEOS = MEDIA_ITEMS.filter((i) => i.type === "video").length;
export const FEATURED_COUNT = MEDIA_ITEMS.filter((i) => i.featured).length;

/** Drive thumbnail (archive items get a consistent CSS enhancement). */
export function thumbUrl(id: string, size: 800 | 1600 = 800): string {
  return `https://drive.google.com/thumbnail?id=${id}&sz=w${size}`;
}

/** Drive embedded preview player for videos. */
export function previewUrl(id: string): string {
  return `https://drive.google.com/file/d/${id}/preview`;
}

export const CATEGORIES: { name: string; cover: string; blurb: string }[] = [
  {
    name: "CERT Challenge",
    cover: "/media/featured-v3/2026-11-16-1.webp",
    blurb: "Flag teams, line-ups and performance — teams from different tehsils competing.",
  },
  {
    name: "CPR Training",
    cover: "/media/featured-v3/2026-12-11-4.webp",
    blurb: "Dummy chest compressions and BLS practice, hands-on in every session.",
  },
  {
    name: "RSC Training",
    cover: "/media/featured-v3/2026-11-28-1.webp",
    blurb: "Fire-extinguisher cylinder handling and Rescue Scout practicals.",
  },
  {
    name: "CADRE Training",
    cover: "/media/featured-v3/2026-12-09-2.webp",
    blurb: "Wood, bucket brigade, slab lift, rope work and stretcher carrying.",
  },
  {
    name: "First Aid",
    cover: "/media/featured-v3/2026-11-23-2.webp",
    blurb: "Bandaging, slings, choking response and casualty care.",
  },
  {
    name: "Practical Demonstrations",
    cover: "/media/featured-v3/2026-12-08-5.webp",
    blurb: "Live practical stations, assessments and instructor demonstrations.",
  },
  {
    name: "Emergency Preparedness",
    cover: "/media/featured-v3/2026-12-10-2.webp",
    blurb: "Community readiness, scenario exercises and response drills.",
  },
];

export function categoryCount(name: string): number {
  return MEDIA_ITEMS.filter((i) => i.categories.includes(name)).length;
}

/** Verified/documented facts per session date (documents.md, 2026-12-20). */
export const SESSION_FACTS: Record<
  string,
  {
    venue?: string;
    program?: string;
    attendance?: number;
    topics?: string[];
    note?: string;
  }
> = {
  "2026-11-17": {
    note: "Exact session title under review — fire/hose practical visible, program name not readable in the media.",
  },
  "2026-11-26": {
    venue: "Govt. Associate College Boys Minchinabad",
    program: "CADRE — Day 1 (schedule)",
    topics: [
      "Opening Ceremony & Course Introduction",
      "Common Hazard & Community Response Group",
      "Securing Family & Preparing for Response",
      "BLS",
      "First Aid — Practical Session",
    ],
  },
  "2026-11-28": {
    venue: "Govt. Associate College Boys Minchinabad",
    program: "CADRE — Day 3 (schedule)",
    topics: [
      "Fire Emergencies — Practical Session",
      "Basic Search & Rescue + Practical",
      "Water Emergencies + Practical",
      "Final Practical Exercise Briefing",
    ],
  },
  "2026-11-30": {
    venue: "Govt. Associate College Boys Minchinabad",
    program: "CADRE — Day 4 (schedule)",
    topics: [
      "Final Practical Exercise & Scenario Announcement",
      "After Activity Briefing",
      "Final Paper",
      "Course Review & Closing Ceremony",
    ],
  },
  "2026-12-08": {
    note: "Light search-and-rescue style practicals visible; program label under review (not assigned from visuals alone).",
  },
  "2026-12-09": {
    note: "Light search-and-rescue style practicals visible; program label under review (not assigned from visuals alone).",
  },
  "2026-12-11": {
    venue: "City College MND",
    program: "PLSP / RSC (attendance sheet)",
    attendance: 17,
  },
};

/** Documented sessions with no media in this archive. */
export const DOCUMENTED_NO_MEDIA = [
  {
    date: "2026-11-27",
    dateStatus: "Schedule confirmed",
    program: "CADRE — Day 2 (schedule)",
    venue: "Govt. Associate College Boys Minchinabad",
    attendance: undefined as number | undefined,
    topics: [
      "First Aid — Practical Session",
      "Other Emergencies",
      "ICS & Triage + Practical",
      "Dead Body Management + Practical",
      "Fire Emergencies",
    ],
  },
  {
    date: "2026-12-12",
    dateStatus: "Confirmed",
    program: "PLSP (attendance)",
    venue: "Abaidullah College MND",
    attendance: 13,
    topics: [] as string[],
  },
  {
    date: "2026-12-15",
    dateStatus: "Confirmed",
    program: "CADRE (attendance)",
    venue: "VTI MND",
    attendance: 20,
    topics: [] as string[],
  },
];

/** Attendance totals that are documented (names/CNIC/mobile never published). */
export const ATTENDANCE_SUMMARY = [
  { date: "2026-12-11", program: "PLSP / RSC", venue: "City College MND", participants: 17 },
  { date: "2026-12-12", program: "PLSP", venue: "Abaidullah College MND", participants: 13 },
  { date: "2026-12-15", program: "CADRE", venue: "VTI MND", participants: 20 },
];

export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];
  return `${d} ${months[m - 1]} ${y}`;
}
