"use client";

// Records the page a visitor was in the middle of (see lib/last-visit.ts).
// Waits for the page to render its heading, then stores title + exact URL
// (lesson and tab query strings included).

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { kindFor, saveVisit } from "@/lib/last-visit";
import { TOOLS } from "@/lib/taxonomy/tools";

const clean = (t: string | null | undefined) => (t ?? "").replace(/\s+/g, " ").trim();

export default function LastVisitTracker() {
  const pathname = usePathname() || "";

  useEffect(() => {
    const kind = kindFor(pathname);
    if (!kind) return;
    const t = setTimeout(() => {
      if (window.location.pathname !== pathname) return;
      const docTitle = clean(document.title.split(" | ")[0]);
      const h1 = clean(document.querySelector("#app-scroll main h1, main h1")?.textContent);
      // Never remember an error or not-found page.
      if (/not found|^404|something went wrong/i.test(`${docTitle} ${h1}`)) return;
      // A Research Lab hub holds several tools behind ?tab=: name the tool, not the hub.
      const here = window.location.pathname + window.location.search;
      const tool = kind === "tool" ? TOOLS.find((t) => t.href === here) ?? TOOLS.find((t) => t.href === pathname) : undefined;
      const title = (tool?.label ?? (kind === "lesson" || kind === "tool" ? h1 || docTitle : docTitle || h1)).slice(0, 140);
      if (!title) return;
      const detail = kind === "lesson" && docTitle && docTitle !== title ? docTitle.slice(0, 140) : undefined;
      saveVisit({ kind, href: here, title, detail, at: Date.now() });
    }, 1500);
    return () => clearTimeout(t);
  }, [pathname]);

  return null;
}
