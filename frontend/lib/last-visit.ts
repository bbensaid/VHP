// "Pick up where you left off" (homepage, author-approved 2026-11-29).
// Remembers the last lesson, book chapter, Research Lab tool or briefing a visitor
// opened, in this browser only (localStorage). Nothing is sent anywhere.

export type VisitKind = "lesson" | "course" | "chapter" | "tool" | "briefing";

export interface LastVisit {
  kind: VisitKind;
  href: string;
  title: string;
  detail?: string;
  at: number;
}

const KEY = "htr-last-visit";

export const VISIT_LABEL: Record<VisitKind, string> = {
  lesson: "Lesson",
  course: "Course",
  chapter: "Book chapter",
  tool: "Research Lab tool",
  briefing: "Briefing",
};

/** Which pages count as "something you were in the middle of". */
export function kindFor(pathname: string): VisitKind | null {
  const s = pathname.split("/").filter(Boolean);
  if (s[0] === "academy" && s[1] === "tracks" && s.length >= 4) return "lesson";
  if (s[0] === "academy" && s[1] === "tracks" && s.length === 3) return "course";
  if (s[0] === "read" && s.length === 2) return "chapter";
  if (s[0] === "research-lab" && s.length >= 2) return "tool";
  if (s[0] === "briefings" && s.length === 2) return "briefing";
  return null;
}

export function saveVisit(v: LastVisit) {
  try { localStorage.setItem(KEY, JSON.stringify(v)); } catch {}
}

export function readVisit(): LastVisit | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as LastVisit;
    return v && typeof v.href === "string" && v.href.startsWith("/") && typeof v.title === "string" && v.kind in VISIT_LABEL ? v : null;
  } catch {
    return null;
  }
}
