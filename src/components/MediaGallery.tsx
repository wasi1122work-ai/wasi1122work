"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CATEGORIES,
  MEDIA_ITEMS,
  MEDIA_SESSIONS,
  SESSION_FACTS,
  categoryCount,
  formatDate,
  previewUrl,
  thumbUrl,
  type MediaItem,
} from "@/lib/public-media";
import { StatusBadge } from "./PublicChrome";

const PAGE = 60;
type TypeFilter = "all" | "photo" | "video";

export default function MediaGallery({
  initialCategory = "",
  initialDate = "",
}: {
  initialCategory?: string;
  initialDate?: string;
}) {
  const [category, setCategory] = useState(initialCategory);
  const [date, setDate] = useState(initialDate);
  const [type, setType] = useState<TypeFilter>("all");
  const [search, setSearch] = useState("");
  const [visible, setVisible] = useState(PAGE);
  const [lightbox, setLightbox] = useState<number | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return MEDIA_ITEMS.filter(
      (i) =>
        (!category || i.categories.includes(category)) &&
        (!date || i.date === date) &&
        (type === "all" || i.type === type) &&
        (!q || i.filename.toLowerCase().includes(q)),
    );
  }, [category, date, type, search]);

  useEffect(() => setVisible(PAGE), [category, date, type, search]);

  const current: MediaItem | null =
    lightbox !== null && filtered[lightbox] ? filtered[lightbox] : null;

  useEffect(() => {
    if (lightbox === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
      if (e.key === "ArrowRight")
        setLightbox((v) => (v === null ? v : Math.min(v + 1, filtered.length - 1)));
      if (e.key === "ArrowLeft") setLightbox((v) => (v === null ? v : Math.max(v - 1, 0)));
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [lightbox, filtered.length]);

  const pickCategory = (name: string) => {
    setCategory((c) => (c === name ? "" : name));
    document.getElementById("gallery-grid")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      {/* ---------- category cards ---------- */}
      <section className="mx-auto max-w-6xl px-4 pt-12 sm:px-6" aria-label="Categories">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((cat) => {
            const active = category === cat.name;
            return (
              <button
                key={cat.name}
                type="button"
                onClick={() => pickCategory(cat.name)}
                aria-pressed={active}
                className={`group overflow-hidden rounded-3xl border text-left transition duration-300 hover:-translate-y-1 ${
                  active
                    ? "border-[#ff512f] ring-2 ring-[#ff512f]/50"
                    : "border-white/10 hover:border-[#ff512f]/40"
                } bg-[#221019]/80`}
              >
                <span className="relative block aspect-[16/11] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={cat.cover}
                    alt={`${cat.name} training — edited featured photo`}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-[#180c12]/90 via-transparent to-transparent" />
                  <span className="badge absolute right-3 top-3 bg-[#180c12]/80 text-[#ffb59d]">
                    {categoryCount(cat.name)} items
                  </span>
                  <span className="absolute bottom-4 left-5 right-5">
                    <span className="block font-display text-2xl font-black tracking-wide text-white drop-shadow-lg">
                      {cat.name}
                    </span>
                    <span className="mt-2 inline-flex rounded-full bg-gradient-to-r from-[#ff512f] to-[#dd2476] px-3 py-1 text-xs font-bold text-white">
                      Open folder →
                    </span>
                  </span>
                </span>
                <span className="block px-5 py-4 text-sm leading-relaxed text-[#c9ada6]">
                  {cat.blurb}
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-4 text-center text-xs leading-relaxed text-[#ab8f88]">
          Categories are session-level: a multi-module training day tags all of
          that day&apos;s media with each module taught. Program names such as
          PLSP / CADRE are only used where documents confirm them — see{" "}
          <a href="/training-history" className="font-semibold text-[#ff8a5c] hover:text-[#ffb59d]">
            Training History
          </a>
          .
        </p>
      </section>

      {/* ---------- filters ---------- */}
      <section id="gallery-grid" className="mx-auto max-w-6xl scroll-mt-28 px-4 pb-20 pt-10 sm:px-6">
        <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur sm:p-5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCategory("")}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                !category
                  ? "bg-gradient-to-r from-[#ff512f] to-[#dd2476] text-white"
                  : "border border-white/15 bg-white/5 text-[#e7d5cf] hover:bg-white/10"
              }`}
            >
              All ({MEDIA_ITEMS.length})
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.name}
                type="button"
                onClick={() => setCategory(category === cat.name ? "" : cat.name)}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  category === cat.name
                    ? "bg-gradient-to-r from-[#ff512f] to-[#dd2476] text-white"
                    : "border border-white/15 bg-white/5 text-[#e7d5cf] hover:bg-white/10"
                }`}
              >
                {cat.name} ({categoryCount(cat.name)})
              </button>
            ))}
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <label className="block">
              <span className="label">Session date</span>
              <select
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="input"
                aria-label="Filter by session date"
              >
                <option value="">All dates (14 sessions)</option>
                {MEDIA_SESSIONS.map((s) => (
                  <option key={s.date} value={s.date}>
                    {formatDate(s.date)} — {s.photos + s.videos} items ({s.dateStatus})
                  </option>
                ))}
              </select>
            </label>
            <div>
              <span className="label">Media type</span>
              <div className="flex overflow-hidden rounded-2xl border border-white/15" role="group" aria-label="Media type">
                {(["all", "photo", "video"] as TypeFilter[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setType(t)}
                    aria-pressed={type === t}
                    className={`min-h-11 flex-1 px-3 text-sm font-semibold capitalize transition ${
                      type === t
                        ? "bg-gradient-to-r from-[#ff512f] to-[#dd2476] text-white"
                        : "bg-white/5 text-[#e7d5cf] hover:bg-white/10"
                    }`}
                  >
                    {t === "all" ? "All" : t === "photo" ? "Photos" : "Videos"}
                  </button>
                ))}
              </div>
            </div>
            <label className="block">
              <span className="label">Search filename</span>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="e.g. IMG_20261211"
                className="input"
                type="search"
              />
            </label>
          </div>
          <p className="mt-4 text-sm text-[#c9ada6]" aria-live="polite">
            Showing{" "}
            <strong className="text-white">{Math.min(visible, filtered.length)}</strong> of{" "}
            <strong className="text-white">{filtered.length}</strong> items
            {category ? <> in <strong className="text-white">{category}</strong></> : null}
            {date ? <> on <strong className="text-white">{formatDate(date)}</strong></> : null}.
            Featured photos are professionally edited; the full archive is
            colour-enhanced in-browser. Originals stay untouched in Google Drive.
          </p>
        </div>

        {/* ---------- grid ---------- */}
        {filtered.length === 0 ? (
          <p className="mt-12 text-center text-[#c9ada6]">
            No media matches these filters.{" "}
            <button
              type="button"
              className="font-bold text-[#ff8a5c]"
              onClick={() => {
                setCategory("");
                setDate("");
                setType("all");
                setSearch("");
              }}
            >
              Clear all filters
            </button>
          </p>
        ) : (
          <>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
              {filtered.slice(0, visible).flatMap((item, idx, arr) => {
                const showHeading = idx === 0 || arr[idx - 1].date !== item.date;
                const facts = SESSION_FACTS[item.date];
                const heading = showHeading ? (
                  <div key={`h-${item.date}`} className="col-span-full mt-6 first:mt-0">
                    <h3 className="font-display text-xl font-black text-white">
                      {formatDate(item.date)}
                      <span className="ml-3 align-middle text-xs font-bold uppercase tracking-widest text-[#ff8a5c]">
                        {facts?.program ?? item.categories.join(" • ")}
                      </span>
                    </h3>
                    <p className="mt-1 text-sm text-[#c9ada6]">
                      {facts?.venue ?? "Minchinabad, District Bahawalnagar"} • {item.dateStatus}
                    </p>
                  </div>
                ) : null;
                return [heading, (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightbox(idx)}
                  className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#221019] text-left transition hover:border-[#ff512f]/50"
                  aria-label={`${item.type === "video" ? "Play video" : "View photo"} ${item.filename}, ${formatDate(item.date)}`}
                >
                  <span className="relative block aspect-[4/3] overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.featured ?? thumbUrl(item.id, 800)}
                      alt={`${item.categories.join(", ")} training, ${formatDate(item.date)}`}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${
                        item.featured ? "" : "media-enhanced"
                      }`}
                    />
                    <span className="absolute inset-0 bg-gradient-to-t from-[#180c12]/85 via-transparent to-transparent" />
                    {item.type === "video" ? (
                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#ff512f] to-[#dd2476] text-white shadow-lg shadow-black/40 transition group-hover:scale-110">
                          <svg viewBox="0 0 24 24" className="ml-0.5 h-5 w-5 fill-current" aria-hidden="true">
                            <path d="M8 5v14l11-7z" />
                          </svg>
                        </span>
                      </span>
                    ) : null}
                    {item.featured ? (
                      <span className="badge absolute left-2 top-2 bg-gradient-to-r from-[#ff512f] to-[#dd2476] text-white">
                        Featured
                      </span>
                    ) : null}
                    <span className="absolute bottom-2 left-3 right-3 text-xs font-semibold text-white">
                      {formatDate(item.date)}
                      <span className="block truncate font-normal text-[#e7d5cf]/80">
                        {item.categories.join(" • ")}
                      </span>
                    </span>
                  </span>
                </button>
                )];
              })}
            </div>
            {visible < filtered.length ? (
              <div className="mt-10 text-center">
                <button
                  type="button"
                  onClick={() => setVisible((v) => v + PAGE)}
                  className="btn-primary text-base"
                >
                  Load more ({filtered.length - visible} remaining)
                </button>
              </div>
            ) : null}
          </>
        )}
      </section>

      {/* ---------- lightbox ---------- */}
      {current ? (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-black/95 backdrop-blur"
          role="dialog"
          aria-modal="true"
          aria-label={`${current.filename} viewer`}
          onClick={() => setLightbox(null)}
        >
          <div
            className="flex items-center justify-between gap-3 px-4 py-3 text-sm text-[#e7d5cf]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-w-0">
              <p className="truncate font-semibold text-white">{current.filename}</p>
              <p className="flex flex-wrap items-center gap-2 text-xs text-[#c9ada6]">
                {formatDate(current.date)} <StatusBadge status={current.dateStatus} />
                <span>{current.categories.join(" • ")}</span>
                <span>
                  {(lightbox ?? 0) + 1} / {filtered.length}
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setLightbox(null)}
              aria-label="Close viewer"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/20 text-xl text-white transition hover:bg-white/10"
            >
              ×
            </button>
          </div>

          <div
            className="relative flex flex-1 items-center justify-center px-2 pb-6 sm:px-16"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Previous item"
              disabled={(lightbox ?? 0) <= 0}
              onClick={() => setLightbox((v) => Math.max((v ?? 0) - 1, 0))}
              className="absolute left-2 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/60 text-2xl text-white transition hover:bg-white/10 disabled:opacity-30 sm:left-4"
            >
              ‹
            </button>
            {current.type === "video" ? (
              <iframe
                key={current.id}
                src={previewUrl(current.id)}
                title={`Video ${current.filename}`}
                allow="autoplay; fullscreen"
                allowFullScreen
                className="aspect-video max-h-full w-full max-w-5xl rounded-2xl border border-white/10 bg-black"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={current.id}
                src={current.featured ?? thumbUrl(current.id, 1600)}
                alt={`${current.categories.join(", ")} training, ${formatDate(current.date)}`}
                referrerPolicy="no-referrer"
                className={`max-h-full max-w-full rounded-2xl object-contain ${
                  current.featured ? "" : "media-enhanced"
                }`}
              />
            )}
            <button
              type="button"
              aria-label="Next item"
              disabled={(lightbox ?? 0) >= filtered.length - 1}
              onClick={() =>
                setLightbox((v) => Math.min((v ?? 0) + 1, filtered.length - 1))
              }
              className="absolute right-2 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/60 text-2xl text-white transition hover:bg-white/10 disabled:opacity-30 sm:right-4"
            >
              ›
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
