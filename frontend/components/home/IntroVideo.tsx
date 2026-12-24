"use client";

// "Watch the tour" button for the homepage orientation strip: opens the 2-minute
// intro video (first-time visitors) in an overlay. Built 2026-12-24 by
// scripts/video/build.mjs, script in docs/video/.
//
// The MP4 lives in the public Supabase bucket "site-media" (scripts/upload-intro-video.mjs),
// not public/, so Vercel deployments don't carry it — same reasoning as lib/narration.ts.
// The poster is small and lives in public/ because the CSP img-src does not allow Supabase.

import { useEffect, useRef, useState } from "react";

const VIDEO_SRC =
  "https://clryhwqaqhvdikgesjbc.supabase.co/storage/v1/object/public/site-media/intro/HTR_Intro.mp4";
const POSTER = "/intro-video-poster.jpg";

export default function IntroVideo() {
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const trigger = triggerRef.current;
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      trigger?.focus();
    };
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-bold text-slate-700 bg-white border border-slate-300 hover:border-slate-400"
      >
        <svg viewBox="0 0 16 16" aria-hidden className="w-3 h-3 fill-current"><path d="M4 2.5v11l9-5.5z" /></svg>
        Watch the tour
        <span className="font-medium text-slate-400">2 min</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="A guided first look at Health Transformation Review"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4"
          onClick={() => setOpen(false)}
        >
          <div className="w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-end mb-2">
              <button
                ref={closeRef}
                type="button"
                onClick={() => setOpen(false)}
                className="px-3 py-1 rounded-lg text-sm font-bold text-white/80 hover:text-white hover:bg-white/10"
              >
                Close ✕
              </button>
            </div>
            <video
              src={VIDEO_SRC}
              poster={POSTER}
              controls
              autoPlay
              playsInline
              preload="metadata"
              className="w-full aspect-video rounded-xl bg-black shadow-2xl"
            >
              Your browser cannot play this video.
            </video>
          </div>
        </div>
      )}
    </>
  );
}
