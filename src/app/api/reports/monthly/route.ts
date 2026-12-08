// GET /api/reports/monthly?month=YYYY-MM[&format=csv]
// Without format: JSON MonthlyReport. With ?format=csv: CSV download.

import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { buildMonthlyReport, toCSV } from "@/lib/reports";
import { jsonOk, monthKey, toErrorResponse } from "@/lib/utils";


// Cloudflare Pages (via @cloudflare/next-on-pages) requires every
// non-static route to run on the Edge Runtime. Without this the adapter
// refuses to produce a Pages build.
export const runtime = "edge";

export async function GET(req: NextRequest): Promise<Response> {
  try {
    await requireAuth(req);
    const q = req.nextUrl.searchParams;
    const month = q.get("month")?.trim() || monthKey();
    const report = await buildMonthlyReport(month);
    if (q.get("format") === "csv") {
      return new Response(toCSV(report), {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="rescue-workspace-monthly-${report.month}.csv"`,
        },
      });
    }
    return jsonOk(report);
  } catch (err) {
    return toErrorResponse(err);
  }
}
