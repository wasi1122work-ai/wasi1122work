// RESCUE WORKSPACE 1122 — LocalProvider (LOCAL DEV ONLY).
//
// Stores files under ./data/uploads (gitignored). This provider is ONLY
// returned when NODE_ENV=development and Google Drive is not connected.
// It must never be used in production: files on a Cloudflare Pages/Workers
// filesystem do not persist, and uploads would be lost. In production the
// app uses GoogleDriveProvider (see storage/index.ts).

import type { StorageFile, StorageProvider, UploadInput, UploadResult } from "./index";

const UPLOAD_DIR = "./data/uploads";

// Node APIs are loaded with `webpackIgnore` so the Edge Runtime bundler
// (Cloudflare Pages) leaves these as native dynamic imports instead of
// trying to bundle them — `node:fs`/`node:path` do not exist at the edge.
// This is safe: LocalProvider is only ever constructed when NODE_ENV is
// "development" (see storage/index.ts), where the code runs under plain
// Node and the native import resolves. In production these functions are
// never called.
async function fs() {
  return import(/* webpackIgnore: true */ "node:fs/promises");
}
async function pathMod() {
  return import(/* webpackIgnore: true */ "node:path");
}

function safeName(name: string): string {
  return name.replace(/[^A-Za-z0-9._-]+/g, "_").slice(0, 180) || "file";
}

export class LocalProvider implements StorageProvider {
  readonly name = "local";

  private async filePath(id: string): Promise<string> {
    const path = await pathMod();
    // providerFileId is "<folder>/<uuid>_<filename>" — keep it inside the dir.
    const safe = id.split("/").map(safeName).join("/");
    return path.join(UPLOAD_DIR, safe);
  }

  async upload(input: UploadInput): Promise<UploadResult> {
    const f = await fs();
    const path = await pathMod();
    const folder = (input.folder || "uploads").replace(/[^A-Za-z0-9._-]+/g, "_") || "uploads";
    const id = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 10)}_${safeName(input.filename)}`;
    const full = await this.filePath(id);
    await f.mkdir(path.dirname(full), { recursive: true });
    await f.writeFile(full, input.bytes);
    return { providerFileId: id, sizeBytes: input.bytes.length };
  }

  async download(providerFileId: string): Promise<{ bytes: Uint8Array; mimeType: string; filename: string }> {
    const f = await fs();
    const path = await pathMod();
    const full = await this.filePath(providerFileId);
    const bytes = await f.readFile(full);
    const filename = path.basename(providerFileId);
    return { bytes: new Uint8Array(bytes), mimeType: "application/octet-stream", filename };
  }

  async delete(providerFileId: string): Promise<void> {
    const f = await fs();
    try {
      await f.unlink(await this.filePath(providerFileId));
    } catch (err) {
      const code = (err as NodeJS.ErrnoException)?.code;
      if (code !== "ENOENT") throw err;
    }
  }

  async getQuota(): Promise<{ usedBytes: number; quotaBytes: number | null }> {
    // Local disk: no quota to report.
    return { usedBytes: 0, quotaBytes: null };
  }

  async list(folder?: string): Promise<StorageFile[]> {
    const f = await fs();
    const path = await pathMod();
    const dir = folder ? path.join(UPLOAD_DIR, safeName(folder)) : UPLOAD_DIR;
    const out: StorageFile[] = [];
    try {
      const entries = await f.readdir(dir, { withFileTypes: true });
      for (const e of entries) {
        if (!e.isFile()) continue;
        const full = path.join(dir, e.name);
        const st = await f.stat(full);
        out.push({
          id: folder ? `${folder}/${e.name}` : e.name,
          name: e.name,
          mimeType: "application/octet-stream",
          sizeBytes: st.size,
        });
      }
    } catch {
      // Missing directory = no files yet.
    }
    return out;
  }
}
