"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  createTraining,
  deleteTraining,
  listTraining,
  todayISO,
  updateTraining,
  uploadMedia,
} from "@/lib/api-client";
import type { TrainingSession, TrainingType } from "@/lib/types";
import { ErrorBanner, Field, Loading, PageHeader, Chip } from "@/components/ui";
import EmptyState from "@/components/EmptyState";
import Modal, { ConfirmDialog } from "@/components/Modal";
import { FilterBar, SearchInput } from "@/components/SearchFilter";
import Icon from "@/components/icons";

export const TRAINING_TYPES: TrainingType[] = [
  "CPR",
  "Basic Life Support",
  "First Aid",
  "Fire Safety",
  "Fire Extinguisher Demonstration",
  "School Safety",
  "College Awareness",
  "Road Safety",
  "Disaster Preparedness",
  "Community Awareness",
];

const EMPTY_FORM = {
  type: "CPR" as TrainingType,
  institution: "",
  trainingDate: todayISO(),
  location: "",
  participants: 1,
  topic: "",
  instructor: "Waseem Akram",
  feedback: "",
  achievements: "",
};

type FormState = typeof EMPTY_FORM;

export default function TrainingManager({
  fixedType,
  title,
  subtitle,
  icon,
}: {
  fixedType?: TrainingType;
  title: string;
  subtitle: string;
  icon: "training" | "cpr" | "firstaid" | "fire" | "road";
}) {
  const [items, setItems] = useState<TrainingSession[]>([]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>(fixedType ?? "");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<TrainingSession | null>(null);
  const [form, setForm] = useState<FormState>({ ...EMPTY_FORM, type: fixedType ?? "CPR" });
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<TrainingSession | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [files, setFiles] = useState<FileList | null>(null);
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await listTraining({ type: fixedType, search: search || undefined });
      setItems(res.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load training sessions.");
    } finally {
      setLoading(false);
    }
  }, [fixedType, search]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  function openAdd() {
    setEditing(null);
    setForm({ ...EMPTY_FORM, type: fixedType ?? "CPR" });
    setFormError("");
    setFiles(null);
    setFormOpen(true);
  }

  function openEdit(item: TrainingSession) {
    setEditing(item);
    setForm({
      type: item.type,
      institution: item.institution,
      trainingDate: item.trainingDate,
      location: item.location,
      participants: item.participants,
      topic: item.topic,
      instructor: item.instructor,
      feedback: item.feedback,
      achievements: item.achievements,
    });
    setFormError("");
    setFiles(null);
    setFormOpen(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError("");
    if (!form.institution.trim() || !form.topic.trim() || !form.trainingDate) {
      setFormError("Institution, topic aur date zaroori hain.");
      return;
    }
    if (form.participants < 0) {
      setFormError("Participants 0 ya zyada hone chahiye.");
      return;
    }
    setSaving(true);
    try {
      let saved: TrainingSession;
      const payload = {
        type: form.type,
        institution: form.institution.trim(),
        trainingDate: form.trainingDate,
        location: form.location.trim(),
        participants: form.participants,
        topic: form.topic.trim(),
        instructor: form.instructor.trim(),
        feedback: form.feedback.trim(),
        achievements: form.achievements.trim(),
        mediaIds: editing?.mediaIds ?? [],
      };
      saved = editing ? await updateTraining(editing.id, payload) : await createTraining(payload);
      if (files && files.length > 0) {
        setUploading(true);
        for (const f of Array.from(files)) {
          await uploadMedia(f, { kind: f.type.startsWith("video/") ? "video" : f.type === "application/pdf" ? "document" : "photo", folder: "Training", trainingId: saved.id });
        }
        setUploading(false);
      }
      setFormOpen(false);
      await load();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not save. Dobara koshish karein.");
    } finally {
      setSaving(false);
      setUploading(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteTraining(deleteTarget.id);
      setDeleteTarget(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title={title}
        subtitle={subtitle}
        actions={
          <button type="button" onClick={openAdd} className="btn-accent">
            <Icon name="plus" className="h-4 w-4" /> {fixedType ? `Add ${fixedType} session` : "Add training session"}
          </button>
        }
      />

      <FilterBar>
        <SearchInput value={search} onChange={setSearch} placeholder="Search institution, topic…" />
        {!fixedType && (
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="input sm:w-64"
            aria-label="Filter by training type"
          >
            <option value="" className="bg-navy-900">All types</option>
            {TRAINING_TYPES.map((t) => (
              <option key={t} value={t} className="bg-navy-900">{t}</option>
            ))}
          </select>
        )}
      </FilterBar>

      {loading && <Loading label="Training sessions load ho rahe hain…" />}
      {error && !loading && <ErrorBanner message={error} onRetry={load} />}

      {!loading && !error && items.length === 0 && (
        <EmptyState
          icon={icon}
          title="No training sessions yet"
          hint="Abhi tak koi session record nahi — apni pehli training add karein."
          action={
            <button type="button" onClick={openAdd} className="btn-primary">
              Add first session
            </button>
          }
        />
      )}

      {!loading && !error && items.length > 0 && (
        <ul className="space-y-3">
          {items
            .filter((i) => !typeFilter || i.type === typeFilter)
            .map((item) => (
              <li key={item.id} className="card-pad">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-white">{item.topic || item.type}</h3>
                      <Chip tone="orange">{item.type}</Chip>
                    </div>
                    <p className="mt-1 text-sm text-slate-300">{item.institution}</p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {item.trainingDate} {item.location ? `• ${item.location}` : ""} • {item.participants} participants
                      {item.instructor ? ` • Instructor: ${item.instructor}` : ""}
                    </p>
                    {item.achievements && <p className="mt-2 text-sm text-emerald-300/90">✓ {item.achievements}</p>}
                    {item.feedback && <p className="mt-1 text-sm text-slate-400">Feedback: {item.feedback}</p>}
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => openEdit(item)} className="btn-ghost !min-h-9 !px-3 !py-1.5 text-xs">
                      <Icon name="edit" className="h-4 w-4" /> Edit
                    </button>
                    <button type="button" onClick={() => setDeleteTarget(item)} className="btn-danger !min-h-9 !px-3 !py-1.5 text-xs">
                      <Icon name="trash" className="h-4 w-4" /> Delete
                    </button>
                  </div>
                </div>
              </li>
            ))}
        </ul>
      )}

      <Modal open={formOpen} title={editing ? "Edit training session" : "New training session"} onClose={() => setFormOpen(false)}>
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300" role="alert">
              {formError}
            </div>
          )}
          <Field label="Training type">
            <select
              className="input"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value as TrainingType })}
              disabled={!!fixedType}
            >
              {TRAINING_TYPES.map((t) => (
                <option key={t} value={t} className="bg-navy-900">{t}</option>
              ))}
            </select>
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Institution / School *">
              <input className="input" value={form.institution} onChange={(e) => setForm({ ...form, institution: e.target.value })} placeholder="e.g. Govt High School Minchinabad" required />
            </Field>
            <Field label="Date *">
              <input type="date" className="input" value={form.trainingDate} onChange={(e) => setForm({ ...form, trainingDate: e.target.value })} required />
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Location">
              <input className="input" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Minchinabad" />
            </Field>
            <Field label="Participants *">
              <input type="number" min={0} className="input" value={form.participants} onChange={(e) => setForm({ ...form, participants: Number(e.target.value) })} required />
            </Field>
          </div>
          <Field label="Topic *">
            <input className="input" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} placeholder="e.g. Hands-on CPR and Bleeding Control" required />
          </Field>
          <Field label="Instructor">
            <input className="input" value={form.instructor} onChange={(e) => setForm({ ...form, instructor: e.target.value })} />
          </Field>
          <Field label="Feedback">
            <textarea className="input min-h-20 resize-y" value={form.feedback} onChange={(e) => setForm({ ...form, feedback: e.target.value })} placeholder="Participants ne kya kaha…" />
          </Field>
          <Field label="Achievements">
            <textarea className="input min-h-20 resize-y" value={form.achievements} onChange={(e) => setForm({ ...form, achievements: e.target.value })} placeholder="e.g. 45 students certified" />
          </Field>
          <Field label="Photos / files" hint="Session ki photos yahan attach karein (optional).">
            <input type="file" multiple accept="image/*,video/*,.pdf" className="input !py-2" onChange={(e) => setFiles(e.target.files)} />
          </Field>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setFormOpen(false)} className="btn-ghost">Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? (uploading ? "Uploading media…" : "Saving…") : editing ? "Save changes" : "Add session"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete training session?"
        message={deleteTarget ? `"${deleteTarget.topic || deleteTarget.type}" at ${deleteTarget.institution} (${deleteTarget.trainingDate}) delete ho jayega.` : ""}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        busy={deleting}
      />
    </div>
  );
}
