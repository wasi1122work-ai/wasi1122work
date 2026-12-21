// POST /api/certificates/search — PUBLIC exact-match search.
// Body: { query } = CNIC, phone, full name, or email.
// Returns only the one matching person + short-lived download token.
import { NextRequest } from "next/server";
import { searchCertificate } from "@/lib/certificates";
import { jsonError, jsonOk, toErrorResponse } from "@/lib/utils";

export const runtime = "edge";

export async function POST(req: NextRequest): Promise<Response> {
  try {
    const body = (await req.json().catch(() => ({}))) as { query?: unknown };
    if (typeof body.query !== "string") return jsonError(400, "Enter your CNIC, phone, name or email.");
    const result = await searchCertificate(body.query);
    return jsonOk(result);
  } catch (err) {
    return toErrorResponse(err);
  }
}
