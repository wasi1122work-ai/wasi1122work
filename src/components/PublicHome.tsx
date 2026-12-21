import RescueShield from "./RescueShield";
import HeroSlideshow, { type HeroSlide } from "./HeroSlideshow";

const EMAIL = "wasi1122work@gmail.com";
const WORKSPACE_URL = "https://wasi1122.pages.dev";

/* Best edited featured photos — hero slideshow at the very top */
const HERO_SLIDES: HeroSlide[] = [
  { src: "/media/featured-v3/2026-11-16-1.webp", label: "CERT Challenge — Flag Teams", href: "/media-gallery?category=CERT%20Challenge" },
  { src: "/media/featured-v3/2026-11-17-1.webp", label: "CERT Challenge — Teams Line-Up", href: "/media-gallery?category=CERT%20Challenge" },
  { src: "/media/featured-v3/2026-12-11-4.webp", label: "CPR Training", href: "/media-gallery?category=CPR%20Training" },
  { src: "/media/featured-v3/2026-11-28-1.webp", label: "RSC Training — Fire Extinguisher", href: "/media-gallery?category=RSC%20Training" },
  { src: "/media/featured-v3/2026-12-09-2.webp", label: "CADRE Training", href: "/media-gallery?category=CADRE%20Training" },
  { src: "/media/featured-v3/2026-11-23-2.webp", label: "First Aid", href: "/media-gallery?category=First%20Aid" },
  { src: "/media/featured-v3/2026-12-08-5.webp", label: "Emergency Preparedness", href: "/media-gallery?category=Emergency%20Preparedness" },
];

/* Photo strip running under the hero */
const PHOTO_STRIP = [
  "2026-12-02-3", "2026-11-28-5", "2026-12-03-2", "2026-11-16-2",
  "2026-12-09-3", "2026-11-23-4", "2026-12-08-1", "2026-12-10-1",
  "2026-11-25-1", "2026-12-07-1", "2026-11-30-2", "2026-12-11-5",
].map((name) => `/media/featured-v3/${name}.webp`);

/* ---------- small inline SVG icons (no external assets) ---------- */

function Icon({ d, className = "h-6 w-6" }: { d: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

const ICONS = {
  heart:
    "M19.5 12.6 12 20l-7.5-7.4A5 5 0 1 1 12 6.2a5 5 0 1 1 7.5 6.4Z M3.5 12h4l1.5-3 2.5 5 1.5-2h4",
  bandage:
    "M10.5 3.5h3v4h4v3h-4v4h-3v-4h-4v-3h4v-4Z M5 21a9 9 0 1 1 14-14",
  flame:
    "M12 21c-4 0-7-2.8-7-6.5C5 11 7 8.5 9 6c.3 1.8 1.2 3 2.5 3.8C11.3 7 12.5 4 15 2c-.3 3.5.8 5.5 2 7.5.9 1.5 2 3 2 5C19 18.2 16 21 12 21Z",
  road: "M6 21 9.5 3 M18 21 14.5 3 M12 6v2.5 M12 11v2.5 M12 16v2.5",
  shield:
    "M12 3l7 2.5V11c0 4.8-3 8.4-7 10-4-1.6-7-5.2-7-10V5.5L12 3Z M9 11.5l2 2 4-4.5",
  code: "m8 8-4 4 4 4 M16 8l4 4-4 4 M13.5 5l-3 14",
  search: "M11 5a6 6 0 1 0 0 12 6 6 0 0 0 0-12Z M20 20l-3.8-3.8",
  bolt: "M13 2 4.5 13.5H11L9.5 22 19 10h-6.5L13 2Z",
  phone:
    "M7 3h10a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z M11 18h2",
  mail: "M4 6h16v12H4z M4 7l8 6 8-6",
  check: "m5 12.5 4.5 4.5L19 7.5",
  arrow: "M5 12h14 M13 6l6 6-6 6",
};

const TRAINING = [
  {
    icon: ICONS.heart,
    title: "CPR & BLS",
    text: "Hands-on cardiopulmonary resuscitation and bleeding-control training that prepares ordinary people to act in the first critical minutes.",
  },
  {
    icon: ICONS.bandage,
    title: "First Aid",
    text: "Practical first response for injuries and medical emergencies — taught simply, practised properly, remembered when it matters.",
  },
  {
    icon: ICONS.flame,
    title: "Fire Safety",
    text: "Fire prevention, safe evacuation and correct extinguisher use for schools, offices, factories and community groups.",
  },
  {
    icon: ICONS.road,
    title: "Road Safety",
    text: "Awareness sessions that build safer road habits for students, drivers and communities.",
  },
  {
    icon: ICONS.shield,
    title: "Disaster Preparedness",
    text: "Community readiness for floods, fires and emergencies — planning, roles and calm action under pressure.",
  },
];

const WEB_SERVICES = [
  {
    icon: ICONS.code,
    title: "Modern Websites",
    text: "Fast, clean, mobile-first websites for shops, clinics, schools and professionals — designed to impress and built to last.",
  },
  {
    icon: ICONS.search,
    title: "SEO & Google Visibility",
    text: "Search-engine optimisation so customers actually find you on Google — titles, structure, speed and local presence done right.",
  },
  {
    icon: ICONS.bolt,
    title: "Speed & Free-Tier Smart",
    text: "Lightweight builds on modern free-tier hosting where possible — professional results without heavy monthly costs.",
  },
  {
    icon: ICONS.phone,
    title: "Mobile-First Design",
    text: "Most visitors come from a phone. Every page is designed phone-first, then scaled beautifully to desktop.",
  },
];

const SKILLS = [
  "Emergency Medical Response",
  "CPR & Bleeding Control",
  "First Aid Instruction",
  "Fire Safety Training",
  "Road Safety Awareness",
  "Disaster Preparedness",
  "Community Training",
  "Web Development",
  "SEO",
  "Next.js & React",
  "Cloudflare Hosting",
  "Mobile-First Design",
];

const WHY = [
  {
    title: "Real emergency experience",
    text: "Training from someone who works on the front line at Rescue 1122 — not theory from a book, but skills tested in real emergencies.",
  },
  {
    title: "Taught simply, remembered long",
    text: "Community instruction in plain language with hands-on practice, so people can actually perform under pressure.",
  },
  {
    title: "One person, two crafts",
    text: "Life-saving training and modern web development from the same trusted name — for your team’s safety and your business’s growth.",
  },
  {
    title: "Honest, clear dealing",
    text: "Clear scope, clear price, no hidden charges — and websites built on smart free-tier tools wherever possible.",
  },
];

function SectionHeading({
  eyebrow,
  title,
  sub,
}: {
  eyebrow: string;
  title: string;
  sub?: string;
}) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#ff8a5c]">
        {eyebrow}
      </p>
      <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
        {title}
      </h2>
      {sub ? <p className="mt-3 text-base leading-relaxed text-[#c9ada6]">{sub}</p> : null}
    </div>
  );
}

export default function PublicHome() {
  return (
    <div className="portfolio min-h-screen overflow-x-clip bg-[#180c12] text-[#faf3f0]">
      {/* ambient sunset glows */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0">
        <div className="absolute -top-40 right-[-10%] h-[34rem] w-[34rem] rounded-full bg-[#dd2476]/20 blur-3xl" />
        <div className="absolute left-[-12%] top-1/3 h-[28rem] w-[28rem] rounded-full bg-[#ff512f]/15 blur-3xl" />
        <div className="absolute bottom-[-20%] right-[10%] h-[26rem] w-[26rem] rounded-full bg-[#dd2476]/10 blur-3xl" />
      </div>

      <div className="relative">
        {/* ---------- nav ---------- */}
        <header className="sticky top-0 z-40 border-b border-white/5 bg-[#180c12]/80 backdrop-blur-xl">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
            <a href="#top" className="flex items-center gap-3">
              <RescueShield className="h-11 w-11 shadow-lg shadow-[#dd2476]/30" />
              <span className="leading-tight">
                <span className="block font-display text-sm font-bold tracking-wide text-white">Waseem Akram</span>
                <span className="block text-[11px] font-semibold tracking-widest text-[#ff8a5c]">
                  RESCUE 1122 • MINCHINABAD
                </span>
              </span>
            </a>
            <nav className="hidden items-center gap-7 text-sm font-medium text-[#e7d5cf] md:flex" aria-label="Portfolio">
              <a className="transition hover:text-white" href="#training">Training</a>
              <a className="transition hover:text-white" href="/media-gallery">Gallery</a>
              <a className="transition hover:text-white" href="/training-history">Training History</a>
              <a className="transition hover:text-white" href="#web">Web &amp; SEO</a>
              <a className="transition hover:text-white" href="/demo">Demo</a>
              <a href="/certificates" className="rounded-full border border-[#d4af37]/70 bg-[#d4af37]/15 px-4 py-2 font-bold text-[#f5d67b] transition hover:bg-[#d4af37]/25 hover:text-white">Certificates</a>
              <a className="transition hover:text-white" href="#contact">Contact</a>
            </nav>
            <div className="flex items-center gap-2">
              <a
                href="/login"
                className="inline-flex min-h-10 items-center rounded-full border border-white/15 px-4 py-2 text-sm font-semibold text-[#f3e6e0] transition hover:border-[#ff512f]/60 hover:text-white"
              >
                Login
              </a>
              <a
                href={`mailto:${EMAIL}?subject=Training%20%2F%20Website%20Enquiry`}
                className="btn-primary !min-h-10 !px-4 !py-2 text-sm"
              >
                Hire Me
              </a>
            </div>
          </div>
          <nav
            className="flex gap-1 overflow-x-auto px-4 pb-3 text-sm font-medium text-[#e7d5cf] md:hidden"
            aria-label="Portfolio mobile"
          >
            {[
              { href: "#training", label: "Training" },
              { href: "/media-gallery", label: "Gallery" },
              { href: "/training-history", label: "Training History" },
              { href: "#web", label: "Web & SEO" },
              { href: "/demo", label: "Demo" },
              { href: "/certificates", label: "Certificates" },
              { href: "#contact", label: "Contact" },
            ].map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="whitespace-nowrap rounded-full bg-white/5 px-3 py-1.5"
              >
                {l.label}
              </a>
            ))}
          </nav>
        </header>

        {/* ---------- hero: photos run at the top like a headline ---------- */}
        <section id="top" className="relative isolate scroll-mt-24 overflow-hidden">
          <HeroSlideshow slides={HERO_SLIDES} />
          <div className="relative mx-auto flex min-h-[88svh] max-w-6xl flex-col justify-center px-4 pb-24 pt-16 sm:px-6 sm:pt-20">
            <div className="portfolio-rise max-w-3xl">
              <span className="badge border border-[#ff512f]/50 bg-[#180c12]/60 text-[#ffb59d] backdrop-blur">
                EMT &amp; Community Instructor — Rescue 1122 Minchinabad
              </span>
              <h1 className="mt-6 text-6xl font-black leading-[1.0] tracking-tight text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.55)] sm:text-7xl lg:text-8xl">
                Waseem
                <br />
                <span className="bg-gradient-to-r from-[#ff512f] via-[#f43f6e] to-[#dd2476] bg-clip-text text-transparent">
                  Akram
                </span>
              </h1>
              <p className="mt-5 text-2xl font-semibold text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)] sm:text-3xl">
                Saving lives. Building the web.
              </p>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#f3e6e0] drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] sm:text-lg">
                I train communities in CPR, First Aid, Fire Safety, Road Safety and
                Disaster Preparedness — and I build fast, modern websites with SEO
                that help businesses get found and grow.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href={`mailto:${EMAIL}?subject=Book%20a%20Training%20Session`}
                  className="btn-primary text-base shadow-xl shadow-[#dd2476]/40"
                >
                  Book a Training
                  <Icon d={ICONS.arrow} className="h-4 w-4" />
                </a>
                <a
                  href="/certificates"
                  className="inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-[#d4af37] bg-[#d4af37] px-6 py-3 text-base font-black text-[#2a1420] shadow-xl shadow-[#d4af37]/30 transition hover:bg-[#f5d67b]"
                >
                  Download Certificate
                </a>
                <a href="/media-gallery" className="btn-ghost bg-[#180c12]/50 text-base backdrop-blur">
                  See Training Gallery
                </a>
                <a
                  href={`mailto:${EMAIL}?subject=Website%20%2F%20SEO%20Enquiry`}
                  className="btn-ghost bg-[#180c12]/50 text-base backdrop-blur"
                >
                  Build My Website
                </a>
              </div>
              <div className="mt-10 flex flex-wrap gap-3">
                {[
                  ["600", "training photos & videos"],
                  ["18", "training sessions"],
                  ["50", "documented participants"],
                  ["5", "training specialities"],
                ].map(([num, label]) => (
                  <span
                    key={label}
                    className="rounded-2xl border border-white/15 bg-[#180c12]/60 px-4 py-2.5 backdrop-blur"
                  >
                    <span className="bg-gradient-to-r from-[#ff512f] to-[#dd2476] bg-clip-text text-xl font-black text-transparent">
                      {num}
                    </span>{" "}
                    <span className="text-xs font-semibold uppercase tracking-wide text-[#f3e6e0]">
                      {label}
                    </span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ---------- photo strip running under the hero ---------- */}
        <div className="relative overflow-hidden border-y border-white/5 bg-[#140910] py-3" aria-label="Training photos">
          <div className="photo-marquee flex w-max gap-3 pr-3">
            {[...PHOTO_STRIP, ...PHOTO_STRIP].map((src, i) => (
              <a
                key={`${src}-${i}`}
                href="/media-gallery"
                className="group relative block h-28 w-44 shrink-0 overflow-hidden rounded-2xl border border-white/10 transition hover:border-[#ff512f]/60 sm:h-32 sm:w-52"
                aria-hidden={i >= PHOTO_STRIP.length}
                tabIndex={i >= PHOTO_STRIP.length ? -1 : undefined}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt={i < PHOTO_STRIP.length ? "Edited Rescue 1122 training photo" : ""}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-[#180c12]/50 to-transparent" />
              </a>
            ))}
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[#180c12] to-transparent" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-[#180c12] to-transparent" />
        </div>

        {/* ---------- marquee strip ---------- */}
        <div className="border-y border-white/5 bg-white/[0.03] py-4" aria-hidden="true">
          <div className="portfolio-marquee flex w-max gap-10 whitespace-nowrap text-sm font-bold uppercase tracking-[0.25em] text-[#ab8f88]">
            {Array.from({ length: 2 }).map((_, copy) => (
              <span key={copy} className="flex gap-10">
                {[
                  "CPR Training",
                  "First Aid",
                  "Fire Safety",
                  "Road Safety",
                  "Disaster Preparedness",
                  "Web Development",
                  "SEO",
                ].map((item) => (
                  <span key={item} className="flex items-center gap-10">
                    {item}
                    <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-[#ff512f] to-[#dd2476]" />
                  </span>
                ))}
              </span>
            ))}
          </div>
        </div>

        {/* ---------- training ---------- */}
        <section id="training" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-20 sm:px-6">
          <SectionHeading
            eyebrow="Community Training"
            title="Training that saves lives"
            sub="For schools, factories, offices and community groups — practical, hands-on sessions by a serving Rescue 1122 EMT and Community Instructor."
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {TRAINING.map((item) => (
              <article
                key={item.title}
                className="group rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur transition duration-300 hover:-translate-y-1 hover:border-[#ff512f]/40 hover:bg-white/[0.06]"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#ff512f] to-[#dd2476] text-white shadow-lg shadow-[#dd2476]/25 transition group-hover:scale-105">
                  <Icon d={item.icon} />
                </span>
                <h3 className="mt-5 text-lg font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#c9ada6]">{item.text}</p>
              </article>
            ))}
            <article className="flex flex-col justify-between rounded-3xl bg-gradient-to-br from-[#ff512f] to-[#dd2476] p-6 shadow-xl shadow-[#dd2476]/25">
              <div>
                <h3 className="text-lg font-bold text-white">Book a session for your team</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/85">
                  Tell me your school, factory or office and the training you need —
                  I will plan the session with you.
                </p>
              </div>
              <a
                href={`mailto:${EMAIL}?subject=Book%20a%20Training%20Session`}
                className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-[#b81c60] transition hover:brightness-95"
              >
                <Icon d={ICONS.mail} className="h-4 w-4" /> {EMAIL}
              </a>
            </article>
          </div>
        </section>

        {/* ---------- featured training gallery strip ---------- */}
        <section id="gallery" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-20 sm:px-6">
          <SectionHeading
            eyebrow="Training Gallery"
            title="From the training ground"
            sub="Professionally edited featured photos from November–December 2026 sessions — the full archive holds 567 photos and 33 videos."
          />
          <div className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { src: "/media/featured-v3/2026-12-11-4.webp", label: "CPR Training", href: "/media-gallery?category=CPR%20Training" },
              { src: "/media/featured-v3/2026-11-28-1.webp", label: "RSC Training", href: "/media-gallery?category=RSC%20Training" },
              { src: "/media/featured-v3/2026-12-09-2.webp", label: "CADRE Training", href: "/media-gallery?category=CADRE%20Training" },
              { src: "/media/featured-v3/2026-11-16-1.webp", label: "CERT Challenge", href: "/media-gallery?category=CERT%20Challenge" },
              { src: "/media/featured-v3/2026-11-23-2.webp", label: "First Aid", href: "/media-gallery?category=First%20Aid" },
              { src: "/media/featured-v3/2026-12-08-5.webp", label: "Emergency Preparedness", href: "/media-gallery?category=Emergency%20Preparedness" },
              { src: "/media/featured-v3/2026-12-02-3.webp", label: "CPR & First Aid Session", href: "/media-gallery?date=2026-12-02" },
              { src: "/media/featured-v3/2026-11-16-2.webp", label: "CERT Challenge", href: "/media-gallery?category=CERT%20Challenge" },
            ].map((photo) => (
              <a
                key={photo.src}
                href={photo.href}
                className="group relative block overflow-hidden rounded-3xl border border-white/10 transition hover:border-[#ff512f]/50"
              >
                <span className="relative block aspect-[4/3]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.src}
                    alt={`${photo.label} — edited featured training photo`}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-[#180c12]/90 via-transparent to-transparent" />
                  <span className="absolute bottom-3 left-4 right-4 font-display text-sm font-bold text-white sm:text-base">
                    {photo.label}
                  </span>
                </span>
              </a>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <a href="/media-gallery" className="btn-primary text-base">
              View full gallery (600 items)
              <Icon d={ICONS.arrow} className="h-4 w-4" />
            </a>
            <a href="/training-history" className="btn-ghost text-base">
              Training history &amp; attendance
            </a>
          </div>
        </section>

        {/* ---------- web & seo ---------- */}
        <section id="web" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-20 sm:px-6">
          <SectionHeading
            eyebrow="Web Development & SEO"
            title="Websites people remember"
            sub="Modern, minimalist, lightning-fast websites — with SEO built in from day one, so your customers find you first."
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {WEB_SERVICES.map((item) => (
              <article
                key={item.title}
                className="group rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur transition duration-300 hover:-translate-y-1 hover:border-[#dd2476]/40 hover:bg-white/[0.06]"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#ff512f]/30 bg-[#ff512f]/10 text-[#ff8a5c] transition group-hover:scale-105">
                  <Icon d={item.icon} />
                </span>
                <h3 className="mt-5 text-lg font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#c9ada6]">{item.text}</p>
              </article>
            ))}
          </div>

          {/* process */}
          <ol className="mt-12 grid gap-5 text-left sm:grid-cols-3">
            {[
              {
                step: "01",
                title: "Tell me your goal",
                text: "A shop, a clinic, a school or your personal brand — we agree the pages, look and price clearly before work starts.",
              },
              {
                step: "02",
                title: "I design & build",
                text: "Modern minimalist design, mobile-first, with SEO structure and Google visibility set up properly.",
              },
              {
                step: "03",
                title: "You go live & grow",
                text: "Your website goes live on fast hosting, ready to share with customers — and I stay available for updates.",
              },
            ].map((item) => (
              <li key={item.step} className="rounded-3xl border border-white/10 bg-[#221019]/70 p-6">
                <span className="bg-gradient-to-r from-[#ff512f] to-[#dd2476] bg-clip-text text-3xl font-black text-transparent">
                  {item.step}
                </span>
                <h3 className="mt-3 text-base font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#c9ada6]">{item.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* ---------- free demo offer ---------- */}
        <section id="demo" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-20 sm:px-6">
          <div className="relative overflow-hidden rounded-[2rem] border border-[#ff512f]/30 bg-gradient-to-br from-[#ff512f]/15 via-[#221019] to-[#dd2476]/15 p-8 shadow-2xl shadow-black/30 sm:p-12">
            <div
              aria-hidden="true"
              className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#dd2476]/25 blur-3xl"
            />
            <div className="relative grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
              <div>
                <span className="badge border border-[#ff512f]/40 bg-[#ff512f]/10 text-[#ffb59d]">
                  Free Demo Offer
                </span>
                <h2 className="mt-5 text-3xl font-black tracking-tight text-white sm:text-4xl">
                  Agar aap ko bhi website banwani hai
                  <span className="bg-gradient-to-r from-[#ff512f] to-[#dd2476] bg-clip-text text-transparent">
                    {" "}to rabta karein
                  </span>
                </h2>
                <p className="mt-4 max-w-xl leading-relaxed text-[#e7d5cf]">
                  Pehle <strong className="text-white">free demo design</strong> dekho —
                  pasand aaye to order karo, na aaye to koi majboori nahi.
                  Shop ho, clinic, school ya personal brand, aap ki website modern,
                  mobile-first aur Google par milne wali hogi.
                </p>
                <ul className="mt-6 space-y-2.5 text-sm text-[#e7d5cf]">
                  {[
                    "Free demo design — pehle dekho, phir faisla karo",
                    "SEO shamil, taake customer Google par aap ko dhoond sake",
                    "Saaf qeemat, koi hidden charge nahi — quote ke liye email karein",
                  ].map((line) => (
                    <li key={line} className="flex items-start gap-2.5">
                      <Icon d={ICONS.check} className="mt-0.5 h-4 w-4 shrink-0 text-[#ff8a5c]" />
                      {line}
                    </li>
                  ))}
                </ul>
                <a
                  href={`mailto:${EMAIL}?subject=Free%20Website%20Demo%20Chahiye`}
                  className="btn-primary mt-8 text-base"
                >
                  <Icon d={ICONS.mail} className="h-4 w-4" />
                  Free Demo Ke Liye Rabta Karein
                </a>
              </div>
              <div className="grid gap-4">
                {[
                  {
                    name: "Business Website",
                    text: "Shop, clinic ya office ke liye — home, services, gallery aur contact, mobile-first design ke saath.",
                  },
                  {
                    name: "Portfolio / Personal Brand",
                    text: "Apna kaam duniya ko dikhayein — bilkul is page ki tarah, jo log dekh kar impress hon.",
                  },
                  {
                    name: "Website + SEO Growth",
                    text: "Website ke saath Google visibility — taake log search karein to sab se pehle aap nazar aayein.",
                  },
                ].map((pkg) => (
                  <article
                    key={pkg.name}
                    className="rounded-3xl border border-white/10 bg-[#180c12]/70 p-5 backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:border-[#ff512f]/40"
                  >
                    <h3 className="font-bold text-white">{pkg.name}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#c9ada6]">{pkg.text}</p>
                    <a
                      href={`mailto:${EMAIL}?subject=${encodeURIComponent(pkg.name + " — Quote Chahiye")}`}
                      className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-[#ff8a5c] transition hover:text-[#ffb59d]"
                    >
                      Quote ke liye rabta karein
                      <Icon d={ICONS.arrow} className="h-3.5 w-3.5" />
                    </a>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ---------- featured work ---------- */}
        <section id="work" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-20 sm:px-6">
          <SectionHeading
            eyebrow="Featured Work"
            title="Built by me, used by me daily"
          />
          <div className="mt-12 overflow-hidden rounded-[2rem] border border-white/10 bg-[#221019]/80 shadow-2xl shadow-black/30 backdrop-blur">
            <div className="grid lg:grid-cols-2">
              <div className="p-8 sm:p-10">
                <span className="badge border border-[#ff512f]/40 bg-[#ff512f]/10 text-[#ffb59d]">
                  Web App • Next.js • Cloudflare
                </span>
                <h3 className="mt-5 text-3xl font-extrabold text-white">
                  RESCUE WORKSPACE 1122
                </h3>
                <p className="mt-3 leading-relaxed text-[#c9ada6]">
                  My own professional work-management system — daily journal, community
                  training records, EMT activities, photo &amp; video library, reports
                  and social planning in one private, secure dashboard. Designed,
                  built and deployed by me on a zero-subscription-cost stack.
                </p>
                <ul className="mt-6 space-y-2.5 text-sm text-[#e7d5cf]">
                  {[
                    "18 modules in one modern dashboard",
                    "Google Drive media storage integration",
                    "Private login, mobile-first PWA",
                    "Runs on free-tier cloud — no monthly cost",
                  ].map((line) => (
                    <li key={line} className="flex items-start gap-2.5">
                      <Icon d={ICONS.check} className="mt-0.5 h-4 w-4 shrink-0 text-[#ff8a5c]" />
                      {line}
                    </li>
                  ))}
                </ul>
                <a
                  href={WORKSPACE_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-primary mt-8"
                >
                  Visit RESCUE WORKSPACE 1122
                  <Icon d={ICONS.arrow} className="h-4 w-4" />
                </a>
              </div>
              {/* browser mock */}
              <div className="relative min-h-72 bg-gradient-to-br from-[#ff512f]/25 via-[#2e1622] to-[#dd2476]/25 p-6 sm:p-8" aria-hidden="true">
                <div className="overflow-hidden rounded-2xl border border-white/15 bg-[#180c12]/90 shadow-2xl">
                  <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#ff512f]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#f43f6e]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#dd2476]" />
                    <span className="ml-3 truncate rounded-full bg-white/5 px-3 py-1 text-[11px] text-[#c9ada6]">
                      wasi1122.pages.dev
                    </span>
                  </div>
                  <div className="space-y-3 p-5">
                    <div className="h-4 w-2/3 rounded-full bg-gradient-to-r from-[#ff512f] to-[#dd2476]" />
                    <div className="h-3 w-1/2 rounded-full bg-white/15" />
                    <div className="grid grid-cols-3 gap-3 pt-2">
                      {["Journal", "Training", "Reports"].map((label) => (
                        <div key={label} className="rounded-xl border border-white/10 bg-white/5 p-3">
                          <div className="h-6 w-6 rounded-lg bg-gradient-to-br from-[#ff512f] to-[#dd2476]" />
                          <p className="mt-2 text-[11px] font-semibold text-[#f3e6e0]">{label}</p>
                        </div>
                      ))}
                    </div>
                    <div className="h-3 w-3/4 rounded-full bg-white/10" />
                    <div className="h-3 w-1/3 rounded-full bg-white/10" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* skills */}
          <div className="mt-14 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#ff8a5c]">Skills</p>
            <div className="mx-auto mt-6 flex max-w-3xl flex-wrap justify-center gap-2.5">
              {SKILLS.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-medium text-[#f3e6e0] transition hover:border-[#ff512f]/50 hover:bg-[#ff512f]/10"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- why me ---------- */}
        <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <SectionHeading eyebrow="Why Choose Me" title="Trust earned on duty" />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {WHY.map((item) => (
              <article
                key={item.title}
                className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur transition duration-300 hover:-translate-y-1 hover:border-[#ff512f]/40"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#ff512f] to-[#dd2476] text-white">
                  <Icon d={ICONS.check} className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-base font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#c9ada6]">{item.text}</p>
              </article>
            ))}
          </div>
        </section>

        {/* ---------- contact ---------- */}
        <section id="contact" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-24 pt-4 sm:px-6">
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#ff512f] to-[#dd2476] px-6 py-14 text-center shadow-2xl shadow-[#dd2476]/30 sm:px-10">
            <div
              aria-hidden="true"
              className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/15 blur-2xl"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-black/15 blur-2xl"
            />
            <div className="relative">
              <h2 className="mx-auto max-w-2xl text-3xl font-black tracking-tight text-white sm:text-4xl">
                Let&apos;s train your team — or build your website.
              </h2>
              <p className="mx-auto mt-4 max-w-xl leading-relaxed text-white/85">
                One email is all it takes. Tell me what you need, and I will reply
                with a clear plan.
              </p>
              <a
                href={`mailto:${EMAIL}?subject=Training%20%2F%20Website%20Enquiry`}
                className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-7 py-3 text-base font-bold text-[#b81c60] shadow-lg transition hover:scale-[1.02] hover:brightness-95"
              >
                <Icon d={ICONS.mail} className="h-5 w-5" />
                {EMAIL}
              </a>
              <p className="mt-5 text-sm font-medium text-white/75">
                Waseem Akram • Rescue 1122 Minchinabad, Pakistan
              </p>
            </div>
          </div>
        </section>

        <footer className="border-t border-white/5 py-8">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-center text-sm text-[#ab8f88] sm:flex-row sm:px-6 sm:text-left">
            <p>
              © {new Date().getFullYear()} Waseem Akram — EMT &amp; Community Instructor,
              Rescue 1122 Minchinabad.
            </p>
            <p className="font-semibold text-[#c9ada6]">Saving lives. Building the web.</p>
          </div>
        </footer>
      </div>
    </div>
  );
}
