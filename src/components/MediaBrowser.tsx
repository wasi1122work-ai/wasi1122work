"use client";

import { useCallback, useEffect, useState } from "react";
import { deleteMedia, listMedia, mediaDownloadUrl } from "@/lib/api-client";
import type { MediaFile, MediaKind } from "@/lib/types";
import { ErrorBanner, Loading, PageHeader } from "@/components/ui";
import EmptyState from "@/components/EmptyState";
import MediaCard from "@/components/MediaCard";
import Modal, { ConfirmDialog } from "@/components/Modal";
import { FilterBar, SearchInput, FilterSelect } from "@/components/SearchFilter";
import Icon from "@/components/icons";
import MediaUpload from "./MediaUpload";

export default function MediaBrowser({
  kind,
  title,
  subtitle,
  icon,
}: {
  kind: MediaKind;
  title: string;
  subtitle: string;
  icon: "gallery" | "video" | "docs";
}) {
  const [items, setItems] = useState<MediaFile[]>([]);
  const [search, setSearch] = useState("");
  const [folder, setFolder] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<MediaFile | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MediaFile | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await listMedia({
        kind,
        search: search || undefined,
        folder: folder || undefined,
        from: from || undefined,
        to: to || undefined,
      });
      setItems(res.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load media.");
    } finally {
      setLoading(false);
    }
  }, [kind, search, folder, from, to]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteMedia(deleteTarget.id);
      setDeleteTarget(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete file.");
    } finally {
      setDeleting(false);
    }
  }

  const folders = [...new Set(items.map((i) => i.folder).filter(Boolean))];

  return (
    <div>
      <PageHeader title={title} subtitle={subtitle} />

      <MediaUpload kind={kind} onUploaded={load} />

      <FilterBar>
        <SearchInput value={search} onChange={setSearch} placeholder="Search file name or tag…" />
        <FilterSelect
          label="Folder"
          value={folder}
          onChange={setFolder}
          options={[{ value: "", label: "All folders" }, ...folders.map((f) => ({ value: f, label: f }))]}
        />
        <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="input sm:w-40" aria-label="From date" />
        <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="input sm:w-40" aria-label="To date" />
      </FilterBar>

      {loading && <Loading label="Files load ho rahi hain…" />}
      {error && !loading && <ErrorBanner message={error} onRetry={load} />}

      {!loading && !error && items.length === 0 && (
        <EmptyState
          icon={icon}
          title={kind === "photo" ? "No photos yet" : kind === "video" ? "No videos yet" : "No documents yet"}
          hint="Upar se file upload karein — training ya duty ki photos, videos aur PDFs yahan save hongi."
        />
      )}

      {!loading && !error && items.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((file) => (
            <MediaCard key={file.id} file={file} onDelete={setDeleteTarget} onPreview={setPreview} />
          ))}
        </div>
      )}

      <Modal open={preview !== null} title={preview?.filename ?? "Preview"} onClose={() => setPreview(null)}>
        {preview && (
          <div>
            {preview.kind === "video" || preview.mimeType.startsWith("video/") ? (
              <video src={mediaDownloadUrl(preview.id)} controls className="w-full rounded-xl bg-black" />
            ) : preview.mimeType.startsWith("image/") ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={mediaDownloadUrl(preview.id)} alt={preview.filename} className="w-full rounded-xl" />
            ) : (
              <p className="text-sm text-slate-300">
                Is file ka preview browser mein nahi khul sakta — download karke dekhein.
              </p>
            )}
            <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-400">
              <span>Folder: {preview.folder || "General"}</span>
              <span>•</span>
              <span>{new Date(preview.createdAt).toLocaleString()}</span>
            </div>
            {preview.tags.length > 0 && (
              <p className="mt-1 text-xs text-sky-300/80">{preview.tags.map((t) => `#${t}`).join(" ")}</p>
            )}
            <div className="mt-4 flex gap-2">
              <a href={mediaDownloadUrl(preview.id)} download={preview.filename} className="btn-primary flex-1">
                <Icon name="download" className="h-4 w-4" /> Download
              </a>
              <button type="button" onClick={() => { setDeleteTarget(preview); setPreview(null); }} className="btn-danger">
                <Icon name="trash" className="h-4 w-4" /> Delete
              </button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete this file?"
        message={deleteTarget ? `"${deleteTarget.filename}" permanently delete ho jayegi (Google Drive se bhi).` : ""}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        busy={deleting}
      />
    </div>
  );
}
