"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { createEvent, deleteEvent, listEvents, todayISO, updateEvent, uploadMedia } from "@/lib/api-client";
import type { EventItem } from "@/lib/types";
import { ErrorBanner, Field, Loading, PageHeader, Chip } from "@/components/ui";
import EmptyState from "@/components/EmptyState";
import Modal, { ConfirmDialog } from "@/components/Modal";
import Icon from "@/components/icons";

const EMPTY_FORM = {
  title: "",
  eventDate: todayISO(),
  location: "",
  description: "",
  category: "Training",
};

type FormState = typeof EMPTY_FORM;

const EVENT_CATEGORIES = ["Training", "Awareness", "Duty", "Community", "Meeting", "Other"];

export default function EventsPage() {
  const [items, setItems] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<EventItem | null>(null);
  const [form, setForm] = useState<FormState>({ ...EMPTY_FORM });
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<EventItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [files, setFiles] = useState<FileList | null>(null);
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await listEvents();
      setItems(res.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load events.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function openAdd() {
    setEditing(null);
    setForm({ ...EMPTY_FORM, eventDate: todayISO() });
    setFormError("");
    setFiles(null);
    setFormOpen(true);
  }

  function openEdit(item: EventItem) {
    setEditing(item);
    setForm({
      title: item.title,
      eventDate: item.eventDate,
      location: item.location,
      description: item.description,
      category: item.category,
    });
    setFormError("");
    setFiles(null);
    setFormOpen(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError("");
    if (!form.title.trim() || !form.eventDate) {
      setFormError("Title aur date zaroori hain.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        eventDate: form.eventDate,
        location: form.location.trim(),
        description: form.description.trim(),
        category: form.category,
        mediaIds: editing?.mediaIds ?? [],
      };
      const saved = editing ? await updateEvent(editing.id, payload) : await createEvent(payload);
      if (files && files.length > 0) {
        setUploading(true);
        for (const f of Array.from(files)) {
          await uploadMedia(f, {
            kind: f.type.startsWith("video/") ? "video" : f.type === "application/pdf" ? "document" : "photo",
            folder: "Events",
            eventId: saved.id,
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
      await deleteEvent(deleteTarget.id);
      setDeleteTarget(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete.");
    } finally {
      setDeleting(false);
    }
  }

  const today = todayISO();
  const upcoming = items.filter((i) => i.eventDate >= today);
  const past = items.filter((i) => i.eventDate < today);

  function renderList(list: EventItem[], heading: string) {
    if (list.length === 0) return null;
    return (
      <div className="mb-6">
        <h2 className="mb-3 text-base font-bold text-white">{heading}</h2>
        <ul className="space-y-3">
          {list.map((item) => (
            <li key={item.id} className="card-pad">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-white">{item.title}</h3>
                    <Chip tone="blue">{item.category}</Chip>
                  </div>
                  {item.description && <p className="mt-1 text-sm text-slate-300">{item.description}</p>}
                  <p className="mt-1 text-xs text-slate-400">
                    {item.eventDate} {item.location ? `• ${item.location}` : ""}
                  </p>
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
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Events"
        subtitle="Aane wale sessions, duties aur community events."
        actions={
          <button type="button" onClick={openAdd} className="btn-accent">
            <Icon name="plus" className="h-4 w-4" /> New event
          </button>
        }
      />

      {loading && <Loading label="Events load ho rahe hain…" />}
      {error && !loading && <ErrorBanner message={error} onRetry={load} />}

      {!loading && !error && items.length === 0 && (
        <EmptyState
          icon="events"
          title="No events yet"
          hint="Agla training session ya event yahan add karein — dashboard par bhi dikhega."
          action={
            <button type="button" onClick={openAdd} className="btn-primary">
              Add first event
            </button>
          }
        />
      )}

      {!loading && !error && items.length > 0 && (
        <>
          {renderList(upcoming, "Upcoming")}
          {renderList(past, "Past events")}
        </>
      )}

      <Modal open={formOpen} title={editing ? "Edit event" : "New event"} onClose={() => setFormOpen(false)}>
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300" role="alert">
              {formError}
            </div>
          )}
          <Field label="Title *">
            <input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. CPR Awareness Camp" required />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Date *">
              <input type="date" className="input" value={form.eventDate} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} required />
            </Field>
            <Field label="Category">
              <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {EVENT_CATEGORIES.map((c) => (
                  <option key={c} value={c} className="bg-navy-900">{c}</option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="Location">
            <input className="input" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Minchinabad" />
          </Field>
          <Field label="Description">
            <textarea className="input min-h-24 resize-y" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Event ki tafseel…" />
          </Field>
          <Field label="Photos / files" hint="Optional.">
            <input type="file" multiple accept="image/*,video/*,.pdf" className="input !py-2" onChange={(e) => setFiles(e.target.files)} />
          </Field>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setFormOpen(false)} className="btn-ghost">Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? (uploading ? "Uploading media…" : "Saving…") : editing ? "Save changes" : "Add event"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete event?"
        message={deleteTarget ? `"${deleteTarget.title}" (${deleteTarget.eventDate}) delete ho jayega.` : ""}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        busy={deleting}
      />
    </div>
  );
}
