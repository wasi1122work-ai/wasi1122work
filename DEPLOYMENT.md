# DEPLOYMENT.md — RESCUE WORKSPACE 1122

**Step-by-step setup guide for Wasi (Waseem Akram).**

You will do these steps yourself, in order. You do **not** need to be a developer — every step says exactly where to click and what to paste. Where a step needs typing on a computer, it says so.

> **The zero-cost rule — read first:** every service in this guide is free. You will **never** need a credit card, a paid trial, or a subscription. **If any screen asks for billing details or a credit card, STOP. Do not enter card details. Do not continue.** That screen is not part of this project. (See §9, Costs.)

> **Passwords and secrets:** nobody — not Muse, not any helper — will ever ask you for your passwords or secret keys, in chat or anywhere else. You create them yourself, and you paste them **only** into the Cloudflare or Google dashboards named in this guide. Never paste a secret into the website itself, into a chat message, or into an email.

> **Roman Urdu note (ghalti se bachne ke liye):** har step mein jo URL diya hai, wohi kholein — Google par search karke kisi aur page par na jayein. Aur jo value paste karni hai, woh copy-paste karein, haath se type na karein — ek harf ki ghalti bhi kaam kharab kar deti hai.

---

## 0. What you need before starting

| You need | Where to get it | Cost |
|----------|----------------|------|
| A Google account (your Gmail) | You already have one | Free |
| A GitHub account | <https://github.com/signup> — choose a username, email and password | Free |
| A Cloudflare account | <https://dash.cloudflare.com/sign-up> — email + password | Free |
| A computer with internet | For the one-time setup (Steps 2–5). Daily use works from your phone browser afterwards. | — |
| The project code | Already on this computer, in the `rescue-workspace-1122` folder | — |

You also need **Git** installed on the computer for Step 2. Check by opening a terminal and typing `git --version`. If it says "command not found", install Git from <https://git-scm.com/downloads> first.

**Time needed:** about 1–2 hours the first time, done once.

---

## 1. Overview — the order of work

1. **GitHub** — create a free private repo, upload the code.
2. **Cloudflare** — create a D1 database, connect the Pages project to GitHub, set environment variables.
3. **Google Cloud** — create a free project, enable the Drive API, create OAuth credentials.
4. **Deploy** — trigger the deploy, log in, connect Google Drive, verify.
5. **Verify** — run the checklist in §6.

Do the steps in this order. Step 3 (Google) gives you two values you need in Step 2, so if you prefer, do Step 3 first and then Step 2 — just don't skip anything.

---

## 2. GitHub — create a private repo and upload the code

### 2.1 Create the repository

1. Log in to GitHub: <https://github.com>
2. Click the **+** (top right) → **New repository**. Or open directly: <https://github.com/new>
3. Fill in:
   - **Repository name:** `rescue-workspace-1122`
   - **Description:** `RESCUE WORKSPACE 1122 — Personal Professional Work Management System` (optional)
   - **Private** — select **Private** (not Public). Your work data and code stay yours.
   - **Do NOT** tick "Add a README file", "Add .gitignore" or "Choose a license". Leave them all empty — the project already has these files.
4. Click **Create repository**.
5. GitHub shows a page with setup commands. **Keep this page open** — you need the repository address from it. It looks like:
   `https://github.com/YOUR-USERNAME/rescue-workspace-1122.git`

### 2.2 Upload the project code (terminal, on the computer)

Open a terminal in the project folder (`rescue-workspace-1122`) and run these commands, one by one. Replace `YOUR-USERNAME` with your GitHub username.

```bash
# Go into the project folder (adjust the path if yours is different)
cd ~/workspace/rescue-workspace-1122

# Start git in this folder (only needed the very first time)
git init

# Add all project files
git add .

# Save this version with a message
git commit -m "Initial commit: RESCUE WORKSPACE 1122"

# Tell git where your GitHub repo is (use YOUR username)
git remote add origin https://github.com/YOUR-USERNAME/rescue-workspace-1122.git

# Set the main branch name
git branch -M main

# Upload the code to GitHub
git push -u origin main
```

GitHub may ask you to sign in in the browser the first time — that is normal. Allow it.

### 2.3 Confirm the code is there — and that secrets are NOT

1. Open your repo page: `https://github.com/YOUR-USERNAME/rescue-workspace-1122`
2. You should see the files: `README.md`, `DEPLOYMENT.md`, `package.json`, `src/`, `migrations/`, and others.
3. **Check this:** there must be **NO** file named `.env` or `.env.local` in the list. The project's `.gitignore` already blocks them, so they are never uploaded. If you ever see a `.env` file on GitHub, tell Muse immediately and do not share the repo link with anyone until it is removed.
4. The file `.env.example` **should** be there — that is only the template with blank values, and it is safe.

> **Roman Urdu:** `.env` file mein aapke secret hotay hain — woh kabhi GitHub par nahi jana chahiye. `.gitignore` is ka khayal rakhta hai, lekin aik dafa list mein dekh lena ke `.env` nazar na aaye.

### Later code updates

Whenever the code changes and you want the live site updated, run from the project folder:

```bash
git add .
git commit -m "Describe what changed"
git push
```

Cloudflare rebuilds and redeploys the site automatically after every push.

---

## 3. Cloudflare — account, D1 database, Pages project

### 3.1 Create the free account

1. Open <https://dash.cloudflare.com/sign-up>
2. Enter your email and a password, click **Create Account**.
3. Confirm your email if Cloudflare asks.
4. **No card is needed.** If any page asks for payment details, you are on the wrong page — stop and go back to the dashboard: <https://dash.cloudflare.com>

### 3.2 Create the D1 database

You can do this from the terminal (needs `wrangler` — it is installed with the project: `npm install` first) or from the dashboard.

**Terminal way (recommended):**

```bash
cd ~/workspace/rescue-workspace-1122
npx wrangler d1 create rescue-workspace-1122
```

Wrangler prints something like:

```
✅ Successfully created DB 'rescue-workspace-1122'
...
database_id = "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
```

**Copy the `database_id` value** — you need it in the next step.

**Dashboard way (if the terminal does not work):**

1. Open <https://dash.cloudflare.com> → left menu **Workers & Pages** → **D1**.
2. Click **Create database**, name it `rescue-workspace-1122`, click **Create**.
3. Click the database name, and copy the **Database ID** shown on its page.

### 3.3 Put the database_id into wrangler.toml

Open the file `wrangler.toml` in the project folder. It already contains a D1 block, with the database_id shown as the placeholder `REPLACE_WITH_YOUR_D1_DATABASE_ID`. Replace that placeholder with the real `database_id` you copied in Step 3.2, so the block reads:

```toml
[[d1_databases]]
binding = "DB"
database_name = "rescue-workspace-1122"
database_id = "PASTE_YOUR_DATABASE_ID_HERE"
```

- Change **only** the `database_id` line. Leave `binding = "DB"` and `database_name` exactly as they are.
- Save the file, then commit and push so Cloudflare sees it:

```bash
git add wrangler.toml
git commit -m "Add D1 database_id"
git push
```

> `binding = "DB"` must stay exactly as written — the app's code and the `db:migrate` scripts use the binding name `DB`.

### 3.4 Run the database migrations (create the tables)

In the terminal, from the project folder:

```bash
# Apply the migrations to the LIVE (remote) database
npm run db:migrate:remote
```

You should see each migration in `migrations/` applied successfully. This creates the tables for journal entries, training sessions, EMT activities, events, media, social posts and settings.

If it says the database was not found, check that the `database_id` in `wrangler.toml` matches the one from Step 3.2 exactly.

### 3.5 Create the Pages project and connect it to GitHub

1. Open <https://dash.cloudflare.com> → left menu **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. If asked, connect your GitHub account and allow Cloudflare to see your repositories.
3. Select the repository **`rescue-workspace-1122`**, click **Begin setup**.
4. Project settings — fill in exactly:
   - **Project name:** `rescue-workspace-1122`
   - **Production branch:** `main`
   - **Framework preset:** choose **Next.js** (or "None" if Next.js is not listed — the build command below is what matters).
   - **Build command:** `npx @cloudflare/next-on-pages`
   - **Build output directory:** leave as the default (next-on-pages handles the output — do not set `.next` or `out`).
5. **Do not click Deploy yet** — first add the environment variables in Step 3.6 below (you can add them now, on this same setup page, under **Environment variables**).

### 3.6 Set the environment variables in Cloudflare

In the Pages project setup (or later under **Workers & Pages → rescue-workspace-1122 → Settings → Environment variables → Production**), add **each** variable below. For every row: click **Add variable**, paste the **name** exactly, paste the **value**, save.

| Variable name | Value to paste | Notes |
|---|---|---|
| `NEXT_PUBLIC_APP_URL` | `https://rescue-workspace-1122.pages.dev` | No trailing slash. This is your live site address. |
| `ADMIN_USERNAME` | `admin` | Your login username. You may choose another name — remember it. |
| `ADMIN_PASSWORD` | `PASTE_A_PASSWORD_YOU_CHOOSE_HERE` | **Choose this password yourself.** Make it long (12+ characters, mix of letters and numbers). You will use it only for the first login. |
| `SESSION_SECRET` | `PASTE_THE_OUTPUT_OF_THE_COMMAND_BELOW` | Generate it — do not invent it by typing. |
| `GOOGLE_CLIENT_ID` | `PASTE_YOUR_GOOGLE_CLIENT_ID_HERE` | From Google Cloud, Step 4.4. Leave empty for now if you have not done Step 4 yet; add it afterwards. |
| `GOOGLE_CLIENT_SECRET` | `PASTE_YOUR_GOOGLE_CLIENT_SECRET_HERE` | From Google Cloud, Step 4.4. Same as above. |
| `GOOGLE_REDIRECT_URI` | `https://rescue-workspace-1122.pages.dev/api/drive/callback` | Must match **exactly** the redirect URI you register in Google Cloud (Step 4.4). Copy-paste it, do not type it. |
| `GOOGLE_DRIVE_ROOT_FOLDER_ID` | *(leave empty)* | Optional. Only fill this in later if you want uploads in one specific Drive folder. |
| `AI_API_BASE_URL` | *(leave empty)* | Optional AI. Leave empty — the app works fully without an AI key. |
| `AI_API_KEY` | *(leave empty)* | Optional AI. Leave empty. |
| `AI_MODEL` | *(leave empty)* | Optional AI. Leave empty. |

**Generate SESSION_SECRET** — run this in the terminal and copy the output (a long line of letters and numbers):

```bash
openssl rand -hex 32
```

Paste that output as the value of `SESSION_SECRET`. Never share this value with anyone.

**About ADMIN_PASSWORD — very important:**

- It is used **only for the first login**. On first login the server hashes it (PBKDF2) and stores the hash in the D1 database.
- **After your first successful login, remove `ADMIN_PASSWORD` from the Cloudflare environment variables** (Settings → Environment variables → delete that one variable) and redeploy. The hashed password in the database keeps working, and the plain password is then nowhere.
- If you ever forget the admin password later, you can set `ADMIN_PASSWORD` again temporarily, log in, and remove it again.

### 3.7 Deploy

Click **Save and Deploy** (or **Create deployment**). Cloudflare builds the site — this takes a few minutes. Wait until it says the deployment succeeded.

If the build fails, see §8 Troubleshooting first — the most common cause is a missing D1 `database_id`.

---

## 4. Google Cloud — Drive API and OAuth credentials

This connects the site to **your own** Google Drive so photos and videos are stored there. Google Cloud is free for this — **do not enable billing at any point.**

### 4.1 Create a free Google Cloud project

1. Open <https://console.cloud.google.com> and sign in with your Gmail.
2. If a "Welcome" screen appears, close it. Click the project dropdown at the top (it may say "Select a project" or show a project name).
3. Click **New Project**.
   - **Project name:** `rescue-workspace-1122`
   - Leave organisation as it is. Click **Create**.
4. Wait a few seconds, then make sure the new project is selected in the top dropdown (it should say `rescue-workspace-1122`).

> If Google ever shows a page asking for billing or a credit card during this section, **stop — do not enter card details**. The Drive API and OAuth used here do not need billing. Close that page and go back to <https://console.cloud.google.com>.

### 4.2 Enable the Google Drive API

1. Open the API Library for Drive directly: <https://console.cloud.google.com/apis/library/drive.googleapis.com>
   (Make sure the `rescue-workspace-1122` project is selected at the top.)
2. Click **Enable**.
3. Wait until it says the API is enabled.

### 4.3 Configure the OAuth consent screen

1. Open <https://console.cloud.google.com/apis/credentials>
2. On the left, click **OAuth consent screen** (or, if asked, click **Get Started**).
3. Fill in:
   - **App name:** `Rescue Workspace 1122`
   - **User support email:** your Gmail address.
   - **Developer contact email:** your Gmail address.
4. **Audience:** select **External** (this is your personal app, not a Google Workspace organisation app). Click **Create** / **Save**.
5. On the **Audience** / **Test users** section, click **Add users** and add **your own Gmail address** as a test user, then save.
   - **Why:** an app in "Testing" mode can only be used by listed test users. Adding your own Gmail is what lets you connect your Drive.
   - **Roman Urdu:** apni Gmail ko test user mein zaroor add karein — warna Drive connect nahi hoga aur "access blocked" aayega.
6. **Scopes:** you do not need to add any scopes manually for this project — the app requests Drive access during the login flow. If the console asks you to add scopes, leave them as they are and continue.

### 4.4 Create the OAuth client ID (Web application)

1. Still on <https://console.cloud.google.com/apis/credentials> (project `rescue-workspace-1122` selected).
2. Click **+ Create Credentials** (top) → **OAuth client ID**.
3. **Application type:** select **Web application**.
4. **Name:** `Rescue Workspace 1122 Web`
5. Under **Authorized redirect URIs**, click **Add URI** and paste **exactly**:

   ```
   https://rescue-workspace-1122.pages.dev/api/drive/callback
   ```

   - Copy-paste this. It must match the `GOOGLE_REDIRECT_URI` value in Cloudflare (Step 3.6) **character for character** — same `https`, same domain, same `/api/drive/callback`. A single different letter causes a `redirect_uri_mismatch` error.
   - Do **not** add a URI for `localhost` here unless a developer asks for it for local testing.
6. Click **Create**.
7. Google shows a box with **Client ID** and **Client secret**. Copy both.
   - **Client ID** looks like: `YOUR_GOOGLE_OAUTH_CLIENT_ID`
   - **Client secret** looks like: `YOUR_GOOGLE_OAUTH_CLIENT_SECRET`

### 4.5 Put the Google values into Cloudflare

1. Open <https://dash.cloudflare.com> → **Workers & Pages** → **`rescue-workspace-1122`** → **Settings** → **Environment variables** → **Production**.
2. Add / edit:
   - `GOOGLE_CLIENT_ID` → paste the Client ID from Step 4.4.
   - `GOOGLE_CLIENT_SECRET` → paste the Client secret from Step 4.4.
   - `GOOGLE_REDIRECT_URI` → must already be `https://rescue-workspace-1122.pages.dev/api/drive/callback` (from Step 3.6). Check it matches Step 4.4 exactly.
3. Save, then redeploy: go to **Deployments** → click the latest deployment → **Retry deployment** (or push any small commit to GitHub — a redeploy picks up the new variables).

> **Warning:** never paste the Client ID or Client secret into the website, into a chat message, or into an email. They go only into the Cloudflare dashboard.

---

## 5. First login and connecting Google Drive

### 5.1 Open the site and log in

1. Open <https://rescue-workspace-1122.pages.dev>
2. You should see the login page. Log in with:
   - **Username:** the `ADMIN_USERNAME` you set (`admin` unless you changed it).
   - **Password:** the `ADMIN_PASSWORD` you chose in Step 3.6.
3. If login works, you are on the Dashboard.

### 5.2 Remove ADMIN_PASSWORD (do this now, not later)

1. In Cloudflare: **Workers & Pages → `rescue-workspace-1122` → Settings → Environment variables → Production**.
2. Delete the `ADMIN_PASSWORD` variable. Save.
3. Redeploy (Deployments → Retry deployment, or `git push` any small change).
4. Log in again to confirm the password still works — it will, because the hashed password is stored in D1.

### 5.3 Connect Google Drive (from Settings)

1. On the site, open **Settings**.
2. Find the **Google Drive** section. It should say **Not connected**.
3. Click **Connect Google Drive**.
4. Google asks you to choose an account — pick **your Gmail** (the same one you added as a test user in Step 4.3).
5. Google shows a warning screen ("Google hasn't verified this app") — this is normal for a personal app in testing mode. Click **Advanced** → **Go to Rescue Workspace 1122 (unsafe)** to continue.
6. Google asks for permission to access your Drive — click **Allow**.
7. You return to Settings, and it should now say **Connected**, showing your Gmail address and your Drive quota (used / total).

### 5.4 Verify an upload lands in Drive

1. On the site, open **Daily Work Journal** → add a test entry (title: `Test entry`, any category) and attach one photo.
2. Save it.
3. Open your Google Drive (<https://drive.google.com>) in another tab. The photo should appear there (in the app's folder, or in the folder set by `GOOGLE_DRIVE_ROOT_FOLDER_ID` if you set one).
4. Back on the site, the Dashboard should show the storage used increasing slightly, and the photo in the **Photo Gallery**.

If the photo is in Drive, everything works. You can delete the test journal entry afterwards.

---

## 6. Verify checklist

Tick each one before calling the setup finished:

- [ ] Site opens at <https://rescue-workspace-1122.pages.dev> and the login page appears.
- [ ] Login works with the admin username and password.
- [ ] `ADMIN_PASSWORD` removed from Cloudflare variables and site redeployed; login still works.
- [ ] Dashboard loads and shows zeros / empty lists (no errors).
- [ ] Google Drive shows **Connected** in Settings, with your Gmail and quota.
- [ ] A journal entry saves, and appears in the Journal list.
- [ ] A photo upload appears in your Google Drive.
- [ ] Weekly report downloads as CSV (Reports → Weekly → Download CSV).
- [ ] Backup export downloads a JSON file (Settings → Backup → Export).
- [ ] The GitHub repo is **Private** and contains **no** `.env` file.

---

## 7. Daily use

### Adding work

- **Journal:** Daily Work Journal → **New entry** → date, time, title, description, category, location → attach photos/videos → Save.
- **Training:** Community Training (or CPR / First Aid / Fire Safety / Road Safety) → **New session** → type, institution, date, participants, topic → Save.
- **EMT activity:** EMT Activities → **New activity** → type, date, title, description → Save.
  - **Never type a patient's name, CNIC, phone, address or medical details.** Record the activity, not the patient.
- **Events:** Events & Campaigns → **New event**.

### Sharing to social media (manual — always)

1. **Social Media Planner** (or AI Content Studio) → prepare the post: choose platform (Facebook / Instagram / TikTok / YouTube), write or accept an AI-drafted caption and hashtags.
2. Check the post yourself — photo, caption, and that everyone visible in it has consented.
3. Mark it **Ready**, then share it yourself from your phone: open the platform's app and post it, or use the share button. **The site never posts for you.** Nothing is auto-published, ever.
4. Mark it **Posted** in the planner so your record stays accurate.

### Backing up (do this regularly)

- **Settings → Backup → Export JSON** — downloads a full backup of all records. Save it somewhere safe (your Drive, or your computer). Do this at least once a week.
- **Reports → Weekly / Monthly → Download CSV** — for printed records.
- If Drive quota gets low, the Dashboard warns you. Export a backup, then you may delete old media from Drive yourself if you need space — the app never deletes anything on its own.

---

## 8. Troubleshooting

| Problem | What it means | What to do |
|---|---|---|
| Build fails: `database_id` / D1 binding error | Cloudflare cannot find the database | Check Step 3.3: the `database_id` in `wrangler.toml` must match Step 3.2 exactly. Commit and push `wrangler.toml`, then redeploy. |
| `npm run pages:build` fails: "routes were not configured to run with the Edge Runtime" | A new API route is missing the Edge Runtime setting — the Cloudflare adapter refuses to build without it | Add `export const runtime = "edge";` to the route file (all 29 existing routes already have it — fixed 8 Dec 2026). Every new `/api/*` route needs this line too. |
| Edge build fails: `UnhandledSchemeError: Reading from "node:..."` | A Node-only import (`node:fs`, `node:path`) is being bundled for the Edge Runtime, which has no Node APIs | Dev-only Node code must be loaded with `import(/* webpackIgnore: true */ "node:...")` so the edge bundler leaves it as a native dynamic import (fixed in `src/lib/storage/local.ts` — LocalProvider only ever runs under plain Node in dev). Never `import` a `node:*` module statically from code that runs at the edge. |
| `D1_ERROR` / "no such table" | Migrations did not run | Run `npm run db:migrate:remote` again from the project folder (Step 3.4). |
| Login fails / "Invalid credentials" | Wrong username or password, or the first-run password was removed too early | Check `ADMIN_USERNAME` in Cloudflare. If needed, set `ADMIN_PASSWORD` again temporarily, log in, then remove it again (Step 3.6). |
| Google login says `redirect_uri_mismatch` | The redirect URI in Google does not match the site | Compare character by character: Google Cloud (Step 4.4) and `GOOGLE_REDIRECT_URI` in Cloudflare (Step 3.6) must both be exactly `https://rescue-workspace-1122.pages.dev/api/drive/callback`. Fix the one that differs, save, redeploy. |
| Google says "Access blocked" / "This app isn't verified" | Your Gmail is not a test user, or you stopped at the warning screen | Add your Gmail as a test user (Step 4.3, point 5). On the warning screen click **Advanced → Go to Rescue Workspace 1122 (unsafe)** — this is your own app, so it is safe. |
| Drive shows "Not connected" | OAuth not finished, or the Client ID/Secret are missing/wrong | Check `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in Cloudflare (Step 4.5), redeploy, then try Connect again in Settings. |
| Upload fails / "file too large" | File is over the limit | The upload limit is **25 MB per file**. Use a smaller photo, or compress/shorten the video before uploading. |
| Quota full — uploads stop | Your Google Drive (15 GB free) is full | The app warns first, then stops uploads safely. It never deletes files. Free space by deleting files from Drive yourself, or export a backup and archive old media. Do not delete the backup JSON. |
| Site shows an old version after a change | The new deploy has not finished, or the browser cached the page | Wait for the Cloudflare deployment to finish (Deployments tab), then refresh the page. A `git push` always triggers a fresh deploy. |
| `npm install` fails with peer-dependency errors | The `.npmrc` workaround was bypassed | The project has `.npmrc` with `legacy-peer-deps=true` — do not delete it. See README.md ("Install quirk"). Run `npm install` from the project folder again. |
| AI features do nothing / ask for a key | No AI key is set — this is normal | The app works fully without an AI key. Leave `AI_API_*` empty. Only add a key if you deliberately choose an AI provider later — and never a paid one without checking the cost first. |

If a problem is not listed here, copy the exact error message (screenshot is fine) and ask Muse — do not guess, and do not paste secrets along with the error.

---

## 9. Costs — confirming $0

| Service | Free tier used | Why no card is needed |
|---|---|---|
| Cloudflare account + Pages | Free plan | Free plan needs no payment method. |
| Cloudflare Workers | Free plan | Included in the free plan. |
| Cloudflare D1 | Free plan | Free tier included; this app's data is tiny. |
| Google account + Drive | 15 GB free storage | Included with every Google account. |
| Google Cloud project + Drive API | No billing enabled | API use for one person is inside the free quota. **Billing is never enabled.** |
| GitHub | Free private repo | Free for personal use. |
| AI | Not used (no key) | No key = no charge, ever. |

**What to do if any screen asks for billing:**

1. **Stop.** Do not type card details.
2. Close that screen and go back to the step in this guide.
3. You are probably on the wrong page (for example, a Google Cloud "Enable billing" prompt, or a Cloudflare paid-plan upgrade). The free path never asks for a card.

There are **no** paid services in this project: no R2, no Supabase, no Vercel paid plan, no paid API. If anyone suggests adding one, check with Muse first — the answer is almost always no.

---

## 10. Moving away / portability

Your data is never locked in. If you ever want to move the site elsewhere (another host, or your own server), do this:

### Export everything first

1. **Settings → Backup → Export JSON** — downloads the full database: every journal entry, training session, EMT activity, event, media record and social post.
2. Your **photos and videos already live in your Google Drive** — they are yours, in your account, outside the app.
3. Also download a **CSV** of the weekly and monthly reports if you want printed records.

### Redeploy elsewhere

1. The code is in your private GitHub repo — clone it anywhere.
2. The database schema is in `migrations/` (SQL files) — it can be applied to any SQLite-compatible database, since D1 is SQLite.
3. The environment variables are the same list as in §3.6 — set them on the new host.
4. Point the new host's `GOOGLE_REDIRECT_URI` at the new site address, and add that same URI in Google Cloud (Step 4.4) — one line in each place.

### Swapping the storage provider

Media storage goes through a single abstraction layer (`src/lib/storage/`). Today the provider is Google Drive. If Drive ever stops suiting you, a developer can write a new provider for another storage service and swap it in that one folder — the journal, training, gallery and report code does not change, because it only talks to the abstraction, not to Drive directly.

### If you stop using the site

Export the JSON backup and keep it. Your Drive files stay in your Drive. Nothing else of yours lives on Cloudflare — deleting the Pages project and the D1 database removes the hosted copy completely.
