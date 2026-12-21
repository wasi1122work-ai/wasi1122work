import data from "@/lib/media.json";

/**
 * Public training-media data (Nov–Dec 2026).
 *
 * Source: 600 items (567 photos + 33 videos) from Wasi's Google Drive
 * training archive. Categories are session-level, from sampled visual
 * analysis per filename-date cluster — a multi-module day tags all its
 * media with that day's modules. Program names (PLSP / CADRE / Road
 * Safety / Community Safety) are NOT assigned from visuals alone; they
 * appear only where a document corroborates them (CADRE schedule
 * 26–30 Nov 2026, PLSP/RSC attendance 11 Dec 2026).
 *
 * Date honesty: 11 Dec 2026 = Confirmed (attendance sheet);
 * 26/28/30 Nov = Schedule confirmed (CADRE timetable);
 * 4 Dec single photo = Review Required; every other filename date is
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

export const MEDIA_ITEMS = data.items as MediaItem[];
export const MEDIA_SESSIONS = data.sessions as MediaSession[];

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
    name: "CPR",
    cover: "/media/featured-v3/2026-12-11-4.webp",
    blurb: "Manikin compressions and BLS practice, hands-on in every session.",
  },
  {
    name: "First Aid",
    cover: "/media/featured-v3/2026-11-23-2.webp",
    blurb: "Bandaging, slings, choking response and casualty care.",
  },
  {
    name: "Fire Safety",
    cover: "/media/featured-v3/2026-11-28-1.webp",
    blurb: "Extinguisher handling and fire-emergency practicals.",
  },
  {
    name: "RSC",
    cover: "/media/featured-v3/2026-11-16-1.webp",
    blurb: "Rescue Scout trainees learning, drilling and graduating together.",
  },
  {
    name: "Practical Demonstrations",
    cover: "/media/featured-v3/2026-12-09-2.webp",
    blurb: "Slab lift, cribbing, rope work and improvised stretchers.",
  },
  {
    name: "Emergency Preparedness",
    cover: "/media/featured-v3/2026-12-08-5.webp",
    blurb: "Light search-and-rescue and community readiness exercises.",
  },
  {
    name: "Awareness",
    cover: "/media/featured-v3/2026-11-16-2.webp",
    blurb: "Formations, ceremonies and community awareness moments.",
  },
  {
    name: "Review Required",
    cover: "/media/featured-v3/2026-12-04-1.webp",
    blurb: "Items awaiting confirmation before a session label is assigned.",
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
  "2026-12-04": {
    note: "Single photo, no training activity identifiable — Review Required, no session label assigned.",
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
