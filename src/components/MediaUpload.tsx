"use client";

import { useState, type FormEvent } from "react";
import { uploadMedia } from "@/lib/api-client";
import type { MediaKind } from "@/lib/types";
import { Field } from "@/components/ui";
import Icon from "./icons";

const ACCEPT: Record<MediaKind, string> = {
  photo: "image/*",
  video: "video/*",
  document: ".pdf,.doc,.docx,.xls,.xlsx,.txt",
};

export default function MediaUpload({
  kind,
  onUploaded,
  folderDefault = "",
}: {
  kind: MediaKind;
  onUploaded: () => void;
  folderDefault?: string;
}) {
  const [files, setFiles] = useState<FileList | null>(null);
  const [folder, setFolder] = useState(folderDefault);
  const [tags, setTags] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage("");
    if (!files || files.length === 0) {
      setIsError(true);
      setMessage("Pehle koi file select karein.");
      return;
    }
    setBusy(true);
    setIsError(false);
    try {
      for (const f of Array.from(files)) {
        await uploadMedia(f, { kind, folder: folder.trim() || undefined, tags: tags.trim() || undefined });
      }
      setMessage(`${files.length} file${files.length > 1 ? "s" : ""} upload ho gayi.`);
      setFiles(null);
      setTags("");
      const input = document.getElementById(`upload-${kind}`) as HTMLInputElement | null;
      if (input) input.value = "";
      onUploaded();
    } catch (err) {
      setIsError(true);
      setMessage(err instanceof Error ? err.message : "Upload failed. Dobara koshish karein.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card-pad mb-4">
      <div className="grid gap-3 sm:grid-cols-[1fr_180px_1fr_auto] sm:items-end">
        <Field label={kind === "photo" ? "Upload photos" : kind === "video" ? "Upload videos" : "Upload documents"}>
          <input
            id={`upload-${kind}`}
            type="file"
            accept={ACCEPT[kind]}
            multiple
            className="input !py-2"
            onChange={(e) => setFiles(e.target.files)}
          />
        </Field>
        <Field label="Folder">
          <input className="input" value={folder} onChange={(e) => setFolder(e.target.value)} placeholder="e.g. CPR Training" list={`folders-${kind}`} />
          <datalist id={`folders-${kind}`}>
            <option value="CPR Training" />
            <option value="First Aid" />
            <option value="Fire Safety" />
            <option value="Road Safety" />
            <option value="Duty" />
            <option value="Events" />
          </datalist>
        </Field>
        <Field label="Tags" hint="Comma se alag karein">
          <input className="input" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="e.g. school, cpr, 2026" />
        </Field>
        <button type="submit" className="btn-primary" disabled={busy}>
          <Icon name="upload" className="h-4 w-4" />
          {busy ? "Uploading…" : "Upload"}
        </button>
      </div>
      {message && (
        <p className={`mt-3 text-sm ${isError ? "text-red-300" : "text-emerald-300"}`} role={isError ? "alert" : "status"}>
          {message}
        </p>
      )}
    </form>
  );
}
