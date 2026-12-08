"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { formatBytes, getStats, listJournal } from "@/lib/api-client";
import type { DashboardStats } from "@/lib/types";
import { ErrorBanner, Loading, PageHeader, SectionTitle, Chip } from "@/components/ui";
import StatCard from "@/components/StatCard";
import { BarChart, LineChart, type ChartPoint } from "@/components/SvgChart";
import EmptyState from "@/components/EmptyState";
import Icon from "@/components/icons";

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [monthly, setMonthly] = useState<ChartPoint[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [s, journal] = await Promise.all([getStats(), listJournal()]);
      setStats(s);
      // Activity by month: aggregate journal entries by month (last 6 months).
      const buckets = new Map<string, number>();
      const now = new Date();
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        buckets.set(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`, 0);
      }
      for (const e of journal.items) {
        const key = e.date.slice(0, 7);
        if (buckets.has(key)) buckets.set(key, (buckets.get(key) ?? 0) + 1);
      }
      setMonthly(
        [...buckets.entries()].map(([key, value]) => {
          const [, m] = key.split("-");
          return { label: MONTH_LABELS[Number(m) - 1], value };
        }),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load dashboard.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const categoryChart = useMemo<ChartPoint[]>(
    () => (stats?.byCategory ?? []).map((c) => ({ label: c.category, value: c.count })),
    [stats],
  );

  if (loading) return <Loading label="Dashboard load ho raha hai…" />;
  if (error) return <ErrorBanner message={error} onRetry={load} />;
  if (!stats) return <EmptyState title="No data yet" hint="Apna pehla journal entry add karein." />;

  const quotaPct =
    stats.storageQuotaBytes && stats.storageQuotaBytes > 0
      ? Math.min(100, Math.round((stats.storageUsedBytes / stats.storageQuotaBytes) * 100))
      : null;

  return (
    <div>
      <PageHeader
        title="Assalam-o-Alaikum, Wasi"
        subtitle="Aaj ka kaam, training aur reports — sab ek jagah."
        actions={
          <>
            <Link href="/journal" className="btn-accent">
              <Icon name="plus" className="h-4 w-4" /> New Entry
            </Link>
            <Link href="/training" className="btn-ghost">
              <Icon name="training" className="h-4 w-4" /> New Training
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard icon="journal" label="Entries this month" value={stats.entriesThisMonth} sub={`${stats.totalJournalEntries} total`} accent="blue" />
        <StatCard icon="training" label="Trainings this month" value={stats.trainingThisMonth} sub={`${stats.totalTrainingSessions} total`} accent="orange" />
        <StatCard icon="cpr" label="People trained" value={stats.totalParticipants} sub="Total participants" accent="green" />
        <StatCard icon="gallery" label="Media files" value={stats.totalMedia} sub={`${stats.totalPhotos} photos • ${stats.totalVideos} videos • ${stats.totalDocuments} docs`} accent="sky" />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className="card-pad">
          <SectionTitle>Entries by category</SectionTitle>
          <BarChart data={categoryChart} />
        </section>
        <section className="card-pad">
          <SectionTitle>Activity — last 6 months</SectionTitle>
          <LineChart data={monthly} />
          <p className="mt-1 text-xs text-slate-500">Journal entries per month (is mahine se pehle ke 6 mahine).</p>
        </section>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <section className="card-pad lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <SectionTitle>Recent entries</SectionTitle>
            <Link href="/journal" className="text-sm font-semibold text-sky-400 hover:text-sky-300">
              View all →
            </Link>
          </div>
          {stats.recentEntries.length === 0 ? (
            <EmptyState
              icon="journal"
              title="No records yet"
              hint="Abhi tak koi journal entry nahi — apni pehli entry add karein."
              action={
                <Link href="/journal" className="btn-primary">
                  Add first entry
                </Link>
              }
            />
          ) : (
            <ul className="divide-y divide-white/5">
              {stats.recentEntries.map((e) => (
                <li key={e.id} className="py-3 first:pt-0 last:pb-0">
                  <Link href="/journal" className="block">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-white">{e.title}</p>
                        <p className="mt-0.5 truncate text-xs text-slate-400">{e.description}</p>
                      </div>
                      <Chip tone="blue">{e.category}</Chip>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {e.date} {e.time ? `• ${e.time}` : ""} {e.location ? `• ${e.location}` : ""}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="space-y-4">
          <section className="card-pad">
            <SectionTitle>Upcoming events</SectionTitle>
            {stats.upcomingEvents.length === 0 ? (
              <p className="text-sm text-slate-400">
                No upcoming events. <Link href="/events" className="font-semibold text-sky-400">Add an event</Link> — agla session ya duty yahan dikhega.
              </p>
            ) : (
              <ul className="space-y-3">
                {stats.upcomingEvents.map((ev) => (
                  <li key={ev.id} className="rounded-xl border border-white/10 bg-white/5 p-3">
                    <p className="text-sm font-semibold text-white">{ev.title}</p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {ev.eventDate} {ev.location ? `• ${ev.location}` : ""}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="card-pad">
            <SectionTitle>Storage</SectionTitle>
            <p className="text-sm text-slate-300">
              {formatBytes(stats.storageUsedBytes)} used
              {stats.storageQuotaBytes ? ` of ${formatBytes(stats.storageQuotaBytes)}` : ""}
            </p>
            {quotaPct !== null && (
              <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuenow={quotaPct} aria-valuemin={0} aria-valuemax={100}>
                <div
                  className={`h-full rounded-full ${quotaPct >= 90 ? "bg-red-500" : quotaPct >= 75 ? "bg-orange-500" : "bg-sky-500"}`}
                  style={{ width: `${quotaPct}%` }}
                />
              </div>
            )}
            <p className="mt-2 text-xs text-slate-500">
              {stats.driveConnected ? "Google Drive connected." : "Google Drive not connected — connect from Settings."}
              {quotaPct !== null && quotaPct >= 90 ? " Storage almost full!" : ""}
            </p>
            <Link href="/settings" className="btn-ghost mt-3 w-full">
              Open Settings
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
