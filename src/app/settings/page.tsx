"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  backupExportUrl,
  disconnectDrive,
  formatBytes,
  getBackupStatus,
  getDriveAuthUrl,
  getDriveStatus,
  getMediaQuota,
  restoreBackup,
  type MediaQuota,
} from "@/lib/api-client";
import type { BackupStatus, DriveStatus } from "@/lib/types";
import { ErrorBanner, Loading, PageHeader, SectionTitle } from "@/components/ui";
import Icon from "@/components/icons";

export default function SettingsPage() {
  const [drive, setDrive] = useState<DriveStatus | null>(null);
  const [quota, setQuota] = useState<MediaQuota | null>(null);
  const [backup, setBackup] = useState<BackupStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [aiTest, setAiTest] = useState("");
  const [aiBusy, setAiBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [d, q, b] = await Promise.all([getDriveStatus(), getMediaQuota(), getBackupStatus()]);
      setDrive(d);
      setQuota(q);
      setBackup(b);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load settings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleConnect() {
    setBusy(true);
    setError("");
    try {
      const { url } = await getDriveAuthUrl();
      window.location.href = url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start Google Drive connection.");
      setBusy(false);
    }
  }

  async function handleDisconnect(accountId: string, email: string | null) {
    if (!window.confirm(`${email ?? "Ye Drive account"} disconnect kar dein? Files Drive par rahengi, app se link toot jayega.`)) return;
    setBusy(true);
    try {
      await disconnectDrive(accountId);
      setNotice("Drive account disconnected.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not disconnect Drive.");
    } finally {
      setBusy(false);
    }
  }

  async function handleRestore(file: File) {
    setRestoring(true);
    setError("");
    setNotice("");
    try {
      const res = await restoreBackup(file);
      const total = res.counts ? Object.values(res.counts).reduce((a, b) => a + b, 0) : 0;
      setNotice(`Backup restore ho gaya${total ? ` — ${total} records.` : "."}`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Restore failed. File check karein.");
    } finally {
      setRestoring(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function testAi() {
    setAiBusy(true);
    setAiTest("");
    try {
      const { aiAsk } = await import("@/lib/api-client");
      const res = await aiAsk("How many training sessions this month?");
      setAiTest(
        res.source === "ai"
          ? "AI connected — jawab AI se aaya."
          : "AI key set nahi hai — offline/manual mode mein kaam ho raha hai (aapke records se jawab).",
      );
    } catch (err) {
      setAiTest(err instanceof Error ? err.message : "AI test failed.");
    } finally {
      setAiBusy(false);
    }
  }

  if (loading) return <Loading label="Settings load ho rahi hain…" />;

  const quotaTotal = quota?.quotaBytes ?? drive?.quotaTotalBytes ?? null;
  const quotaUsed = quota?.usedBytes ?? drive?.quotaUsedBytes ?? 0;
  const quotaPct = quotaTotal && quotaTotal > 0 ? Math.min(100, Math.round((quotaUsed / quotaTotal) * 100)) : null;

  return (
    <div>
      <PageHeader title="Settings" subtitle="Google Drive, storage, backup aur AI." />

      {error && <ErrorBanner message={error} onRetry={load} />}
      {notice && (
        <div className="card-pad mb-4 border-emerald-500/40 bg-emerald-500/10 text-sm text-emerald-300" role="status">
          {notice}
        </div>
      )}

      <section className="card-pad mb-4">
        <SectionTitle>Google Drive accounts</SectionTitle>
        <p className="text-sm text-slate-300">
          Status:{" "}
          <strong className={drive?.connected ? "text-emerald-300" : "text-orange-300"}>
            {drive?.connected ? `${drive.accounts.length} account${drive.accounts.length > 1 ? "s" : ""} connected` : "Not connected"}
          </strong>
        </p>
        <p className="mt-1 text-xs leading-relaxed text-slate-500">
          Photos, videos aur documents Google Drive par save hote hain. Har free Google account ki 15 GB jagah milti hai — zyada accounts jodne se total jagah barh jati hai. Upload khud us account mein jata hai jahan jagah ho.
        </p>
        {drive && drive.accounts.length > 0 && (
          <ul className="mt-4 space-y-3">
            {drive.accounts.map((account) => {
              const pct =
                account.quotaTotalBytes && account.quotaTotalBytes > 0 && account.quotaUsedBytes !== null
                  ? Math.min(100, Math.round((account.quotaUsedBytes / account.quotaTotalBytes) * 100))
                  : null;
              return (
                <li key={account.id} className="rounded-xl border border-white/10 bg-white/5 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-medium text-slate-200">{account.email ?? "Google Drive account"}</span>
                    <button
                      type="button"
                      onClick={() => handleDisconnect(account.id, account.email)}
                      className="btn-danger"
                      disabled={busy}
                    >
                      Disconnect
                    </button>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    {account.quotaUsedBytes !== null ? formatBytes(account.quotaUsedBytes) : "?"} used
                    {account.quotaTotalBytes ? ` of ${formatBytes(account.quotaTotalBytes)}` : ""}
                    {pct !== null ? ` (${pct}%)` : ""}
                  </p>
                  {pct !== null && (
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                      <div
                        className={`h-full rounded-full ${pct >= 90 ? "bg-red-500" : pct >= 75 ? "bg-orange-500" : "bg-sky-500"}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={handleConnect} className="btn-primary" disabled={busy}>
            <Icon name="shield" className="h-4 w-4" />{" "}
            {busy ? "Please wait…" : drive?.connected ? "Add another Drive account" : "Connect Google Drive"}
          </button>
        </div>
        {drive?.connected && (
          <p className="mt-2 text-xs leading-relaxed text-slate-500">
            Doosra account jodne ke liye Google screen par doosra Gmail account choose karein.
          </p>
        )}
      </section>

      <section className="card-pad mb-4">
        <SectionTitle>Storage</SectionTitle>
        <p className="text-sm text-slate-300">
          {formatBytes(quotaUsed)} used{quotaTotal ? ` of ${formatBytes(quotaTotal)}` : " (no quota limit reported)"}
        </p>
        {quotaPct !== null && (
          <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuenow={quotaPct} aria-valuemin={0} aria-valuemax={100}>
            <div
              className={`h-full rounded-full ${quotaPct >= 90 ? "bg-red-500" : quotaPct >= 75 ? "bg-orange-500" : "bg-sky-500"}`}
              style={{ width: `${quotaPct}%` }}
            />
          </div>
        )}
        {quotaPct !== null && quotaPct >= 90 && (
          <p className="mt-2 text-sm font-semibold text-red-300">Warning: storage almost full — purani files delete karein ya Drive space barhayein.</p>
        )}
        {quotaPct !== null && quotaPct >= 75 && quotaPct < 90 && (
          <p className="mt-2 text-sm text-orange-300">Storage 75% se zyada bhar gaya hai.</p>
        )}
        <p className="mt-2 text-xs text-slate-500">Storage provider: Google Drive{drive && drive.accounts.length > 1 ? ` • ${drive.accounts.length} accounts combined` : drive?.rootFolderId ? " • Rescue Workspace 1122 folder" : ""}</p>
      </section>

      <section className="card-pad mb-4">
        <SectionTitle>Backup</SectionTitle>
        <p className="text-sm text-slate-300">
          Total records: <strong>{backup?.totalRecords ?? 0}</strong>
          <br />
          Last backup: {backup?.lastBackupAt ? new Date(backup.lastBackupAt).toLocaleString() : "Kabhi nahi"}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <a href={backupExportUrl} className="btn-primary" download>
            <Icon name="download" className="h-4 w-4" /> Export JSON backup
          </a>
          <button type="button" onClick={() => fileRef.current?.click()} className="btn-ghost" disabled={restoring}>
            <Icon name="upload" className="h-4 w-4" /> {restoring ? "Restoring…" : "Restore from JSON"}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleRestore(f);
            }}
          />
        </div>
        <p className="mt-2 text-xs leading-relaxed text-slate-500">
          Export se aapke tamam records ki JSON copy download hoti hai. Restore se pehle current backup export kar lein.
        </p>
      </section>

      <section className="card-pad mb-4">
        <SectionTitle>AI settings</SectionTitle>
        <p className="text-sm text-slate-300">
          AI key server par configure hoti hai — key yahan kabhi display nahi hoti.
        </p>
        <p className="mt-1 text-xs leading-relaxed text-slate-500">
          Agar key set nahi hai to AI Assistant aur AI Studio offline/manual mode mein aapke apne records se kaam karte hain — koi key zaroori nahi.
        </p>
        <button type="button" onClick={testAi} className="btn-ghost mt-3" disabled={aiBusy}>
          {aiBusy ? "Testing…" : "Test AI mode"}
        </button>
        {aiTest && (
          <p className="mt-2 text-sm text-slate-300" role="status">{aiTest}</p>
        )}
      </section>

      <section className="card-pad">
        <SectionTitle>App info</SectionTitle>
        <dl className="space-y-1 text-sm text-slate-300">
          <div className="flex justify-between gap-4"><dt className="text-slate-500">App</dt><dd>Rescue Workspace 1122</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-slate-500">Version</dt><dd>1.0.0</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-slate-500">User</dt><dd>Waseem Akram — EMT &amp; Community Instructor</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-slate-500">Station</dt><dd>Rescue 1122 Minchinabad</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-slate-500">Install</dt><dd>Phone browser se “Add to Home Screen” karein — app ki tarah chalega.</dd></div>
        </dl>
      </section>
    </div>
  );
}
