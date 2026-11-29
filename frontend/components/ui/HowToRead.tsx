import type { ReactNode } from "react";
import { CHART_KEYS, type ChartKey, type ChartKeyId } from "@/lib/chart-keys";

/**
 * "How to read this chart" — a plain-words key printed WITH a chart, never only in a
 * footnote or a hover title (author, 2026-11-28: "the title is assumed to convey the
 * meaning? No it doesn't"). Every mark a chart draws — bar length, lines, ticks,
 * colours, dashes, empty rows — gets one sentence.
 *
 * Keys live in lib/chart-keys.ts, the single source the author guide is generated from:
 *   <HowToRead id="rht.stateCategories" vars={{ name: "Vermont" }} />
 * Item text supports **bold**, {tick} (the black reference line) and {var} substitutions.
 */
export default function HowToRead({ id, vars = {}, items, title, className = "" }: {
  id?: ChartKeyId; vars?: Record<string, string>; items?: ReactNode[]; title?: string; className?: string;
}) {
  const key: ChartKey | undefined = id ? CHART_KEYS[id] : undefined;
  const rows: ReactNode[] = items ?? (key ? key.items.map((t, i) => <Rich key={i} text={t} vars={vars} />) : []);
  return (
    <div className={`rounded-lg border border-sky-200 dark:border-sky-900 bg-sky-50/70 dark:bg-sky-950/40 px-4 py-3 text-[13px] leading-relaxed text-slate-700 dark:text-slate-300 ${className}`}>
      <div className="text-[11px] font-black uppercase tracking-widest text-sky-800 dark:text-sky-300 mb-1.5">{title ?? key?.title ?? "How to read this chart"}</div>
      <ul className="list-disc pl-5 space-y-1">
        {rows.map((it, i) => <li key={i}>{it}</li>)}
      </ul>
    </div>
  );
}

/** The black reference line used in bar charts, drawn inline so the key shows the actual mark. */
export function TickMark() {
  return <span aria-hidden className="inline-block w-0.5 h-3.5 bg-slate-900 dark:bg-slate-100 align-[-2px] mx-0.5" />;
}

function Rich({ text, vars }: { text: string; vars: Record<string, string> }) {
  const filled = text.replace(/\{(\w+)\}/g, (m, k) => (k === "tick" ? m : vars[k] ?? m));
  return (
    <>
      {filled.split(/(\*\*[^*]+\*\*|\{tick\})/g).map((part, i) =>
        part === "{tick}" ? <TickMark key={i} />
          : part.startsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong>
            : <span key={i}>{part}</span>)}
    </>
  );
}
