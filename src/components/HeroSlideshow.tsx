"use client";

import { useEffect, useState } from "react";

/**
 * Hero slideshow — Wasi's best edited training photos running at the top
 * of the public home like a headline, so the first impression lands the
 * moment the site opens. Crossfade + slow Ken Burns zoom, dark plum
 * overlay keeps the Cinzel headline readable. Respects
 * prefers-reduced-motion (static first photo) and pauses when the tab
 * is hidden. First photo loads eagerly, the rest lazy.
 */

export type HeroSlide = {
  src: string;
  label: string;
  href: string;
};

const SLIDE_MS = 4500;

export default function HeroSlideshow({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (slides.length < 2) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;

    let timer: number | undefined;
    const start = () => {
      window.clearInterval(timer);
      timer = window.setInterval(() => {
        if (!document.hidden) {
          setIndex((i) => (i + 1) % slides.length);
        }
      }, SLIDE_MS);
    };
    start();
    return () => window.clearInterval(timer);
  }, [slides.length, paused]);

  const active = slides[index];

  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="false">
      {slides.map((slide, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={slide.src}
          src={slide.src}
          alt={i === index ? `${slide.label} — Rescue 1122 training` : ""}
          loading={i === 0 ? "eager" : "lazy"}
          fetchPriority={i === 0 ? "high" : "low"}
          decoding="async"
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[1400ms] ease-in-out ${
            i === index ? "hero-kenburns opacity-100" : "opacity-0"
          }`}
        />
      ))}

      {/* dark plum overlay — strongest where the headline sits */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#180c12]/95 via-[#180c12]/70 to-[#180c12]/25"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#180c12] via-transparent to-[#180c12]/40"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-br from-[#ff512f]/15 via-transparent to-[#dd2476]/20 mix-blend-overlay"
      />

      {/* caption + dots, bottom right above the fold line */}
      <div className="absolute bottom-5 right-4 z-10 flex flex-col items-end gap-3 sm:right-6">
        <a
          href={active.href}
          className="rounded-full border border-white/20 bg-[#180c12]/70 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[#ffb59d] backdrop-blur transition hover:border-[#ff512f]/60 hover:text-white"
        >
          {active.label} →
        </a>
        <div className="flex items-center gap-2" role="tablist" aria-label="Hero photos">
          {slides.map((slide, i) => (
            <button
              key={slide.src}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Show ${slide.label} photo`}
              onClick={() => {
                setIndex(i);
                setPaused((p) => !p);
              }}
              className={`h-2 rounded-full transition-all duration-500 ${
                i === index
                  ? "w-8 bg-gradient-to-r from-[#ff512f] to-[#dd2476]"
                  : "w-2 bg-white/40 hover:bg-white/70"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
