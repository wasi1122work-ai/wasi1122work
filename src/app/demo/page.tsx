import type { Metadata } from "next";
import PublicChrome, { PageHeading } from "@/components/PublicChrome";
import { CATEGORIES, categoryCount } from "@/lib/public-media";

const SITE_URL = "https://wasi1122.pages.dev";
const EMAIL = "wasi1122work@gmail.com";

export const metadata: Metadata = {
  title: "Live Demo — Training Management System by Waseem Akram",
  description:
    "See what your organisation can get: public media gallery, category sections, attendance management, training schedules, session timeline and a private dashboard — designed and built by Waseem Akram, Rescue 1122 Minchinabad. Free demo design on request.",
  keywords: [
    "training management system demo",
    "attendance management",
    "media gallery website",
    "website design Pakistan",
    "Waseem Akram web developer",
  ],
  alternates: { canonical: `${SITE_URL}/demo` },
  openGraph: {
    type: "website",
    title: "Live Demo — Your Training, Beautifully Organised",
    description:
      "Galleries, categories, attendance, schedules, timeline and dashboard — a working demo by Waseem Akram.",
    url: `${SITE_URL}/demo`,
    siteName: "Waseem Akram",
    images: [{ url: `${SITE_URL}/media/featured-v3/2026-12-09-2.webp` }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Live Demo — Training Management System",
    description: "A working demo: gallery, attendance, schedules, timeline and dashboard.",
  },
  robots: { index: true, follow: true },
};

const FEATURES = [
  {
    title: "Public Media Gallery",
    text: "Hundreds of photos and videos, filterable by category, date and type — with a full-screen viewer. This demo uses my real Rescue 1122 archive: 599 items, live right now.",
    href: "/media-gallery",
    cta: "Open the live gallery",
  },
  {
    title: "Category Sections",
    text: "CPR, First Aid, Fire Safety and more — each with an edited cover photo and live counts, so visitors find the right training in one tap.",
    href: "/media-gallery",
    cta: "See categories",
  },
  {
    title: "Training Timeline",
    text: "Every session on one honest timeline: dates, venues, scheduled topics, attendance totals and links straight into that day's media.",
    href: "/training-history",
    cta: "View the timeline",
  },
  {
    title: "Attendance Management",
    text: "Record participants per session and publish only safe totals. Names and personal data stay in your private dashboard — never on the public site.",
    href: "#attendance-demo",
    cta: "See sample below",
  },
  {
    title: "Schedules & Programs",
    text: "Multi-day course schedules with lesson-by-lesson topics, exactly as printed — CADRE, PLSP or your own program structure.",
    href: "/training-history",
    cta: "See a real schedule",
  },
  {
    title: "Private Dashboard",
    text: "Behind a secure login: journal, training records, media library, reports and planning — the same RESCUE WORKSPACE 1122 system I use daily.",
    href: "#dashboard-demo",
    cta: "Preview the dashboard",
  },
];

/* Clearly-labelled sample data for the mock panels below. */
const SAMPLE_ATTENDANCE = [
  { session: "Sample Session A — CPR Basics", date: "Sample date", participants: 24, status: "Completed" },
  { session: "Sample Session B — Fire Safety", date: "Sample date", participants: 18, status: "Completed" },
  { session: "Sample Session C — First Aid", date: "Sample date", participants: 30, status: "Scheduled" },
];

const SAMPLE_STATS = [
  { label: "Sessions (sample)", value: "42" },
  { label: "Participants (sample)", value: "860" },
  { label: "Photos (sample)", value: "1,240" },
  { label: "Videos (sample)", value: "96" },
];

export default function DemoPage() {
  return (
    <PublicChrome active="/demo">
      <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6 sm:pt-20">
        <PageHeading
          eyebrow="Client Demo"
          title="Your training, beautifully organised"
          sub="This is a working demonstration of the system I build for training organisations, schools and professionals — proven on my own Rescue 1122 work. Browse the real gallery and timeline; panels marked Sample show how your private data would look."
        />
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a href="/media-gallery" className="btn-primary text-base">
            Try the live gallery
          </a>
          <a
            href={`mailto:${EMAIL}?subject=Free%20Demo%20Design%20Chahiye`}
            className="btn-ghost text-base"
          >
            Get my free demo design
          </a>
        </div>
      </section>

      {/* ---------- feature cards ---------- */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6" aria-label="Features">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => (
            <article
              key={feature.title}
              className="flex flex-col rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur transition duration-300 hover:-translate-y-1 hover:border-[#ff512f]/40"
            >
              <h2 className="text-lg font-bold text-white">{feature.title}</h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-[#c9ada6]">
                {feature.text}
              </p>
              <a
                href={feature.href}
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-[#ff8a5c] transition hover:text-[#ffb59d]"
              >
                {feature.cta} →
              </a>
            </article>
          ))}
        </div>
      </section>

      {/* ---------- category strip (real covers + counts) ---------- */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6" aria-label="Category showcase">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#ff8a5c]">
            Category Showcase — Real Data
          </p>
          <h2 className="mt-3 text-3xl font-extrabold text-white">
            Every module gets its own front door
          </h2>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {CATEGORIES.slice(0, 4).map((cat) => (
            <a
              key={cat.name}
              href={`/media-gallery?category=${encodeURIComponent(cat.name)}`}
              className="group relative block overflow-hidden rounded-3xl border border-white/10 transition hover:border-[#ff512f]/50"
            >
              <span className="relative block aspect-[4/3]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={cat.cover}
                  alt={`${cat.name} category cover — edited featured photo`}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-[#180c12]/95 via-[#180c12]/20 to-transparent" />
                <span className="absolute bottom-3 left-4 right-4">
                  <span className="block font-display text-base font-bold text-white">
                    {cat.name}
                  </span>
                  <span className="text-xs font-semibold text-[#ffb59d]">
                    {categoryCount(cat.name)} items
                  </span>
                </span>
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* ---------- attendance sample ---------- */}
      <section
        id="attendance-demo"
        className="mx-auto max-w-6xl scroll-mt-28 px-4 pb-16 sm:px-6"
        aria-label="Attendance management sample"
      >
        <div className="grid items-center gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <span className="badge border border-amber-400/40 bg-amber-400/10 text-amber-300">
              Sample data — demo only
            </span>
            <h2 className="mt-4 text-3xl font-extrabold text-white">
              Attendance without the paperwork headache
            </h2>
            <p className="mt-3 leading-relaxed text-[#c9ada6]">
              Each session keeps its participant list privately. Public pages
              show only the total — exactly like my{" "}
              <a href="/training-history" className="font-semibold text-[#ff8a5c] hover:text-[#ffb59d]">
                Training History
              </a>
              , where 50 documented participants are published as totals, never
              as names or phone numbers.
            </p>
          </div>
          <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs uppercase tracking-wide text-[#ff8a5c]">
                  <th className="px-5 py-4 font-bold">Session (sample)</th>
                  <th className="hidden px-5 py-4 font-bold sm:table-cell">Date</th>
                  <th className="px-5 py-4 text-right font-bold">Participants</th>
                  <th className="hidden px-5 py-4 font-bold md:table-cell">Status</th>
                </tr>
              </thead>
              <tbody>
                {SAMPLE_ATTENDANCE.map((row) => (
                  <tr key={row.session} className="border-b border-white/5 last:border-0">
                    <td className="px-5 py-4 font-semibold text-white">{row.session}</td>
                    <td className="hidden px-5 py-4 text-[#c9ada6] sm:table-cell">{row.date}</td>
                    <td className="px-5 py-4 text-right font-display text-lg font-bold text-[#ffb59d]">
                      {row.participants}
                    </td>
                    <td className="hidden px-5 py-4 md:table-cell">
                      <span
                        className={`badge border ${
                          row.status === "Completed"
                            ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-300"
                            : "border-sky-400/40 bg-sky-400/10 text-sky-300"
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ---------- dashboard mock ---------- */}
      <section
        id="dashboard-demo"
        className="mx-auto max-w-6xl scroll-mt-28 px-4 pb-16 sm:px-6"
        aria-label="Dashboard preview"
      >
        <div className="overflow-hidden rounded-[2rem] border border-white/10 bg-[#221019]/80 shadow-2xl shadow-black/30 backdrop-blur">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-6 py-4">
            <div className="flex items-center gap-2" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff512f]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#f43f6e]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#dd2476]" />
              <span className="ml-3 rounded-full bg-white/5 px-3 py-1 text-[11px] text-[#c9ada6]">
                your-organisation — private dashboard
              </span>
            </div>
            <span className="badge border border-amber-400/40 bg-amber-400/10 text-amber-300">
              Sample data — demo only
            </span>
          </div>
          <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[220px_1fr]">
            <nav aria-label="Sample dashboard modules" className="space-y-1.5 text-sm">
              {[
                "Dashboard",
                "Training Sessions",
                "Attendance",
                "Media Library",
                "Schedules",
                "Reports",
                "Settings",
              ].map((item, i) => (
                <span
                  key={item}
                  className={`block rounded-full px-4 py-2.5 font-medium ${
                    i === 0
                      ? "bg-gradient-to-r from-[#ff512f]/25 to-[#dd2476]/25 font-bold text-[#ffb59d] ring-1 ring-[#ff512f]/40"
                      : "text-[#c9ada6]"
                  }`}
                >
                  {item}
                </span>
              ))}
            </nav>
            <div>
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {SAMPLE_STATS.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-3xl border border-white/10 bg-white/[0.04] px-4 py-5 text-center"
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
              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                {CATEGORIES.slice(0, 3).map((cat) => (
                  <a
                    key={cat.name}
                    href={`/media-gallery?category=${encodeURIComponent(cat.name)}`}
                    className="group relative block overflow-hidden rounded-3xl border border-white/10"
                  >
                    <span className="relative block aspect-[16/10]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={cat.cover}
                        alt={`${cat.name} — real edited photo from the live gallery`}
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <span className="absolute inset-0 bg-gradient-to-t from-[#180c12]/90 to-transparent" />
                      <span className="absolute bottom-3 left-4 font-display text-sm font-bold text-white">
                        {cat.name}
                      </span>
                    </span>
                  </a>
                ))}
              </div>
              <p className="mt-4 text-xs text-[#ab8f88]">
                Dashboard numbers above are sample data for demonstration. The
                photos are real, from my live Rescue 1122 gallery — tap one to
                open it.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- CTA ---------- */}
      <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#ff512f] to-[#dd2476] px-6 py-14 text-center shadow-2xl shadow-[#dd2476]/30 sm:px-10">
          <div
            aria-hidden="true"
            className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/15 blur-2xl"
          />
          <div className="relative">
            <h2 className="mx-auto max-w-2xl text-3xl font-black tracking-tight text-white sm:text-4xl">
              Agar aap ko bhi aisi website chahiye to rabta karein
            </h2>
            <p className="mx-auto mt-4 max-w-xl leading-relaxed text-white/85">
              Pehle free demo design dekho — pasand aaye to order karo, na aaye
              to koi majboori nahi. Gallery, attendance, schedules aur dashboard,
              sab aap ke naam aur aap ke kaam ke hisaab se.
            </p>
            <a
              href={`mailto:${EMAIL}?subject=Free%20Demo%20Design%20Chahiye`}
              className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-7 py-3 text-base font-bold text-[#b81c60] shadow-lg transition hover:scale-[1.02] hover:brightness-95"
            >
              {EMAIL}
            </a>
            <p className="mt-5 text-sm font-medium text-white/75">
              Waseem Akram • Rescue 1122 Minchinabad, Pakistan
            </p>
          </div>
        </div>
      </section>
    </PublicChrome>
  );
}
