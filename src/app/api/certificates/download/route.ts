// GET /api/certificates/download?token=... — PUBLIC but token-gated.
// Token is issued only after an exact search match and expires in 10 min.
import { NextRequest } from "next/server";
import { base64ToBytes, getCertificateById, verifyDownloadToken } from "@/lib/certificates";
import { jsonError, toErrorResponse } from "@/lib/utils";

export const runtime = "edge";

export async function GET(req: NextRequest): Promise<Response> {
  try {
    const token = req.nextUrl.searchParams.get("token") ?? "";
    const id = await verifyDownloadToken(token);
    if (!id) return jsonError(403, "This download link has expired. Please search again.");
    const cert = await getCertificateById(id);
    if (!cert) return jsonError(404, "Certificate not found.");
    const bytes = base64ToBytes(cert.pdf_base64);
    return new Response(bytes as BodyInit, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${cert.filename.replace(/"/g, "")}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (err) {
    return toErrorResponse(err);
  }
}
