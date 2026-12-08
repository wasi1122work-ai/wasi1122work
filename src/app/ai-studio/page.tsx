"use client";

import { useEffect, useState, type FormEvent } from "react";
import { aiCaption, createSocial, listMedia, mediaDownloadUrl } from "@/lib/api-client";
import type { MediaFile, SocialPlatform } from "@/lib/types";
import { ErrorBanner, Field, Loading, PageHeader } from "@/components/ui";
import Icon from "@/components/icons";

const PLATFORMS: SocialPlatform[] = ["Facebook", "Instagram", "TikTok", "YouTube"];
// Categories the backend recognises for hashtag picks (see /api/ai/caption).
const CATEGORIES = ["CPR", "First Aid", "Fire Safety", "Road Safety", "Training", "Awareness", "Duty"];

export default function AiStudioPage() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [platform, setPlatform] = useState<SocialPlatform>("Facebook");
  const [category, setCategory] = useState("CPR");
  const [caption, setCaption] = useState("");
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [media, setMedia] = useState<MediaFile[]>([]);
  const [mediaLoading, setMediaLoading] = useState(true);
  const [selected, setSelected] = useState<number[]>([]);
  const [copied, setCopied] = useState(false);
  const [savingPost, setSavingPost] = useState(false);

  useEffect(() => {
    listMedia({ kind: "photo" })
      .then((r) => setMedia(r.items.slice(0, 24)))
      .catch(() => setMedia([]))
      .finally(() => setMediaLoading(false));
  }, []);

  async function handleGenerate(e: FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");
    if (!title.trim()) {
      setError("Title zaroori hai — kis kaam ki post hai?");
      return;
    }
    setBusy(true);
    try {
      const res = await aiCaption({ title: title.trim(), description: description.trim(), platform, category });
      setCaption(res.caption);
      setHashtags(res.hashtags ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Caption nahi ban saka. Dobara koshish karein.");
    } finally {
      setBusy(false);
    }
  }

  function toggleMedia(id: number) {
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  }

  async function copyCaption() {
    const text = `${caption}\n\n${hashtags.map((h) => (h.startsWith("#") ? h : `#${h}`)).join(" ")}`.trim();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Copy nahi ho saka — caption ko manually select karke copy karein.");
    }
  }

  async function saveToPlanner() {
    if (!caption.trim()) return;
    setSavingPost(true);
    setNotice("");
    try {
      await createSocial({
        platform,
        caption: caption.trim(),
        hashtags: hashtags.map((h) => h.replace(/^#/, "")),
        status: "draft",
        scheduledFor: null,
        mediaIds: selected,
      });
      setNotice("Social Planner mein draft ke tor par save ho gaya. Wahan se schedule karein.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save to planner.");
    } finally {
      setSavingPost(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="AI Studio"
        subtitle="Post ke liye caption aur hashtags banayein — phir khud manually post karein."
      />

      <div className="card-pad mb-4 flex items-start gap-3 border-orange-500/30 bg-orange-500/10">
        <Icon name="shield" className="mt-0.5 h-5 w-5 shrink-0 text-orange-400" />
        <p className="text-sm text-orange-100/90">
          Manual posting only — ye app kabhi khud post nahi karta. Caption copy karein aur apne phone se Facebook / Instagram par post karein.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <form onSubmit={handleGenerate} className="card-pad space-y-4">
          {error && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300" role="alert">
              {error}
            </div>
          )}
          <Field label="Title *">
            <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. CPR training at Govt High School" required />
          </Field>
          <Field label="Description">
            <textarea className="input min-h-24 resize-y" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Kya hua, kitne log thay, kya seekha…" />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Platform">
              <select className="input" value={platform} onChange={(e) => setPlatform(e.target.value as SocialPlatform)}>
                {PLATFORMS.map((p) => (
                  <option key={p} value={p} className="bg-navy-900">{p}</option>
                ))}
              </select>
            </Field>
            <Field label="Category">
              <select className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c} className="bg-navy-900">{c}</option>
                ))}
              </select>
            </Field>
          </div>
          <button type="submit" className="btn-accent w-full" disabled={busy}>
            {busy ? "Caption ban raha hai…" : "Generate caption"}
          </button>

          <div>
            <p className="label">Pick photos for this post (optional)</p>
            {mediaLoading && <Loading label="Photos load ho rahi hain…" />}
            {!mediaLoading && media.length === 0 && (
              <p className="text-sm text-slate-400">Abhi tak koi photo nahi — pehle Gallery mein upload karein.</p>
            )}
            <div className="grid grid-cols-4 gap-2">
              {media.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => toggleMedia(m.id)}
                  className={`relative aspect-square overflow-hidden rounded-xl ring-2 transition ${selected.includes(m.id) ? "ring-orange-500" : "ring-transparent hover:ring-white/30"}`}
                  aria-pressed={selected.includes(m.id)}
                  aria-label={`Select ${m.filename}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={mediaDownloadUrl(m.id)} alt={m.filename} className="h-full w-full object-cover" loading="lazy" />
                  {selected.includes(m.id) && (
                    <span className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-orange-500 text-white">
                      <Icon name="check" className="h-3.5 w-3.5" />
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </form>

        <div className="card-pad h-fit">
          <h2 className="mb-3 text-base font-bold text-white">Your caption</h2>
          {caption ? (
            <>
              <textarea
                className="input min-h-48 resize-y"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                aria-label="Generated caption (editable)"
              />
              <p className="label mt-4">Hashtags</p>
              <div className="flex flex-wrap gap-2">
                {hashtags.map((h, i) => (
                  <span key={i} className="badge bg-sky-500/20 text-sky-300">{h.startsWith("#") ? h : `#${h}`}</span>
                ))}
                {hashtags.length === 0 && <span className="text-sm text-slate-500">No hashtags generated.</span>}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" onClick={copyCaption} className="btn-primary">
                  <Icon name="copy" className="h-4 w-4" /> {copied ? "Copied!" : "Copy caption"}
                </button>
                <button type="button" onClick={saveToPlanner} className="btn-ghost" disabled={savingPost}>
                  {savingPost ? "Saving…" : "Save as planned post"}
                </button>
              </div>
              {notice && (
                <p className="mt-3 text-sm text-emerald-300" role="status">{notice}</p>
              )}
              <p className="mt-3 text-xs leading-relaxed text-slate-500">
                Caption ko edit karke apni marzi se badal sakte hain. Post karne se pehle ek dafa parh lein.
              </p>
            </>
          ) : (
            <p className="text-sm text-slate-400">
              Title likh kar “Generate caption” dabayein — yahan caption aur hashtags aayenge, jinhe edit aur copy kar sakte hain.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
