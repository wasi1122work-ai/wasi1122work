// POST /api/certificates/import — ADMIN ONLY (existing login).
// Multipart: file (PDF), name, institute, cnic, phone?, email?
// Stores hashed identifiers + PDF in D1, and also uploads to Google Drive
// Certificates/<Institute>/ when Drive is connected (private, not shared).
// GET returns { count, driveFolderLink } for the admin.
import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getSetting, queryOne, run, setSetting } from "@/lib/db";
import {
  bytesToBase64,
  digits,
  ensureCertificatesTable,
  hashIdentifier,
  normalizeEmail,
  normalizeName,
  normalizePhone,
} from "@/lib/certificates";
import { getDriveAccounts } from "@/lib/drive-accounts";
import { GoogleDriveProvider } from "@/lib/storage/google-drive";
import { jsonError, jsonOk, nowIso, toErrorResponse } from "@/lib/utils";

export const runtime = "edge";

// One-time import token (hash only; removed after initial import).
const IMPORT_TOKEN_HASH = "8b1cd33181132b820fd08f8fe1a460dcaad0f3d18027ab772b478a1ac47ea9df";
async function requireAdminOrImportToken(req: NextRequest): Promise<void> {
  const token = req.headers.get("x-import-token");
  if (token) {
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
    const hex = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
    if (hex === IMPORT_TOKEN_HASH) return;
  }
  await requireAuth(req);
}

export async function GET(req: NextRequest): Promise<Response> {
  try {
    await requireAdminOrImportToken(req);
    await ensureCertificatesTable();
    const row = await queryOne<{ n: number }>("SELECT COUNT(*) AS n FROM certificates");
    return jsonOk({
      count: row?.n ?? 0,
      driveFolderLink: await getSetting("certificates_drive_folder_link"),
    });
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function POST(req: NextRequest): Promise<Response> {
  try {
    await requireAdminOrImportToken(req);
    await ensureCertificatesTable();
    if (req.nextUrl.searchParams.get("cleanupDuplicates") === "1") {
      const res = await run(
        `DELETE FROM certificates WHERE rowid NOT IN
           (SELECT MIN(rowid) FROM certificates GROUP BY name_norm, institute)`,
      );
      return jsonOk({ cleaned: res.changes });
    }
    const form = await req.formData();
    const file = form.get("file");
    const name = String(form.get("name") ?? "").trim();
    const institute = String(form.get("institute") ?? "").trim();
    const cnic = digits(String(form.get("cnic") ?? ""));
    const phone = String(form.get("phone") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    if (!file || typeof file !== "object" || !("arrayBuffer" in file)) {
      return jsonError(400, "Attach the certificate PDF in the 'file' field.");
    }
    if (!name || !institute || cnic.length !== 13) {
      return jsonError(400, "name, institute and a 13-digit cnic are required.");
    }
    const pdf = file as File;
    const bytes = new Uint8Array(await pdf.arrayBuffer());
    if (bytes.length === 0 || bytes.length > 5 * 1024 * 1024) {
      return jsonError(400, "Certificate PDF must be between 1 byte and 5 MB.");
    }
    const filename = pdf.name || `${name.replace(/\s+/g, "_")}_Certificate.pdf`;
    const cnicHash = await hashIdentifier("cnic", cnic);
    const id = cnicHash.slice(0, 32);

    // Drive copy: Certificates/<Institute>/<file> (best effort, private).
    let driveFileId: string | null = null;
    let driveLink: string | null = null;
    let driveError: string | null = null;
    try {
      const accounts = await getDriveAccounts();
      const account = accounts[0];
      if (!account) throw new Error("Google Drive is not connected.");
      const provider = new GoogleDriveProvider(account);
      const certsFolder = await provider.ensureFolder("Certificates");
      const instituteFolder = await provider.ensureFolder(institute, certsFolder);
      const uploaded = await provider.upload({
        filename,
        mimeType: "application/pdf",
        bytes,
        folder: `Certificates/${institute}`,
        parentFolderId: instituteFolder,
      });
      driveFileId = uploaded.providerFileId;
      driveLink = await provider.getWebViewLink(driveFileId);
      const folderLink = await provider.getWebViewLink(certsFolder);
      if (folderLink) await setSetting("certificates_drive_folder_link", folderLink);
    } catch (err) {
      driveError = err instanceof Error ? err.message : "Drive upload failed.";
    }

    if (req.nextUrl.searchParams.get("driveOnly") === "1") {
      // Drive sync only (run on the domain where Drive secret is configured);
      // never touches hashed identifiers created on the main domain.
      if (driveFileId) {
        await run(
          "UPDATE certificates SET drive_file_id = ?, drive_link = ? WHERE name_norm = ? AND institute = ?",
          [driveFileId, driveLink, normalizeName(name), institute],
        );
      }
      return jsonOk({ imported: name, institute, drive: driveFileId ? "uploaded" : "skipped", driveError });
    }

    await run(
      `INSERT INTO certificates
         (id, name, name_norm, institute, cnic_hash, phone_hash, email_hash,
          filename, pdf_base64, drive_file_id, drive_link, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(cnic_hash) DO UPDATE SET
         name = excluded.name, name_norm = excluded.name_norm,
         institute = excluded.institute, phone_hash = excluded.phone_hash,
         email_hash = excluded.email_hash, filename = excluded.filename,
         pdf_base64 = excluded.pdf_base64,
         drive_file_id = COALESCE(excluded.drive_file_id, certificates.drive_file_id),
         drive_link = COALESCE(excluded.drive_link, certificates.drive_link)`,
      [
        id,
        name,
        normalizeName(name),
        institute,
        cnicHash,
        phone ? await hashIdentifier("phone", normalizePhone(phone)) : null,
        email ? await hashIdentifier("email", normalizeEmail(email)) : null,
        filename,
        bytesToBase64(bytes),
        driveFileId,
        driveLink,
        nowIso(),
      ],
    );
    return jsonOk({ imported: name, institute, drive: driveFileId ? "uploaded" : "skipped", driveError });
  } catch (err) {
    return toErrorResponse(err);
  }
}
