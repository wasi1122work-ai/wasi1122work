"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { createEmt, deleteEmt, listEmt, todayISO, updateEmt, uploadMedia } from "@/lib/api-client";
import type { EmtActivity, EmtActivityType } from "@/lib/types";
import { ErrorBanner, Field, Loading, PageHeader, Chip } from "@/components/ui";
import EmptyState from "@/components/EmptyState";
import Modal, { ConfirmDialog } from "@/components/Modal";
import Icon from "@/components/icons";

const EMT_TYPES: EmtActivityType[] = [
  "Ambulance Duty",
  "Medical Response Training",
  "Practical Demonstration",
  "Equipment Inspection",
  "Professional Development",
  "Emergency Preparedness",
  "Skills Development",
];

const EMPTY_FORM = {
  activityType: "Ambulance Duty" as EmtActivityType,
  date: todayISO(),
  title: "",
  description: "",
  location: "",
  notes: "",
};

type FormState = typeof EMPTY_FORM;

export default function EmtPage() {
  const [items, setItems] = useState<EmtActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<EmtActivity | null>(null);
  const [form, setForm] = useState<FormState>({ ...EMPTY_FORM });
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<EmtActivity | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [files, setFiles] = useState<FileList | null>(null);
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await listEmt();
      setItems(res.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load EMT activities.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function openAdd() {
    setEditing(null);
    setForm({ ...EMPTY_FORM, date: todayISO() });
    setFormError("");
    setFiles(null);
    setFormOpen(true);
  }

  function openEdit(item: EmtActivity) {
    setEditing(item);
    setForm({
      activityType: item.activityType,
      date: item.date,
      title: item.title,
      description: item.description,
      location: item.location,
      notes: item.notes,
    });
    setFormError("");
    setFiles(null);
    setFormOpen(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError("");
    if (!form.title.trim() || !form.date) {
      setFormError("Title aur date zaroori hain.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        activityType: form.activityType,
        date: form.date,
        title: form.title.trim(),
        description: form.description.trim(),
        location: form.location.trim(),
        notes: form.notes.trim(),
        mediaIds: editing?.mediaIds ?? [],
      };
      const saved = editing ? await updateEmt(editing.id, payload) : await createEmt(payload);
      if (files && files.length > 0) {
        setUploading(true);
        for (const f of Array.from(files)) {
          await uploadMedia(f, {
            kind: f.type.startsWith("video/") ? "video" : f.type === "application/pdf" ? "document" : "photo",
            folder: "EMT",
          });
        }
        setUploading(false);
        void saved;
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
      await deleteEmt(deleteTarget.id);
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
        title="EMT Work"
        subtitle="Ambulance duty, equipment checks aur professional activities."
        actions={
          <button type="button" onClick={openAdd} className="btn-accent">
            <Icon name="plus" className="h-4 w-4" /> New activity
          </button>
        }
      />

      <div className="card-pad mb-4 flex items-start gap-3 border-sky-500/30 bg-sky-500/10">
        <Icon name="shield" className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" />
        <p className="text-sm text-sky-100/90">
          Patient ki koi personal maloomat yahan kabhi na likhein — na naam, na phone, na medical details.
          Sirf apni duty aur professional activity record karein.
        </p>
      </div>

      {loading && <Loading label="EMT activities load ho rahi hain…" />}
      {error && !loading && <ErrorBanner message={error} onRetry={load} />}

      {!loading && !error && items.length === 0 && (
        <EmptyState
          icon="emt"
          title="No EMT activities yet"
          hint="Apni pehli duty ya activity add karein."
          action={
            <button type="button" onClick={openAdd} className="btn-primary">
              Add first activity
            </button>
          }
        />
      )}

      {!loading && !error && items.length > 0 && (
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.id} className="card-pad">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-white">{item.title}</h3>
                    <Chip tone="green">{item.activityType}</Chip>
                  </div>
                  {item.description && <p className="mt-1 text-sm text-slate-300">{item.description}</p>}
                  <p className="mt-1 text-xs text-slate-400">
                    {item.date} {item.location ? `• ${item.location}` : ""}
                  </p>
                  {item.notes && <p className="mt-2 rounded-lg bg-white/5 px-3 py-2 text-sm text-slate-300">Notes: {item.notes}</p>}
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

      <Modal open={formOpen} title={editing ? "Edit EMT activity" : "New EMT activity"} onClose={() => setFormOpen(false)}>
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300" role="alert">
              {formError}
            </div>
          )}
          <Field label="Activity type">
            <select className="input" value={form.activityType} onChange={(e) => setForm({ ...form, activityType: e.target.value as EmtActivityType })}>
              {EMT_TYPES.map((t) => (
                <option key={t} value={t} className="bg-navy-900">{t}</option>
              ))}
            </select>
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Date *">
              <input type="date" className="input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
            </Field>
            <Field label="Location">
              <input className="input" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Rescue Station Minchinabad" />
            </Field>
          </div>
          <Field label="Title *">
            <input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Morning ambulance duty" required />
          </Field>
          <Field label="Description">
            <textarea className="input min-h-24 resize-y" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Duty ki tafseel — patient details bilkul na likhein." />
          </Field>
          <Field label="Notes">
            <textarea className="input min-h-20 resize-y" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Extra notes…" />
          </Field>
          <Field label="Photos / files" hint="Optional.">
            <input type="file" multiple accept="image/*,video/*,.pdf" className="input !py-2" onChange={(e) => setFiles(e.target.files)} />
          </Field>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setFormOpen(false)} className="btn-ghost">Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? (uploading ? "Uploading media…" : "Saving…") : editing ? "Save changes" : "Add activity"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete EMT activity?"
        message={deleteTarget ? `"${deleteTarget.title}" (${deleteTarget.date}) delete ho jayega.` : ""}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        busy={deleting}
      />
    </div>
  );
}
