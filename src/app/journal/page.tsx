"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  createJournal,
  deleteJournal,
  listJournal,
  todayISO,
  updateJournal,
  uploadMedia,
} from "@/lib/api-client";
import type { JournalCategory, JournalEntry } from "@/lib/types";
import { ErrorBanner, Field, Loading, PageHeader, Chip } from "@/components/ui";
import EmptyState from "@/components/EmptyState";
import Modal, { ConfirmDialog } from "@/components/Modal";
import { FilterBar, SearchInput, FilterSelect } from "@/components/SearchFilter";
import Icon from "@/components/icons";

const JOURNAL_CATEGORIES: JournalCategory[] = [
  "Duty",
  "Training",
  "CPR",
  "First Aid",
  "Fire Safety",
  "Road Safety",
  "Awareness",
  "Operation",
  "Community",
  "Other",
];

const EMPTY_FORM = {
  date: todayISO(),
  time: "",
  title: "",
  description: "",
  category: "Duty" as JournalCategory,
  location: "",
  tags: "",
  notes: "",
};

type FormState = typeof EMPTY_FORM;

export default function JournalPage() {
  const [items, setItems] = useState<JournalEntry[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<JournalEntry | null>(null);
  const [form, setForm] = useState<FormState>({ ...EMPTY_FORM });
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<JournalEntry | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [files, setFiles] = useState<FileList | null>(null);
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await listJournal({
        search: search || undefined,
        category: category || undefined,
        from: from || undefined,
        to: to || undefined,
      });
      setItems(res.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load journal entries.");
    } finally {
      setLoading(false);
    }
  }, [search, category, from, to]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  function openAdd() {
    setEditing(null);
    setForm({ ...EMPTY_FORM, date: todayISO() });
    setFormError("");
    setFiles(null);
    setFormOpen(true);
  }

  function openEdit(item: JournalEntry) {
    setEditing(item);
    setForm({
      date: item.date,
      time: item.time,
      title: item.title,
      description: item.description,
      category: item.category,
      location: item.location,
      tags: item.tags.join(", "),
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
        date: form.date,
        time: form.time,
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category,
        location: form.location.trim(),
        tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
        notes: form.notes.trim(),
        mediaIds: editing?.mediaIds ?? [],
      };
      let saved: JournalEntry;
      saved = editing ? await updateJournal(editing.id, payload) : await createJournal(payload);
      if (files && files.length > 0) {
        setUploading(true);
        for (const f of Array.from(files)) {
          await uploadMedia(f, {
            kind: f.type.startsWith("video/") ? "video" : f.type === "application/pdf" ? "document" : "photo",
            folder: "Journal",
            journalId: saved.id,
          });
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
      await deleteJournal(deleteTarget.id);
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
        title="Daily Journal"
        subtitle="Roz ka kaam likhein — duty, training, awareness, operation."
        actions={
          <button type="button" onClick={openAdd} className="btn-accent">
            <Icon name="plus" className="h-4 w-4" /> New entry
          </button>
        }
      />

      <FilterBar>
        <SearchInput value={search} onChange={setSearch} placeholder="Search title ya description…" />
        <FilterSelect
          label="Category"
          value={category}
          onChange={setCategory}
          options={[{ value: "", label: "All categories" }, ...JOURNAL_CATEGORIES.map((c) => ({ value: c, label: c }))]}
        />
        <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="input sm:w-40" aria-label="From date" />
        <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="input sm:w-40" aria-label="To date" />
      </FilterBar>

      {loading && <Loading label="Journal load ho raha hai…" />}
      {error && !loading && <ErrorBanner message={error} onRetry={load} />}

      {!loading && !error && items.length === 0 && (
        <EmptyState
          icon="journal"
          title="No records yet"
          hint="Abhi tak koi journal entry nahi — apni pehli entry add karein, aaj ka kaam likhein."
          action={
            <button type="button" onClick={openAdd} className="btn-primary">
              Add first entry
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
                    <Chip tone="blue">{item.category}</Chip>
                  </div>
                  {item.description && <p className="mt-1 text-sm text-slate-300">{item.description}</p>}
                  <p className="mt-1 text-xs text-slate-400">
                    {item.date} {item.time ? `• ${item.time}` : ""} {item.location ? `• ${item.location}` : ""}
                  </p>
                  {item.tags.length > 0 && (
                    <p className="mt-1 text-xs text-sky-300/80">{item.tags.map((t) => `#${t}`).join(" ")}</p>
                  )}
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

      <Modal open={formOpen} title={editing ? "Edit journal entry" : "New journal entry"} onClose={() => setFormOpen(false)}>
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300" role="alert">
              {formError}
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Date *">
              <input type="date" className="input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
            </Field>
            <Field label="Time">
              <input type="time" className="input" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
            </Field>
          </div>
          <Field label="Title *">
            <input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. CPR training at Govt High School" required />
          </Field>
          <Field label="Description">
            <textarea className="input min-h-24 resize-y" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Aaj kya kaam hua, tafseel se likhein…" />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Category">
              <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as JournalCategory })}>
                {JOURNAL_CATEGORIES.map((c) => (
                  <option key={c} value={c} className="bg-navy-900">{c}</option>
                ))}
              </select>
            </Field>
            <Field label="Location">
              <input className="input" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Minchinabad" />
            </Field>
          </div>
          <Field label="Tags" hint="Comma se alag karein, e.g. school, cpr">
            <input className="input" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="school, cpr" />
          </Field>
          <Field label="Notes">
            <textarea className="input min-h-20 resize-y" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Extra notes…" />
          </Field>
          <Field label="Photos / files" hint="Is entry se attach karein (optional).">
            <input type="file" multiple accept="image/*,video/*,.pdf" className="input !py-2" onChange={(e) => setFiles(e.target.files)} />
          </Field>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setFormOpen(false)} className="btn-ghost">Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? (uploading ? "Uploading media…" : "Saving…") : editing ? "Save changes" : "Add entry"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete journal entry?"
        message={deleteTarget ? `"${deleteTarget.title}" (${deleteTarget.date}) delete ho jayega.` : ""}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        busy={deleting}
      />
    </div>
  );
}
