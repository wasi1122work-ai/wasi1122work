// GET /api/reports/weekly?week=YYYY-Www[&format=csv]
// Without format: JSON WeeklyReport. With ?format=csv: CSV download.

import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { buildWeeklyReport, toCSV } from "@/lib/reports";
import { jsonOk, toErrorResponse, weekKey } from "@/lib/utils";


// Cloudflare Pages (via @cloudflare/next-on-pages) requires every
// non-static route to run on the Edge Runtime. Without this the adapter
// refuses to produce a Pages build.
export const runtime = "edge";

export async function GET(req: NextRequest): Promise<Response> {
  try {
    await requireAuth(req);
    const q = req.nextUrl.searchParams;
    const week = q.get("week")?.trim() || weekKey();
    const report = await buildWeeklyReport(week);
    if (q.get("format") === "csv") {
      return new Response(toCSV(report), {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="rescue-workspace-weekly-${report.week}.csv"`,
        },
      });
    }
    return jsonOk(report);
  } catch (err) {
    return toErrorResponse(err);
  }
}
