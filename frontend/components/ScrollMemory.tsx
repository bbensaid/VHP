"use client";

import { useEffect, useRef, type RefObject } from "react";
import { usePathname } from "next/navigation";

/**
 * Back/forward scroll memory for the app's scroll box.
 *
 * Pages do not scroll the window: they scroll inside AppShell's `overflow-y-auto`
 * box (the layout is `h-screen`). Browsers and Next.js only save and restore the
 * WINDOW's position, so that box kept whatever offset the last page had: Back
 * landed at the bottom of the previous page, or somewhere unrelated, and a new
 * page opened part-way down. This does for the box what the browser does for
 * the window:
 *
 *  - link / router.push to a new page  → top of the page (or the #anchor, if any)
 *  - Back / Forward                     → exactly where the reader left that page
 *  - reload                             → where the reader was
 *
 * Positions are keyed by URL (path + query + hash) in sessionStorage, so they
 * survive a reload and a round trip through an external site.
 * Tested by e2e/scroll-memory.spec.ts.
 */
const STORE = "htr-scroll-memory";
// Pages that load data after paint (/book on a slow phone) get this long to grow tall
// enough. Safe to be generous: any wheel/touch/mouse/key from the reader stops it at once.
const RESTORE_FOR_MS = 10000;

const urlKey = () => location.pathname + location.search + location.hash;

function load(store: string): Record<string, number> {
  try { return JSON.parse(sessionStorage.getItem(store) || "{}"); } catch { return {}; }
}
function save(store: string, map: Record<string, number>) {
  try { sessionStorage.setItem(store, JSON.stringify(map)); } catch { /* private mode: in-memory only */ }
}

/**
 * `store` separates boxes: the Academy lesson player scrolls its own box inside an
 * overflow-hidden #app-scroll, and the two must not overwrite each other's positions.
 */
export default function ScrollMemory({ scrollRef, store = STORE }: { scrollRef: RefObject<HTMLElement | null>; store?: string }) {
  const pathname = usePathname();
  const positions = useRef<Record<string, number>>({});
  const currentKey = useRef<string>("");
  const isPop = useRef(false);
  const cancelRestore = useRef<() => void>(() => {});
  const first = useRef(true);

  // Record positions as the reader scrolls, and snapshot the page being left.
  useEffect(() => {
    positions.current = load(store);
    currentKey.current = urlKey();
    const el = scrollRef.current;
    if (!el) return;
    let t: ReturnType<typeof setTimeout> | undefined;
    const record = () => {
      if (!currentKey.current) return; // between pages: the URL and the content disagree
      positions.current[currentKey.current] = el.scrollTop;
      save(store, positions.current);
    };
    const onScroll = () => { clearTimeout(t); t = setTimeout(record, 120); };
    // Leaving by a click: snapshot before the new page replaces the content.
    const onClick = (e: MouseEvent) => {
      // Buttons too: the lesson player switches lessons with buttons, then pushes the new URL.
      if ((e.target as Element | null)?.closest?.('a[href], button, [role="button"]')) { clearTimeout(t); record(); }
    };
    // Leaving by Back/Forward: the URL has already changed, the content has not.
    const onPop = () => { clearTimeout(t); record(); isPop.current = true; };
    // Leaving by a full page load (external link, typed URL, reload).
    const onHide = () => { clearTimeout(t); record(); };
    el.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPop);
    window.addEventListener("pagehide", onHide);
    document.documentElement.dataset.scrollMemory = "ready"; // e2e waits on this
    return () => {
      clearTimeout(t);
      el.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("pagehide", onHide);
    };
  }, [scrollRef, store]);

  // On every page change: restore (Back/Forward/reload) or start fresh (new navigation).
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    cancelRestore.current();
    const popped = isPop.current;
    isPop.current = false;
    const wasFirst = first.current;
    first.current = false;

    // Next.js can commit the new page a moment BEFORE it updates the address bar.
    // Reading location then gives the old URL — no #anchor, wrong key — which sent
    // a /book#chapter-2 link to the top of /book. So pause recording, wait until
    // the URL matches the rendered page (max 1s), then decide.
    currentKey.current = "";
    let cancelled = false;
    let waitRaf = 0;
    let stopRun: () => void = () => {};
    const waitStart = performance.now();
    const urlMatches = () => {
      try { return location.pathname === pathname || decodeURI(location.pathname) === pathname; }
      catch { return location.pathname === pathname; }
    };
    const waitForUrl = () => {
      if (cancelled) return;
      if (!urlMatches() && performance.now() - waitStart < 1000) { waitRaf = requestAnimationFrame(waitForUrl); return; }
      stopRun = run(el);
    };
    const cancel = () => { cancelled = true; cancelAnimationFrame(waitRaf); stopRun(); };
    cancelRestore.current = cancel;
    waitForUrl();
    return cancel;

    function run(el: HTMLElement): () => void {
    const key = urlKey();
    currentKey.current = key;

    const navType = (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)?.type;
    const restoring = popped || (wasFirst && (navType === "reload" || navType === "back_forward"));

    const hash = decodeURIComponent(location.hash.slice(1));
    const saved = positions.current[key];

    let target: () => number | null;
    if (restoring && typeof saved === "number") {
      target = () => saved;
    } else if (hash) {
      target = () => {
        const a = document.getElementById(hash);
        if (!a) return null;
        const mt = parseFloat(getComputedStyle(a).scrollMarginTop) || 0;
        return el.scrollTop + a.getBoundingClientRect().top - el.getBoundingClientRect().top - mt;
      };
    } else if (wasFirst) {
      return () => {}; // a fresh visit: the browser already opened it at the top
    } else {
      target = () => 0;
    }

    // Keep applying the target while the page finishes rendering, until it sticks
    // or the reader takes over (wheel, touch, keys, scrollbar drag).
    let stopped = false;
    const start = performance.now();
    let raf = 0;
    const stop = () => { stopped = true; cancelAnimationFrame(raf); off(); };
    const userTookOver = () => stop();
    const off = () => {
      el.removeEventListener("wheel", userTookOver);
      el.removeEventListener("touchstart", userTookOver);
      el.removeEventListener("mousedown", userTookOver);
      window.removeEventListener("keydown", userTookOver);
    };
    el.addEventListener("wheel", userTookOver, { passive: true });
    el.addEventListener("touchstart", userTookOver, { passive: true });
    el.addEventListener("mousedown", userTookOver);
    window.addEventListener("keydown", userTookOver);
    let settledFrames = 0;
    const tick = () => {
      if (stopped) return;
      const y = target();
      if (y !== null) {
        const want = Math.max(0, Math.min(Math.round(y), el.scrollHeight - el.clientHeight));
        if (Math.abs(el.scrollTop - want) > 1) { el.scrollTop = want; settledFrames = 0; }
        else if (want === Math.round(y) && ++settledFrames > 10) return stop();
      }
      if (performance.now() - start > RESTORE_FOR_MS) return stop();
      raf = requestAnimationFrame(tick);
    };
    tick();
    return stop;
    }
  }, [pathname, scrollRef]);

  return null;
}
