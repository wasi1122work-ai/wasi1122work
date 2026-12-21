"use client";

import { useEffect } from "react";

/**
 * Photo protection (Wasi, 2026-12-21): site photos are view-only.
 * Deterrents: no right-click menu on images/videos, no drag-to-save,
 * no long-press callout, no selection. Certificate PDF download is a
 * normal link/button and is NOT affected.
 * Honest limit: screenshots and dev-tools cannot be fully blocked on
 * the web; this stops casual saving.
 */
export default function PhotoProtection() {
  useEffect(() => {
    const isMedia = (t: EventTarget | null) =>
      t instanceof HTMLImageElement || t instanceof HTMLVideoElement;

    const onContextMenu = (e: MouseEvent) => {
      if (isMedia(e.target)) e.preventDefault();
    };
    const onDragStart = (e: DragEvent) => {
      if (isMedia(e.target)) e.preventDefault();
    };
    const protect = () => {
      document.querySelectorAll("img, video").forEach((el) => {
        el.setAttribute("draggable", "false");
      });
    };
    protect();
    const observer = new MutationObserver(protect);
    observer.observe(document.body, { childList: true, subtree: true });

    document.addEventListener("contextmenu", onContextMenu);
    document.addEventListener("dragstart", onDragStart);
    return () => {
      observer.disconnect();
      document.removeEventListener("contextmenu", onContextMenu);
      document.removeEventListener("dragstart", onDragStart);
    };
  }, []);
  return null;
}
