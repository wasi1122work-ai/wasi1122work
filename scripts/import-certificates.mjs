#!/usr/bin/env node
// Import CPR certificates into the live site (admin login required).
// Reads the LOCAL list + PDFs; nothing personal is committed to the repo.
// Usage:
//   CERT_ADMIN_PASSWORD='...' node scripts/import-certificates.mjs
// Optional env: SITE_URL (default https://wasi1122.pages.dev),
//   CERT_CSV, CERT_DIR, ADMIN_USERNAME (default admin)
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, basename, dirname } from "node:path";
import { homedir } from "node:os";

const SITE = (process.env.SITE_URL ?? "https://wasi1122.pages.dev").replace(/\/$/, "");
const CSV = process.env.CERT_CSV ?? join(homedir(), "workspace/cpr-certificates/list-94.csv");
const DIR = process.env.CERT_DIR ?? join(homedir(), "workspace/cpr-certificates/certificates");
const USERNAME = process.env.ADMIN_USERNAME ?? "admin";
const PASSWORD = process.env.CERT_ADMIN_PASSWORD;
const IMPORT_TOKEN = process.env.CERT_IMPORT_TOKEN;
if (!PASSWORD && !IMPORT_TOKEN) {
  console.error("Set CERT_ADMIN_PASSWORD (admin login password) and re-run.");
  process.exit(1);
}

function parseCsv(text) {
  const rows = [];
  let row = [], field = "", inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') inQuotes = false;
      else field += c;
    } else if (c === '"') inQuotes = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n") { row.push(field); rows.push(row); row = []; field = ""; }
    else if (c !== "\r") field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  const [header, ...data] = rows;
  return data.filter((r) => r.length > 1).map((r) =>
    Object.fromEntries(header.map((h, i) => [h.trim(), (r[i] ?? "").trim()])),
  );
}

const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
// Filename stem -> candidate name aliases (duplicates disambiguated).
const ALIASES = {
  "muhammad umar asif": "muhammad umar|muhammad asif",
  "muhammad umar aslam": "muhammad umar|muhammad aslam",
  "ali raza arif": "ali raza|arif ali",
  "ali raza": "ali raza|manzoor ahmad",
  "jamshaid ali": "jamshaid ali|rasheed ahmad",
  "jamshaid ali javed": "jamshaid ali|m javed",
  "m salman": "m salman|m ahmad",
  "rizwan mushtaq": "rizwan|mushtaq",
  "m mubashir": "m mubashir|abdul razzaq",
  "mubashir razzaq": "mubashir razzaq|razzaq",
};

const people = parseCsv(readFileSync(CSV, "utf8")).filter(
  (p) => p.Gender === "Male" && p.Tehsil === "Minchinabad",
);
const byKey = new Map();
for (const p of people) {
  byKey.set(`${norm(p["Candidate Name"])}|${norm(p["Father / Husband Name"])}`, p);
  if (!byKey.has(norm(p["Candidate Name"]))) byKey.set(norm(p["Candidate Name"]), p);
}

const pdfs = [];
for (const inst of readdirSync(DIR)) {
  const instDir = join(DIR, inst);
  if (!statSync(instDir).isDirectory()) continue;
  for (const f of readdirSync(instDir)) {
    if (f.toLowerCase().endsWith(".pdf")) pdfs.push({ institute: inst, path: join(instDir, f) });
  }
}
console.log(`PDFs: ${pdfs.length}`);

let authHeaders = {};
if (IMPORT_TOKEN) {
  authHeaders = { "x-import-token": IMPORT_TOKEN };
  console.log("Using one-time import token.");
} else {
  const login = await fetch(`${SITE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: USERNAME, password: PASSWORD }),
  });
  if (!login.ok) {
    console.error(`Login failed (${login.status}). Check admin username/password.`);
    process.exit(1);
  }
  authHeaders = { Cookie: (login.headers.get("set-cookie") ?? "").split(";")[0] };
  console.log("Logged in.");
}

let ok = 0, driveOk = 0;
const unmatched = [];
for (const pdf of pdfs) {
  const stem = norm(basename(pdf.path).replace(/_certificate\.pdf$/i, ""));
  const person = byKey.get(ALIASES[stem] ?? stem);
  if (!person) { unmatched.push(pdf.path); continue; }
  const form = new FormData();
  form.set("file", new Blob([readFileSync(pdf.path)], { type: "application/pdf" }), basename(pdf.path));
  form.set("name", person["Candidate Name"]);
  form.set("institute", pdf.institute);
  form.set("cnic", person.CNIC);
  form.set("phone", person["Contact No"] ?? "");
  form.set("email", person.Email ?? "");
  const res = await fetch(`${SITE}/api/certificates/import${process.env.DRIVE_ONLY === "1" ? "?driveOnly=1" : ""}`, {
    method: "POST",
    headers: authHeaders,
    body: form,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error(`FAIL ${person["Candidate Name"]}: ${data.error ?? res.status}`);
    continue;
  }
  ok++;
  if (data.drive === "uploaded") driveOk++;
  else console.log(`  Drive skipped for ${person["Candidate Name"]}: ${data.driveError ?? ""}`);
}
console.log(`Imported ${ok}/${pdfs.length}; Drive uploaded ${driveOk}.`);
if (unmatched.length) console.log("Unmatched PDFs:\n" + unmatched.join("\n"));

const status = await fetch(`${SITE}/api/certificates/import`, { headers: authHeaders });
console.log("Status:", await status.text());
