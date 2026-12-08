"use client";

import { formatBytes, mediaDownloadUrl } from "@/lib/api-client";
import type { MediaFile } from "@/lib/types";
import Icon from "./icons";

export default function MediaCard({
  file,
  onDelete,
  onPreview,
}: {
  file: MediaFile;
  onDelete?: (file: MediaFile) => void;
  onPreview?: (file: MediaFile) => void;
}) {
  const isImage = file.kind === "photo" || file.mimeType.startsWith("image/");
  const isVideo = file.kind === "video" || file.mimeType.startsWith("video/");
  return (
    <div className="card overflow-hidden">
      <button
        type="button"
        onClick={() => onPreview?.(file)}
        className="relative block aspect-[4/3] w-full bg-navy-800 text-left"
        aria-label={`Preview ${file.filename}`}
      >
        {isImage ? (
          // Served from our own API; safe to render directly.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={mediaDownloadUrl(file.id)}
            alt={file.filename}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-slate-400">
            <Icon name={isVideo ? "video" : "docs"} className="h-10 w-10" />
          </span>
        )}
        <span className="badge absolute left-2 top-2 bg-black/60 text-white">{file.kind}</span>
      </button>
      <div className="p-3">
        <p className="truncate text-sm font-semibold text-white" title={file.filename}>
          {file.filename}
        </p>
        <p className="mt-0.5 truncate text-xs text-slate-400">
          {file.folder || "General"} • {formatBytes(file.sizeBytes)}
        </p>
        {file.tags.length > 0 && (
          <p className="mt-1 truncate text-xs text-sky-300/80">{file.tags.map((t) => `#${t}`).join(" ")}</p>
        )}
        <p className="mt-1 text-xs text-slate-500">{new Date(file.createdAt).toLocaleDateString()}</p>
        <div className="mt-3 flex gap-2">
          <a href={mediaDownloadUrl(file.id)} download={file.filename} className="btn-ghost flex-1 !min-h-9 !py-1.5 text-xs">
            <Icon name="download" className="h-4 w-4" /> Download
          </a>
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(file)}
              className="btn-danger !min-h-9 !px-3 !py-1.5 text-xs"
              aria-label={`Delete ${file.filename}`}
            >
              <Icon name="trash" className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
