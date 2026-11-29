import type { ReactNode } from "react";

/**
 * "How to read this chart" — a plain-words key printed WITH a chart, never only in a
 * footnote or a hover title (author, 2026-11-28: "the title is assumed to convey the
 * meaning? No it doesn't"). Every mark a chart draws — bar length, lines, ticks,
 * colours, dashes, empty rows — gets one sentence here.
 */
export default function HowToRead({ items, title = "How to read this chart", className = "" }: { items: ReactNode[]; title?: string; className?: string }) {
  return (
    <div className={`rounded-lg border border-sky-200 dark:border-sky-900 bg-sky-50/70 dark:bg-sky-950/40 px-4 py-3 text-[13px] leading-relaxed text-slate-700 dark:text-slate-300 ${className}`}>
      <div className="text-[11px] font-black uppercase tracking-widest text-sky-800 dark:text-sky-300 mb-1.5">{title}</div>
      <ul className="list-disc pl-5 space-y-1">
        {items.map((it, i) => <li key={i}>{it}</li>)}
      </ul>
    </div>
  );
}

/** The black reference line used in bar charts, drawn inline so the key shows the actual mark. */
export function TickMark() {
  return <span aria-hidden className="inline-block w-[2px] h-3.5 bg-slate-900 dark:bg-slate-100 align-[-2px] mx-0.5" />;
}
