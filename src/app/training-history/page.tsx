import type { Metadata } from "next";
import PublicChrome, { PageHeading, StatusBadge } from "@/components/PublicChrome";
import {
  ATTENDANCE_SUMMARY,
  DOCUMENTED_NO_MEDIA,
  MEDIA_SESSIONS,
  SESSION_FACTS,
  TOTAL_PHOTOS,
  TOTAL_VIDEOS,
  formatDate,
} from "@/lib/public-media";

const SITE_URL = "https://wasi1122.pages.dev";

export const metadata: Metadata = {
  title: "Training History — Waseem Akram, Rescue 1122 Minchinabad",
  description:
    "Session-by-session training history, November–December 2026: CADRE schedule at Govt. Associate College Boys Minchinabad, PLSP/RSC attendance at City College MND, CPR, First Aid, Fire Safety and Rescue Scout sessions with honest date labels.",
  keywords: [
    "Rescue 1122 training history",
    "CADRE training Minchinabad",
    "PLSP RSC",
    "CPR First Aid Fire Safety sessions",
    "Waseem Akram",
  ],
  alternates: { canonical: `${SITE_URL}/training-history` },
  openGraph: {
    type: "website",
    title: "Training History — Rescue 1122 Minchinabad",
    description:
      "15 media sessions plus documented CADRE/PLSP sessions, Nov–Dec 2026 — venues, topics and attendance totals where verified.",
    url: `${SITE_URL}/training-history`,
    siteName: "Waseem Akram",
    images: [{ url: `${SITE_URL}/media/featured-v3/2026-11-16-1.webp` }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Training History — Rescue 1122 Minchinabad",
    description: "Session timeline with verified venues, topics and attendance totals.",
  },
  robots: { index: true, follow: true },
};

type TimelineEntry = {
  date: string;
  dateStatus: string;
  categories: string[];
  photos: number;
  videos: number;
  cover?: string;
  hasMedia: boolean;
};

const TIMELINE: TimelineEntry[] = [
  ...MEDIA_SESSIONS.map((s) => ({
    date: s.date,
    dateStatus: s.dateStatus,
    categories: s.categories,
    photos: s.photos,
    videos: s.videos,
    cover: s.featured[0],
    hasMedia: true,
  })),
  ...DOCUMENTED_NO_MEDIA.map((s) => ({
    date: s.date,
    dateStatus: s.dateStatus,
    categories: [],
    photos: 0,
    videos: 0,
    cover: undefined,
    hasMedia: false,
  })),
].sort((a, b) => a.date.localeCompare(b.date));

function factsFor(date: string) {
  const documented = DOCUMENTED_NO_MEDIA.find((s) => s.date === date);
  if (documented) {
    return {
      venue: documented.venue,
      program: documented.program,
      attendance: documented.attendance,
      topics: documented.topics,
      note: undefined as string | undefined,
    };
  }
  const f = SESSION_FACTS[date] ?? {};
  return {
    venue: f.venue,
    program: f.program,
    attendance: f.attendance,
    topics: f.topics ?? [],
    note: f.note,
  };
}

export default function TrainingHistoryPage() {
  const totalParticipants = ATTENDANCE_SUMMARY.reduce((n, a) => n + a.participants, 0);
  return (
    <PublicChrome active="/training-history">
      <section className="mx-auto max-w-6xl px-4 pb-20 pt-14 sm:px-6 sm:pt-20">
        <PageHeading
          eyebrow="Training History"
          title="Every session, honestly labelled"
          sub={`November–December 2026 in Minchinabad: 15 sessions with ${TOTAL_PHOTOS} photos and ${TOTAL_VIDEOS} videos, plus documented sessions without media. A date is only called Confirmed when an attendance sheet proves it, and Schedule confirmed when the official timetable lists it — everything else is marked Probable date.`}
        />

        <div className="mx-auto mt-10 grid max-w-3xl grid-cols-2 gap-4 text-center sm:grid-cols-4">
          {[
            { value: "18", label: "Sessions listed" },
            { value: String(TOTAL_PHOTOS + TOTAL_VIDEOS), label: "Photos + videos" },
            { value: String(totalParticipants), label: "Documented participants" },
            { value: "3", label: "Attendance records" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-3xl border border-white/10 bg-white/[0.04] px-4 py-5 backdrop-blur"
            >
              <p className="bg-gradient-to-r from-[#ff512f] to-[#dd2476] bg-clip-text font-display text-3xl font-black text-transparent">
                {stat.value}
              </p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-[#c9ada6]">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        {/* ---------- timeline ---------- */}
        <ol className="relative mx-auto mt-16 max-w-4xl space-y-6 border-l border-white/10 pl-6 sm:pl-10">
          {TIMELINE.map((entry) => {
            const facts = factsFor(entry.date);
            return (
              <li key={entry.date} className="relative">
                <span
                  aria-hidden="true"
                  className="absolute -left-[31px] top-6 h-3.5 w-3.5 rounded-full bg-gradient-to-br from-[#ff512f] to-[#dd2476] ring-4 ring-[#180c12] sm:-left-[47px]"
                />
                <article className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur transition hover:border-[#ff512f]/40">
                  <div className="grid sm:grid-cols-[220px_1fr]">
                    {entry.cover ? (
                      <a
                        href={`/media-gallery?date=${entry.date}`}
                        className="relative block aspect-[16/10] overflow-hidden sm:aspect-auto sm:min-h-full"
                        aria-label={`View ${formatDate(entry.date)} media in the gallery`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={entry.cover}
                          alt={`Training session, ${formatDate(entry.date)} — edited featured photo`}
                          loading="lazy"
                          className="absolute inset-0 h-full w-full object-cover transition duration-500 hover:scale-105"
                        />
                      </a>
                    ) : (
                      <div className="flex aspect-[16/10] items-center justify-center bg-gradient-to-br from-[#ff512f]/20 to-[#dd2476]/20 p-6 text-center sm:aspect-auto sm:min-h-full">
                        <p className="text-sm font-semibold text-[#ffb59d]">
                          Documented session
                          <span className="block font-normal text-[#c9ada6]">
                            No media in this archive
                          </span>
                        </p>
                      </div>
                    )}
                    <div className="p-5 sm:p-6">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-xl font-bold text-white">
                          {formatDate(entry.date)}
                        </h2>
                        <StatusBadge status={entry.dateStatus} />
                        {facts.program ? (
                          <span className="badge border border-[#ff512f]/40 bg-[#ff512f]/10 text-[#ffb59d]">
                            {facts.program}
                          </span>
                        ) : null}
                      </div>

                      {entry.categories.length > 0 ? (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {entry.categories.map((cat) => (
                            <a
                              key={cat}
                              href={`/media-gallery?category=${encodeURIComponent(cat)}&date=${entry.date}`}
                              className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-[#f3e6e0] transition hover:border-[#ff512f]/50 hover:bg-[#ff512f]/10"
                            >
                              {cat}
                            </a>
                          ))}
                        </div>
                      ) : null}

                      <dl className="mt-4 space-y-1.5 text-sm text-[#c9ada6]">
                        {facts.venue ? (
                          <div className="flex gap-2">
                            <dt className="font-semibold text-[#f3e6e0]">Venue:</dt>
                            <dd>{facts.venue}</dd>
                          </div>
                        ) : null}
                        {facts.attendance ? (
                          <div className="flex gap-2">
                            <dt className="font-semibold text-[#f3e6e0]">Attendance:</dt>
                            <dd>{facts.attendance} participants (documented total)</dd>
                          </div>
                        ) : null}
                        {entry.hasMedia ? (
                          <div className="flex gap-2">
                            <dt className="font-semibold text-[#f3e6e0]">Media:</dt>
                            <dd>
                              {entry.photos} photos
                              {entry.videos > 0 ? ` • ${entry.videos} videos` : ""}
                            </dd>
                          </div>
                        ) : null}
                      </dl>

                      {facts.topics.length > 0 ? (
                        <div className="mt-4">
                          <p className="text-xs font-bold uppercase tracking-wide text-[#ff8a5c]">
                            Scheduled topics
                          </p>
                          <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-[#e7d5cf]">
                            {facts.topics.map((topic) => (
                              <li key={topic}>{topic}</li>
                            ))}
                          </ul>
                        </div>
                      ) : null}

                      {facts.note ? (
                        <p className="mt-4 rounded-2xl border border-amber-400/25 bg-amber-400/5 px-4 py-3 text-sm leading-relaxed text-amber-200/90">
                          {facts.note}
                        </p>
                      ) : null}

                      {entry.hasMedia ? (
                        <a
                          href={`/media-gallery?date=${entry.date}`}
                          className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-[#ff8a5c] transition hover:text-[#ffb59d]"
                        >
                          View this session in the gallery →
                        </a>
                      ) : null}
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </ol>

        {/* ---------- attendance summary ---------- */}
        <section className="mx-auto mt-20 max-w-4xl" aria-label="Attendance summary">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#ff8a5c]">
              Documented Attendance
            </p>
            <h2 className="mt-3 text-3xl font-extrabold text-white">
              {totalParticipants} participants on record
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#c9ada6]">
              Only totals, dates, venues and categories are published.
              Participant names, CNIC numbers and mobile numbers from the
              attendance sheets are never shown publicly.
            </p>
          </div>
          <div className="mt-8 overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs uppercase tracking-wide text-[#ff8a5c]">
                  <th className="px-5 py-4 font-bold">Date</th>
                  <th className="px-5 py-4 font-bold">Program</th>
                  <th className="hidden px-5 py-4 font-bold sm:table-cell">Venue</th>
                  <th className="px-5 py-4 text-right font-bold">Participants</th>
                </tr>
              </thead>
              <tbody>
                {ATTENDANCE_SUMMARY.map((row) => (
                  <tr key={row.date} className="border-b border-white/5 last:border-0">
                    <td className="px-5 py-4 font-semibold text-white">
                      {formatDate(row.date)}
                    </td>
                    <td className="px-5 py-4 text-[#e7d5cf]">{row.program}</td>
                    <td className="hidden px-5 py-4 text-[#c9ada6] sm:table-cell">
                      {row.venue}
                    </td>
                    <td className="px-5 py-4 text-right font-display text-lg font-bold text-[#ffb59d]">
                      {row.participants}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-6 text-center text-sm leading-relaxed text-[#ab8f88]">
            The CADRE course of 26–30 November 2026 (Govt. Associate College
            Boys Minchinabad, Sunday 29 November excluded) is corroborated by
            its official schedule; the schedule states no participant total, so
            none is claimed. Program labels are never guessed from photos
            alone — where a label is still under review, the timeline says so.
          </p>
          <div className="mt-10 text-center">
            <a href="/media-gallery" className="btn-primary text-base">
              Browse the full media gallery
            </a>
          </div>
        </section>
      </section>
    </PublicChrome>
  );
}
