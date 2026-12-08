"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { createSocial, deleteSocial, listSocial, updateSocial } from "@/lib/api-client";
import type { SocialPlatform, SocialPost, WorkStatus } from "@/lib/types";
import { ErrorBanner, Field, Loading, PageHeader, Chip } from "@/components/ui";
import EmptyState from "@/components/EmptyState";
import Modal, { ConfirmDialog } from "@/components/Modal";
import Icon from "@/components/icons";

const PLATFORMS: SocialPlatform[] = ["Facebook", "Instagram", "TikTok", "YouTube"];
const STATUSES: WorkStatus[] = ["draft", "ready", "posted"];

const EMPTY_FORM = {
  platform: "Facebook" as SocialPlatform,
  caption: "",
  hashtags: "",
  status: "draft" as WorkStatus,
  scheduledFor: "",
};

type FormState = typeof EMPTY_FORM;

function statusTone(s: WorkStatus): "slate" | "blue" | "green" {
  return s === "posted" ? "green" : s === "ready" ? "blue" : "slate";
}

export default function SocialPlannerPage() {
  const [items, setItems] = useState<SocialPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<SocialPost | null>(null);
  const [form, setForm] = useState<FormState>({ ...EMPTY_FORM });
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<SocialPost | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [marking, setMarking] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await listSocial();
      setItems(res.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load planned posts.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function openAdd() {
    setEditing(null);
    setForm({ ...EMPTY_FORM });
    setFormError("");
    setFormOpen(true);
  }

  function openEdit(item: SocialPost) {
    setEditing(item);
    setForm({
      platform: item.platform,
      caption: item.caption,
      hashtags: item.hashtags.join(", "),
      status: item.status,
      scheduledFor: item.scheduledFor ? item.scheduledFor.slice(0, 16) : "",
    });
    setFormError("");
    setFormOpen(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError("");
    if (!form.caption.trim()) {
      setFormError("Caption zaroori hai.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        platform: form.platform,
        caption: form.caption.trim(),
        hashtags: form.hashtags.split(",").map((t) => t.trim().replace(/^#/, "")).filter(Boolean),
        status: form.status,
        scheduledFor: form.scheduledFor ? new Date(form.scheduledFor).toISOString() : null,
        mediaIds: editing?.mediaIds ?? [],
      };
      if (editing) await updateSocial(editing.id, payload);
      else await createSocial(payload);
      setFormOpen(false);
      await load();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not save. Dobara koshish karein.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteSocial(deleteTarget.id);
      setDeleteTarget(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete.");
    } finally {
      setDeleting(false);
    }
  }

  async function markPosted(item: SocialPost) {
    setMarking(item.id);
    try {
      await updateSocial(item.id, { status: "posted" });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update status.");
    } finally {
      setMarking(null);
    }
  }

  function downloadCaption(item: SocialPost) {
    const text = `${item.caption}\n\n${item.hashtags.map((h) => `#${h}`).join(" ")}`;
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `caption-${item.platform.toLowerCase()}-${item.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <PageHeader
        title="Social Planner"
        subtitle="Posts plan karein — draft, ready, phir posted mark karein. Posting hamesha manually."
        actions={
          <button type="button" onClick={openAdd} className="btn-accent">
            <Icon name="plus" className="h-4 w-4" /> Plan a post
          </button>
        }
      />

      {loading && <Loading label="Planned posts load ho rahe hain…" />}
      {error && !loading && <ErrorBanner message={error} onRetry={load} />}

      {!loading && !error && items.length === 0 && (
        <EmptyState
          icon="social"
          title="No planned posts yet"
          hint="Apni pehli post plan karein — ya AI Studio se caption bana kar yahan save karein."
          action={
            <button type="button" onClick={openAdd} className="btn-primary">
              Plan first post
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
                    <span className="text-base font-bold text-white">{item.platform}</span>
                    <Chip tone={statusTone(item.status)}>{item.status}</Chip>
                    {item.scheduledFor && (
                      <span className="text-xs text-slate-400">
                        Scheduled: {new Date(item.scheduledFor).toLocaleString()}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-slate-200">{item.caption}</p>
                  {item.hashtags.length > 0 && (
                    <p className="mt-1 text-xs text-sky-300/80">{item.hashtags.map((h) => `#${h}`).join(" ")}</p>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {item.status !== "posted" && (
                    <button
                      type="button"
                      onClick={() => markPosted(item)}
                      className="btn-primary !min-h-9 !px-3 !py-1.5 text-xs"
                      disabled={marking === item.id}
                    >
                      <Icon name="check" className="h-4 w-4" />
                      {marking === item.id ? "Saving…" : "Mark as posted"}
                    </button>
                  )}
                  <button type="button" onClick={() => downloadCaption(item)} className="btn-ghost !min-h-9 !px-3 !py-1.5 text-xs">
                    <Icon name="download" className="h-4 w-4" /> .txt
                  </button>
                  <button type="button" onClick={() => openEdit(item)} className="btn-ghost !min-h-9 !px-3 !py-1.5 text-xs">
                    <Icon name="edit" className="h-4 w-4" /> Edit
                  </button>
                  <button type="button" onClick={() => setDeleteTarget(item)} className="btn-danger !min-h-9 !px-3 !py-1.5 text-xs">
                    <Icon name="trash" className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal open={formOpen} title={editing ? "Edit planned post" : "Plan a post"} onClose={() => setFormOpen(false)}>
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300" role="alert">
              {formError}
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Platform">
              <select className="input" value={form.platform} onChange={(e) => setForm({ ...form, platform: e.target.value as SocialPlatform })}>
                {PLATFORMS.map((p) => (
                  <option key={p} value={p} className="bg-navy-900">{p}</option>
                ))}
              </select>
            </Field>
            <Field label="Status">
              <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as WorkStatus })}>
                {STATUSES.map((s) => (
                  <option key={s} value={s} className="bg-navy-900">{s}</option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="Caption *">
            <textarea className="input min-h-32 resize-y" value={form.caption} onChange={(e) => setForm({ ...form, caption: e.target.value })} placeholder="Post ka caption…" required />
          </Field>
          <Field label="Hashtags" hint="Comma se alag karein, # lagana zaroori nahi">
            <input className="input" value={form.hashtags} onChange={(e) => setForm({ ...form, hashtags: e.target.value })} placeholder="cpr, rescue1122, minchinabad" />
          </Field>
          <Field label="Scheduled for">
            <input type="datetime-local" className="input" value={form.scheduledFor} onChange={(e) => setForm({ ...form, scheduledFor: e.target.value })} />
          </Field>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setFormOpen(false)} className="btn-ghost">Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? "Saving…" : editing ? "Save changes" : "Add to planner"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete planned post?"
        message={deleteTarget ? `Ye ${deleteTarget.platform} post planner se delete ho jayegi.` : ""}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        busy={deleting}
      />
    </div>
  );
}
