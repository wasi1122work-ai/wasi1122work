"use client";

import { useCallback, useEffect, useState } from "react";
import {
  currentMonth,
  currentWeek,
  getMonthlyReport,
  getWeeklyReport,
  monthlyCsvUrl,
  weeklyCsvUrl,
  type ReportSummary,
} from "@/lib/api-client";
import { ErrorBanner, Loading, PageHeader, SectionTitle } from "@/components/ui";
import { BarChart } from "@/components/SvgChart";
import EmptyState from "@/components/EmptyState";
import StatCard from "@/components/StatCard";
import Icon from "@/components/icons";

export default function ReportViewer({ mode }: { mode: "weekly" | "monthly" }) {
  const [period, setPeriod] = useState(mode === "weekly" ? currentWeek() : currentMonth());
  const [report, setReport] = useState<ReportSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const r = mode === "weekly" ? await getWeeklyReport(period) : await getMonthlyReport(period);
      setReport(r);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load report.");
    } finally {
      setLoading(false);
    }
  }, [mode, period]);

  useEffect(() => {
    load();
  }, [load]);

  const csvUrl = mode === "weekly" ? weeklyCsvUrl(period) : monthlyCsvUrl(period);
  const title = mode === "weekly" ? "Weekly Report" : "Monthly Report";
  const subtitle =
    mode === "weekly"
      ? "Haftay ka kaam — entries, trainings, participants aur achievements."
      : "Mahine ka kaam — entries, trainings, participants aur achievements.";

  function handlePrint() {
    window.print();
  }

  return (
    <div>
      <div className="no-print">
        <PageHeader
          title={title}
          subtitle={subtitle}
          actions={
            <>
              <a href={csvUrl} className="btn-ghost" download>
                <Icon name="download" className="h-4 w-4" /> Download CSV
              </a>
              <button type="button" onClick={handlePrint} className="btn-primary">
                <Icon name="print" className="h-4 w-4" /> Print
              </button>
            </>
          }
        />
        <div className="card-pad mb-4 flex flex-wrap items-center gap-3">
          <label className="label !mb-0" htmlFor="period-picker">
            {mode === "weekly" ? "Week" : "Month"}:
          </label>
          {mode === "weekly" ? (
            <input
              id="period-picker"
              type="week"
              className="input !w-auto"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
            />
          ) : (
            <input
              id="period-picker"
              type="month"
              className="input !w-auto"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
            />
          )}
          <span className="text-sm text-slate-400">Selected: {report?.period || period}</span>
        </div>
      </div>

      <div className="print-card card-pad mb-4">
        <h2 className="text-xl font-bold text-white print:text-black">Rescue 1122 Minchinabad — {title}</h2>
        <p className="mt-0.5 text-sm text-slate-400 print:text-gray-600">
          {mode === "weekly" ? "Week" : "Month"}: {report?.period || period} • Prepared by Waseem Akram (EMT &amp; Community Instructor)
        </p>
      </div>

      {loading && <Loading label="Report ban raha hai…" />}
      {error && !loading && <ErrorBanner message={error} onRetry={load} />}

      {!loading && !error && report && (
        <>
          {report.totalEntries === 0 && report.totalTrainings === 0 && report.totalEmtActivities === 0 ? (
            <EmptyState
              icon={mode === "weekly" ? "weekly" : "monthly"}
              title="Is period mein koi record nahi"
              hint="Is haftay/mahine mein abhi tak koi entry ya training nahi — journal ya training add karein."
            />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                <StatCard icon="journal" label="Journal entries" value={report.totalEntries} accent="blue" />
                <StatCard icon="training" label="Training sessions" value={report.totalTrainings} accent="orange" />
                <StatCard icon="cpr" label="Participants" value={report.totalParticipants} accent="green" />
                <StatCard icon="emt" label="EMT activities" value={report.totalEmtActivities} accent="sky" />
              </div>

              <div className="mt-4 grid gap-4 lg:grid-cols-2">
                <section className="print-card card-pad">
                  <SectionTitle>Work by category</SectionTitle>
                  <BarChart data={report.byCategory.map((c) => ({ label: c.category, value: c.count }))} />
                </section>
                <section className="print-card card-pad">
                  <SectionTitle>Training by type</SectionTitle>
                  <BarChart
                    data={report.byTrainingType.map((t) => ({ label: t.type, value: t.count }))}
                    barColor="#f97316"
                  />
                </section>
              </div>

              <section className="print-card card-pad mt-4">
                <SectionTitle>Achievements</SectionTitle>
                {report.achievements.length === 0 ? (
                  <p className="text-sm text-slate-400">Is period mein koi achievement record nahi hui.</p>
                ) : (
                  <ul className="list-disc space-y-1 pl-5 text-sm text-slate-200 print:text-black">
                    {report.achievements.map((a, i) => (
                      <li key={i}>{a}</li>
                    ))}
                  </ul>
                )}
              </section>

              {report.entries.length > 0 && (
                <section className="print-card card-pad mt-4">
                  <SectionTitle>Journal entries</SectionTitle>
                  <ul className="divide-y divide-white/5">
                    {report.entries.map((e) => (
                      <li key={e.id} className="py-2 text-sm">
                        <span className="font-semibold text-white print:text-black">{e.title}</span>
                        <span className="text-slate-400 print:text-gray-600"> — {e.date} • {e.category}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {report.trainings.length > 0 && (
                <section className="print-card card-pad mt-4">
                  <SectionTitle>Training sessions</SectionTitle>
                  <ul className="divide-y divide-white/5">
                    {report.trainings.map((t) => (
                      <li key={t.id} className="py-2 text-sm">
                        <span className="font-semibold text-white print:text-black">{t.topic || t.type}</span>
                        <span className="text-slate-400 print:text-gray-600">
                          {" "}— {t.institution} • {t.trainingDate} • {t.participants} participants
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
