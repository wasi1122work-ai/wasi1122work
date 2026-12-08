# RESCUE WORKSPACE 1122

**Personal Professional Work Management System for Waseem Akram (Wasi) — EMT and Community Instructor, Rescue 1122 Minchinabad.**

One private website to record daily work, training sessions, EMT activities, photos and videos, and to prepare weekly and monthly reports — without paying for any subscription.

> **Zero-cost rule (non-negotiable):** this project runs entirely on free tiers. No paid trials, no subscriptions, no paid APIs, no paid hosting, no automatic billing, no credit card. If any step — in setup or in daily use — asks for billing or card details, **STOP and do not proceed.**

---

## Who it is for

- **Waseem Akram (Wasi)** — EMT at Rescue 1122 Minchinabad, and Community Instructor for CPR, First Aid, Fire Safety, Road Safety and Disaster Preparedness.
- Any developer helping Wasi maintain or extend the system.

The site is **private by default**: only Wasi logs in. Nothing is public unless he deliberately shares it.

---

## The 18 modules

| # | Module | What it does |
|---|--------|--------------|
| 1 | **Dashboard** | Totals at a glance — journal entries, training sessions, participants, EMT activities, media, Drive storage used vs quota, recent entries, upcoming events |
| 2 | **Daily Work Journal** | Date/time-stamped work entries with category, location, tags, notes and attached photos/videos |
| 3 | **Community Training** | Record of community training sessions (institution, date, participants, topic, feedback, achievements) |
| 4 | **CPR & BLS Training** | CPR and Basic Life Support sessions |
| 5 | **First Aid Awareness** | First Aid training and awareness sessions |
| 6 | **Fire Safety Training** | Fire safety sessions, including fire extinguisher demonstrations |
| 7 | **Road Safety Campaigns** | Road safety awareness campaigns |
| 8 | **EMT Activities** | Ambulance duty, medical response training, practical demonstrations, equipment inspection, professional development, emergency preparedness, skills development |
| 9 | **Events & Campaigns** | Planned and completed events and campaigns |
| 10 | **Photo Gallery** | All uploaded photos, organised by work, training and event |
| 11 | **Video Library** | All uploaded videos |
| 12 | **Documents & Reports** | Documents and generated reports |
| 13 | **Weekly Reports** | Week-by-week summary of work and training, downloadable as CSV |
| 14 | **Monthly Reports** | Month-by-month summary, downloadable as CSV |
| 15 | **AI Assistant** | Ask questions about the recorded work (optional — works without an AI key; see below) |
| 16 | **AI Content Studio** | Draft captions and posts for social media. **Drafts only — manual approval only, never auto-publish.** |
| 17 | **Social Media Planner** | Plan posts for Facebook, Instagram, TikTok and YouTube; track status: Draft → Ready → Posted |
| 18 | **Settings** | Admin account, Google Drive connection, storage/quota display, backup & export |

### Training types (all 10)

CPR · Basic Life Support · First Aid · Fire Safety · Fire Extinguisher Demonstration · School Safety · College Awareness · Road Safety · Disaster Preparedness · Community Awareness

### Journal categories (all 10)

Duty · Training · CPR · First Aid · Fire Safety · Road Safety · Awareness · Operation · Community · Other

---

## Key features

- **Daily Work Journal** — quick entries with date, time, title, description, category, location, tags and notes, with media attached.
- **Training records** — all 10 training types above, with institution, participants, topic, instructor, feedback and achievements.
- **EMT activities** — ambulance duty and professional activities recorded **with no patient-identifiable data**. Never enter a patient's name, CNIC, phone number, address, medical details or anything that could identify a patient. (See *Security & privacy* below.)
- **Media on Google Drive** — photos and videos are stored in Wasi's own personal Google Drive (via OAuth, server-side only), not on the website's server. The dashboard shows Drive quota used vs total, and warns before the quota runs out. Uploads stop safely when quota is full — **nothing is ever auto-deleted**.
- **Optional AI** — the AI Assistant and AI Content Studio work **without an API key** (built-in templates and local helpers). If Wasi ever adds an OpenAI-compatible API key, AI features get smarter — but the key is optional, and the app never requires it.
- **Content Studio — manual approval only** — AI drafts captions and posts, but nothing is ever published automatically. Wasi reviews every post and shares it himself. Posting to social media is always a manual action by Wasi.
- **Backup / export / restore** — export all data as JSON (full backup) or CSV (reports). Restore from a backup file. Backups live in Wasi's own Drive, so his data is never locked inside the app.
- **Storage-provider abstraction** — media storage goes through one provider interface (`src/lib/storage/`). Google Drive is the provider today; another provider can be swapped in later without rewriting the app. This is what makes the system portable.

---

## Tech stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Framework | Next.js (App Router) | **15.5.2 — PINNED** |
| UI | React | 19 |
| Language | TypeScript | 5.8, strict mode |
| Styling | Tailwind CSS | v4 |
| Validation | zod | 3.24 |
| Hosting | Cloudflare Pages (Free) | via `@cloudflare/next-on-pages` 1.13.16 |
| Backend | Cloudflare Workers (Free) | via Pages Functions / next-on-pages |
| Database | Cloudflare D1 (Free) | bound as `DB` in `wrangler.toml` |
| Media storage | Personal Google Drive | OAuth, server-side only |
| Source control | GitHub | Free private repo |
| CLI / deploys | wrangler | 4 |

### Zero-cost table

| Service | Free tier | Used for | Billing / card required? |
|---------|-----------|----------|--------------------------|
| Cloudflare Pages | Free | Hosting the website | **No** |
| Cloudflare Workers | Free | Server-side API (Pages Functions) | **No** |
| Cloudflare D1 | Free | Database (journal, training, media records, settings) | **No** |
| Google Drive | Free (15 GB with a Google account) | Storing photos, videos, documents | **No** |
| Google Cloud / Drive API | Free (no billing enabled) | OAuth login to connect Drive | **No** |
| GitHub | Free private repo | Source code + automatic deploys | **No** |
| AI (optional) | None needed | AI features work without a key | **No** |

> If any screen during setup asks for billing details or a credit card, **stop**. That screen is not part of this project. See `DEPLOYMENT.md` §9.

### Pinned Next.js version — read this before upgrading

**Next.js is pinned at 15.5.2 on purpose.** `@cloudflare/next-on-pages` 1.13.16 supports at most Next 15.5.2. Do **not** upgrade Next alone.

- **npm advisory:** npm reports Next 15.5.2 has CVE-2025-66478 and suggests upgrading. The patched Next version needs a newer next-on-pages.
- **Correct upgrade path:** upgrade `@cloudflare/next-on-pages` **first**, then Next, **together**, and test a full deploy. Never upgrade Next by itself.
- **OpenNext:** Cloudflare now recommends the OpenNext adapter (<https://opennext.js.org/cloudflare>) for new projects. This project uses next-on-pages 1.13.16, which still works. Migrating to OpenNext later is a **deployment-adapter change, not an app rewrite** — the pages, API routes and database code stay the same.

### Install quirk (`.npmrc`)

The project has `.npmrc` with `legacy-peer-deps=true`. This is needed because `@cloudflare/next-on-pages` 1.13 wants `@cloudflare/workers-types` v4 (types-only) while wrangler 4 wants v5. The mismatch is types-only and harmless at runtime. Do not remove this setting without checking the install still works.

---

## Project structure

```
rescue-workspace-1122/
├── README.md                  # This file
├── DEPLOYMENT.md              # Step-by-step setup guide (for Wasi)
├── package.json               # Scripts, dependencies, pinned versions
├── .env.example               # Every environment variable, with blanks
├── .npmrc                     # legacy-peer-deps=true (see quirk above)
├── wrangler.toml              # Cloudflare config: D1 binding `DB`, Pages settings
├── next.config.ts             # Next.js config (default output; next-on-pages handles the build)
├── postcss.config.mjs         # Tailwind v4 / PostCSS
├── tsconfig.json              # TypeScript strict
├── migrations/                # D1 schema migrations (SQL) — applied with wrangler d1 migrations
├── public/
│   └── icons/                 # App icons / PWA assets
└── src/
    ├── app/                   # Next.js App Router pages + API routes
    │   ├── journal/           # Daily Work Journal
    │   ├── training/          # Community Training
    │   ├── cpr/               # CPR & BLS Training
    │   ├── first-aid/         # First Aid Awareness
    │   ├── fire-safety/       # Fire Safety Training
    │   ├── road-safety/       # Road Safety Campaigns
    │   ├── emt/               # EMT Activities
    │   ├── events/            # Events & Campaigns
    │   ├── gallery/           # Photo Gallery
    │   ├── videos/            # Video Library
    │   ├── documents/         # Documents & Reports
    │   ├── reports/           # Weekly & Monthly Reports
    │   ├── ai-assistant/      # AI Assistant
    │   ├── ai-studio/         # AI Content Studio
    │   ├── social-planner/    # Social Media Planner
    │   ├── settings/          # Settings (Drive, backup, account)
    │   ├── login/             # Admin login
    │   └── api/               # API routes, incl. /api/drive/callback (Google OAuth)
    ├── components/            # Shared React components
    └── lib/
        ├── types.ts           # Shared types — single source of truth (see below)
        └── storage/           # Storage-provider abstraction (Google Drive provider lives here)
```

### Where things live

| Thing | Location |
|-------|----------|
| D1 database schema | `migrations/` (SQL migration files) |
| API routes | `src/app/api/` (including `/api/drive/callback` for Google OAuth) |
| Storage providers | `src/lib/storage/` (Drive provider + the abstraction interface) |
| Shared types | `src/lib/types.ts` |
| Docs | `README.md` and `DEPLOYMENT.md` at the project root |
| Environment variables | `.env.example` (template) → `.env.local` (local, never committed) → Cloudflare Pages dashboard (production) |

### Shared types (`src/lib/types.ts`)

The single source of truth used by both the frontend pages and the API routes. Do not change a field name without updating both sides. Key types:

- `JournalEntry` — date, time, title, description, `JournalCategory`, location, tags, notes, `mediaIds`
- `TrainingSession` — `TrainingType`, institution, training date, location, participants, topic, instructor, feedback, achievements, `mediaIds`
- `EmtActivity` — `EmtActivityType`, date, title, description, location, notes, `mediaIds`
- `EventItem`, `MediaFile` (with `driveFileId`), `SocialPost` (platform, caption, hashtags, `WorkStatus`, `scheduledFor`)
- `DashboardStats`, `DriveStatus`, `BackupStatus` — what the Dashboard and Settings pages display

---

## Local development quickstart

**Requirements:** Node.js 18.18 or newer (`node -v` to check). No other accounts needed for local work.

```bash
# 1. Install dependencies
npm install

# 2. Copy the environment template (never commit real secrets)
cp .env.example .env.local

# 3. Fill in .env.local for local use (see .env.example comments).
#    For local dev you can leave the Google/AI values empty.

# 4. Start the dev server
npm run dev
# Open http://localhost:3000
```

> **Local-dev limit (honest note, verified 8 Dec 2026):** `npm run dev` renders the
> pages, but API calls that need the database return a clear 503 error locally —
> the Cloudflare dev-platform shim (`setupDevPlatform`) does not inject the D1
> binding with this toolchain version (Next 15.5.2 + next-on-pages 1.13.16 +
> wrangler 4). Login and data features work fully once the site is deployed to
> Cloudflare Pages, where the D1 binding is provided natively. Use local dev
> for UI work and `npm run build` / `npm run typecheck` for verification.

### Local Pages + D1 flow (tests the real Cloudflare setup on your machine)

```bash
# Apply the D1 migrations to the local database
npm run db:migrate:local

# Build the site the way Cloudflare Pages does
npm run pages:build

# Run it locally through wrangler (Pages dev server)
npx wrangler pages dev
```

> **Same limit applies here:** `wrangler pages dev` serves the static pages, but
> with wrangler 4 it does not serve this adapter's API routes locally (they
> 404). The API routes are emitted correctly and are served by the deployed
> Cloudflare Pages project (Git integration) — that is the supported path, and
> DEPLOYMENT.md §5–§6 verifies login, upload and backup on the live site.

### Other useful commands

```bash
npm run build            # Plain Next.js production build
npm run typecheck        # tsc --noEmit (TypeScript strict check)
npm run start            # Serve a plain Next.js production build
npm run db:migrate:remote  # Apply D1 migrations to the LIVE database (careful!)
```

---

## Environment variables

Every variable is listed in `.env.example` with a comment. Summary:

| Variable | Where it is used | Required? |
|----------|------------------|-----------|
| `NEXT_PUBLIC_APP_URL` | Public base URL of the site (local: `http://localhost:3000`; production: `https://rescue-workspace-1122.pages.dev`) | Yes |
| `ADMIN_USERNAME` | Username of the single admin account (Wasi) | Yes — first run |
| `ADMIN_PASSWORD` | Password for first-run admin creation. **Remove this variable after the first login** — the server hashes it (PBKDF2, WebCrypto) into D1. | First run only |
| `SESSION_SECRET` | Signs session cookies. Generate with `openssl rand -hex 32`. Never share it. | Yes |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID (from Google Cloud Console) | For Drive |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret — server-side only, never in frontend code | For Drive |
| `GOOGLE_REDIRECT_URI` | OAuth callback URL. Local: `http://localhost:3000/api/drive/callback`. Production: `https://rescue-workspace-1122.pages.dev/api/drive/callback` | For Drive |
| `GOOGLE_DRIVE_ROOT_FOLDER_ID` | Optional Drive folder ID to store all uploads under | No |
| `AI_API_BASE_URL` / `AI_API_KEY` / `AI_MODEL` | Optional OpenAI-compatible AI endpoint. **Leave empty to run fully without an AI key.** | No |

D1 needs **no** environment variable — it is bound via `wrangler.toml` as binding `DB`. The OAuth refresh token is stored in D1 by the connect flow — never paste it anywhere.

---

## Security & privacy notes

- **Private login:** a single admin account (Wasi). There is no public access by default — nobody can open the site and see the work without logging in.
- **No patient data:** EMT activity records must never contain patient-identifiable information — no patient names, CNIC numbers, phone numbers, addresses, or medical details. Record the *activity* (duty, training, demonstration, inspection), not the patient.
- **Consent before public sharing:** photos or videos that show other people (children, patients, bystanders) must only be shared publicly with their consent. The Social Media Planner and Content Studio only *prepare* posts — Wasi shares them himself, and checks consent first.
- **Secrets stay server-side:** `GOOGLE_CLIENT_SECRET`, `SESSION_SECRET` and `ADMIN_PASSWORD` are never put in frontend code, never committed to Git, and never pasted into chat or into the website itself. `.gitignore` excludes `.env`, `.env.local`, `.env.*.local`, `.dev.vars` and `data/` / `uploads/`.
- **First-run password flow:** set `ADMIN_PASSWORD` once, log in, then **remove the variable** from Cloudflare. The hashed password lives in D1 after that.
- **Sessions:** signed cookies (PBKDF2-hashed admin password, WebCrypto). Log out on shared computers.

---

## Backup & ownership notes

- **Export JSON regularly** (Settings → Backup): a full export of every record — journal, training, EMT activities, events, media records, social posts. Download it and keep a copy.
- **Export CSV** from Weekly / Monthly Reports for records and printing.
- **Restore** from a previously exported JSON backup (Settings → Restore).
- **Your data is yours:** the database export (JSON) and the media files (in your own Google Drive) mean the whole workspace can be moved elsewhere. Nothing is locked into Cloudflare or any vendor — see `DEPLOYMENT.md` §10 (Moving away / portability).
- **Uploads stop safely when Drive quota is full** — the app warns first, then refuses new uploads. It never deletes old files to make room.

---

## Deployment

Full step-by-step instructions — written for Wasi, assuming no developer experience — are in **[DEPLOYMENT.md](DEPLOYMENT.md)**. It covers GitHub, Cloudflare (Pages + D1), Google Cloud (Drive OAuth), first login, verification checklist, daily use, troubleshooting, costs ($0) and moving away.

---

## Licence / ownership

Private project for Waseem Akram, Rescue 1122 Minchinabad. Not for public distribution.
