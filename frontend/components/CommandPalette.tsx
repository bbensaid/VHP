// components/CommandPalette.tsx
// ⌘K palette. One grouped, keyboard-navigable list (Pages → Articles →
// Glossary) — no tabs. Titles wrap to two lines instead of truncating, the
// query is highlighted, and each article carries its pillar colour.
// Contrast: all text on white is slate-500 or darker (≥ 4.5:1).

"use client";
import { useBrand } from "@/components/BrandContext";
import { isVisibleHref } from "@/lib/brand";
import { PILLARS } from "@/lib/taxonomy/pillars";

import React, { useEffect, useState, useMemo, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { client } from "@/lib/sanity";
import {
  MagnifyingGlassIcon,
  ChartBarIcon,
  BuildingLibraryIcon,
  GlobeAmericasIcon,
  DocumentTextIcon,
  ArrowRightIcon,
  HomeIcon,
  MapIcon,
  BeakerIcon,
  ScaleIcon,
  ChatBubbleLeftRightIcon,
  UserCircleIcon,
  CreditCardIcon,
  BookmarkIcon,
  WrenchScrewdriverIcon,
  NewspaperIcon,
  BookOpenIcon,
  MapPinIcon,
} from "@heroicons/react/24/outline";

export type CommandItem = {
  id: string;
  title: string;
  category: "Navigation" | "State" | "Tool" | "Actions" | "Launch Tool";
  href: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  shortcut?: string;
  // Other names for the same page: matched by search and voice, never shown as rows.
  aliases?: string[];
};

type SanityArticle = {
  _id: string;
  title: string;
  slug: { current: string };
  pillar?: string;
};

type SanityGlossary = {
  _id: string;
  term: string;
  description?: string;
};

export const COMMANDS: CommandItem[] = [
  // Navigation
  { id: "nav-0", title: "Home", category: "Navigation", href: "/", icon: HomeIcon, shortcut: "H" },
  { id: "nav-1", title: "Economics Monitor", category: "Navigation", href: "/economics", icon: ChartBarIcon, shortcut: "E" },
  { id: "nav-2", title: "Policy Analysis", category: "Navigation", href: "/policy", icon: BuildingLibraryIcon, shortcut: "P" },
  { id: "nav-3", title: "Technology Radar", category: "Navigation", href: "/technology", icon: GlobeAmericasIcon, shortcut: "T" },
  { id: "nav-4", title: "Clinical Intelligence", category: "Navigation", href: "/clinical", icon: BeakerIcon, shortcut: "C" },
  { id: "nav-5", title: "Operations Intelligence", category: "Navigation", href: "/operations", icon: BuildingLibraryIcon, shortcut: "O" },
  // Not a pillar — the cross-cutting test applied to the five above.
  { id: "nav-5b", title: "The Equity Imperative", category: "Navigation", href: "/equity", icon: ScaleIcon, shortcut: "Q" },
  { id: "dash-1", title: "National Dashboard", category: "Navigation", href: "/dashboard", icon: MapIcon, aliases: ["Go to State Dashboard", "State Dashboard"] },
  { id: "dash-2", title: "Investment Tracker", category: "Navigation", href: "/economics/investment", icon: DocumentTextIcon },
  { id: "dash-3", title: "HTI Dashboard (five-pillar status)", category: "Tool", href: "/hti-dashboard", icon: ChartBarIcon },
  { id: "nav-6", title: "Go to AI Analyst", category: "Navigation", href: "/chat", icon: ChatBubbleLeftRightIcon, aliases: ["Start new conversation"] },
  { id: "nav-7", title: "Go to Research Lab", category: "Navigation", href: "/research-lab", icon: BeakerIcon },
  { id: "nav-9", title: "Go to Community", category: "Navigation", href: "/community", icon: GlobeAmericasIcon },
  { id: "nav-10", title: "Go to Account", category: "Navigation", href: "/account", icon: UserCircleIcon },
  { id: "nav-11", title: "Go to Pricing", category: "Navigation", href: "/pricing", icon: CreditCardIcon, aliases: ["Upgrade plan"] },
  { id: "nav-12", title: "Free Pro Bono Help", category: "Navigation", href: "/pro-bono", icon: ScaleIcon, aliases: ["Advisory", "Request help", "Nonprofit", "Public sector"] },
  { id: "nav-13", title: "Teach with HTR", category: "Navigation", href: "/teach", icon: DocumentTextIcon, aliases: ["Instructor guide", "Syllabus", "Courses to teach"] },
  // State
  { id: "st-1", title: "Vermont Profile", category: "State", href: "/dashboard/vermont", icon: MapPinIcon },
  { id: "st-2", title: "Texas Profile", category: "State", href: "/dashboard/texas", icon: MapPinIcon },
  { id: "st-3", title: "California Profile", category: "State", href: "/dashboard/california", icon: MapPinIcon },
  { id: "st-4", title: "New York Profile", category: "State", href: "/dashboard/new_york", icon: MapPinIcon },
  // Actions
  { id: "act-3", title: "View saved articles", category: "Actions", href: "/account/bookmarks", icon: BookmarkIcon },
  // Launch Tool
  { id: "tool-1", title: "Open APM Calculator", category: "Launch Tool", href: "/research-lab?tool=apm", icon: WrenchScrewdriverIcon },
  { id: "tool-2", title: "Open CEA Calculator", category: "Launch Tool", href: "/research-lab?tool=cea", icon: WrenchScrewdriverIcon },
  { id: "tool-3", title: "Open HCC Scoring", category: "Launch Tool", href: "/research-lab?tool=hcc", icon: WrenchScrewdriverIcon },
  { id: "tool-4", title: "Open FHIR Lab", category: "Launch Tool", href: "/research-lab?tool=fhir", icon: WrenchScrewdriverIcon },
];

// Page groups, in display order.
const PAGE_GROUPS: { label: string; categories: CommandItem["category"][] }[] = [
  { label: "Pages", categories: ["Navigation"] },
  { label: "State profiles", categories: ["State"] },
  { label: "Tools", categories: ["Tool", "Launch Tool"] },
  { label: "Actions", categories: ["Actions"] },
];

// One flat row model drives rendering AND keyboard navigation, so the arrow
// keys walk every visible result top to bottom.
type Row = {
  key: string;
  group: string;
  href: string;
  title: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  subtitle?: string;
  pillar?: { label: string; dot: string };
  kind?: string;
};

function pillarMeta(raw?: string): Row["pillar"] {
  if (!raw) return undefined;
  const id = raw.toLowerCase();
  const p = PILLARS.find((x) => x.id === id);
  if (p) return { label: p.label, dot: p.classes.dot };
  // Equity is the cross-cutting test, not a pillar: neutral dot, never a pillar colour.
  if (id === "equity") return { label: "Equity", dot: "bg-slate-400" };
  return { label: raw.charAt(0).toUpperCase() + raw.slice(1), dot: "bg-slate-300" };
}

function Highlight({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const parts = text.split(new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "ig"));
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === q.toLowerCase() ? (
          <mark key={i} className="bg-transparent text-indigo-700 dark:text-indigo-300 font-semibold underline decoration-indigo-300 dark:decoration-indigo-500 decoration-2 underline-offset-2">
            {part}
          </mark>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        )
      )}
    </>
  );
}

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="inline-flex min-w-5 items-center justify-center rounded border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 px-1 font-sans text-xs font-medium text-slate-600 dark:text-slate-300 shadow-sm">
      {children}
    </kbd>
  );
}

export default function CommandPalette() {
  const { config: brand } = useBrand();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [articles, setArticles] = useState<SanityArticle[]>([]);
  const [glossary, setGlossary] = useState<SanityGlossary[]>([]);
  const [searching, setSearching] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    const onKeydown = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setIsOpen((open) => !open);
      }
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeydown);
    return () => window.removeEventListener("keydown", onKeydown);
  }, []);

  const filteredCommands = useMemo(() => {
    const available = COMMANDS.filter((c) => isVisibleHref(c.href, brand));
    if (!query) return available;
    return available.filter((c) =>
      [c.title, ...(c.aliases ?? [])].some((n) => n.toLowerCase().includes(query.toLowerCase()))
    );
  }, [query, brand]);

  // Sanity content search — debounced, fires when query ≥ 2 chars
  useEffect(() => {
    if (query.trim().length < 2) {
      setArticles([]);
      setGlossary([]);
      setSearching(false);
      return;
    }
    setSearching(true);
    const timer = setTimeout(async () => {
      try {
        const q = query.trim();
        const [arts, defs] = await Promise.all([
          client.fetch<SanityArticle[]>(
            `*[_type == "policyAnalysis" && title match $q + "*"][0..7]{_id, title, slug, pillar}`,
            { q }
          ),
          client.fetch<SanityGlossary[]>(
            `*[_type == "definition" && term match $q + "*"][0..4]{_id, term, description}`,
            { q }
          ),
        ]);
        setArticles(arts ?? []);
        setGlossary(defs ?? []);
      } catch {
        // Search failed silently — page results still available
      } finally {
        setSearching(false);
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [query]);

  const rows = useMemo((): Row[] => {
    const out: Row[] = [];
    for (const g of PAGE_GROUPS) {
      for (const c of filteredCommands.filter((c) => g.categories.includes(c.category))) {
        out.push({ key: c.id, group: g.label, href: c.href, title: c.title, icon: c.icon });
      }
    }
    for (const a of articles) {
      out.push({
        key: a._id,
        group: "Articles",
        href: `/articles/${a.slug.current}`,
        title: a.title,
        icon: NewspaperIcon,
        pillar: pillarMeta(a.pillar),
        kind: "Article",
      });
    }
    for (const g of glossary) {
      out.push({
        key: g._id,
        group: "Glossary",
        href: `/academy/glossary#${g._id}`,
        title: g.term,
        icon: BookOpenIcon,
        subtitle: g.description,
        kind: "Definition",
      });
    }
    return out;
  }, [filteredCommands, articles, glossary]);

  const runCommand = useCallback((href: string) => {
    setIsOpen(false);
    setQuery("");
    router.push(href);
  }, [router]);

  const onInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!rows.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((i) => (i + 1) % rows.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((i) => (i - 1 + rows.length) % rows.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const r = rows[selectedIndex];
      if (r) runCommand(r.href);
    }
  };

  useEffect(() => { setSelectedIndex(0); }, [query]);
  useEffect(() => {
    if (selectedIndex >= rows.length) setSelectedIndex(0);
  }, [rows.length, selectedIndex]);

  // Keep the active row in view while arrowing.
  useEffect(() => {
    listRef.current
      ?.querySelector<HTMLElement>(`[data-row-index="${selectedIndex}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [selectedIndex]);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "unset";
  }, [isOpen]);

  if (!isOpen) return null;

  const showSkeleton = searching && articles.length === 0 && glossary.length === 0;
  const noResults = !searching && rows.length === 0;
  const contentCount = articles.length + glossary.length;

  let lastGroup = "";

  return (
    <div className="cmdk-top fixed inset-0 z-(--z-modal) flex items-start justify-center px-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm"
        onClick={() => setIsOpen(false)}
      />

      {/* Modal */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search"
        className="relative w-full max-w-2xl overflow-hidden rounded-2xl bg-white dark:bg-slate-900 shadow-2xl ring-1 ring-slate-900/10 dark:ring-slate-700 flex flex-col animate-in fade-in zoom-in-95 duration-100"
      >
        {/* Input */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-200 dark:border-slate-700">
          <MagnifyingGlassIcon className="w-5 h-5 text-slate-500 shrink-0" aria-hidden="true" />
          <input
            type="text"
            className="flex-1 bg-transparent text-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-500 focus:outline-none cmdk-input"
            placeholder="Search pages, articles, glossary…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onInputKeyDown}
            autoFocus
            role="combobox"
            aria-expanded="true"
            aria-controls="cmdk-list"
            aria-activedescendant={rows[selectedIndex] ? `cmdk-row-${selectedIndex}` : undefined}
            aria-label="Command palette search"
          />
          {searching && (
            <div className="w-4 h-4 border-2 border-slate-200 border-t-indigo-500 rounded-full animate-spin shrink-0" aria-label="Searching" />
          )}
          <button
            onClick={() => setIsOpen(false)}
            className="rounded-md p-1 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Close command palette"
          >
            <Kbd>esc</Kbd>
          </button>
        </div>

        {/* Results */}
        <div ref={listRef} id="cmdk-list" role="listbox" className="cmdk-list overflow-y-auto overscroll-contain pb-2">
          {rows.map((r, index) => {
            const active = index === selectedIndex;
            const Icon = r.icon;
            const header = r.group !== lastGroup ? r.group : null;
            lastGroup = r.group;
            return (
              <React.Fragment key={r.key}>
                {header && (
                  <div className="sticky top-0 z-10 flex items-center justify-between bg-white/95 dark:bg-slate-900/95 backdrop-blur px-5 pt-3 pb-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    <span>{header}</span>
                    {header === "Articles" && <span className="font-normal">{articles.length} found</span>}
                    {header === "Glossary" && <span className="font-normal">{glossary.length} found</span>}
                  </div>
                )}
                <div
                  id={`cmdk-row-${index}`}
                  data-row-index={index}
                  role="option"
                  aria-selected={active}
                  onClick={() => runCommand(r.href)}
                  onMouseMove={() => { if (!active) setSelectedIndex(index); }}
                  className={`group relative mx-2 flex cursor-pointer items-start gap-3 rounded-lg px-3 py-2.5 transition-colors ${
                    active ? "bg-indigo-50 dark:bg-indigo-500/15" : ""
                  }`}
                >
                  {active && <span className="absolute left-0 top-2 bottom-2 w-1 rounded-full bg-indigo-500" aria-hidden="true" />}
                  <Icon
                    className={`mt-0.5 w-5 h-5 shrink-0 ${active ? "text-indigo-600 dark:text-indigo-400" : "text-slate-400 dark:text-slate-500"}`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1">
                    <p className={`text-sm leading-snug line-clamp-2 ${active ? "text-slate-900 dark:text-white font-medium" : "text-slate-800 dark:text-slate-200"}`}>
                      <Highlight text={r.title} query={query} />
                    </p>
                    {(r.pillar || r.subtitle) && (
                      <div className="mt-1 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        {r.pillar && (
                          <span className="inline-flex items-center gap-1.5">
                            <span className={`w-2 h-2 rounded-full ${r.pillar.dot}`} aria-hidden="true" />
                            {r.pillar.label}
                          </span>
                        )}
                        {r.subtitle && <span className="line-clamp-1">{r.subtitle}</span>}
                      </div>
                    )}
                  </div>
                  <ArrowRightIcon
                    className={`mt-0.5 w-4 h-4 shrink-0 text-indigo-500 transition-opacity ${active ? "opacity-100" : "opacity-0"}`}
                    aria-hidden="true"
                  />
                </div>
              </React.Fragment>
            );
          })}

          {showSkeleton && (
            <div aria-hidden="true">
              <div className="px-5 pt-3 pb-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">Articles</div>
              {[0, 1, 2].map((i) => (
                <div key={i} className="mx-2 flex items-start gap-3 px-3 py-2.5">
                  <div className="w-5 h-5 rounded bg-slate-100 dark:bg-slate-800 animate-pulse shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3.5 w-4/5 rounded bg-slate-100 dark:bg-slate-800 animate-pulse" />
                    <div className="h-3 w-1/4 rounded bg-slate-100 dark:bg-slate-800 animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {noResults && (
            <div className="px-6 py-14 text-center">
              <MagnifyingGlassIcon className="mx-auto w-8 h-8 text-slate-300 dark:text-slate-600" aria-hidden="true" />
              <p className="mt-3 text-sm font-medium text-slate-800 dark:text-slate-200">
                No results for &ldquo;{query}&rdquo;
              </p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Try a shorter word, or ask the{" "}
                <button onClick={() => runCommand("/chat")} className="text-indigo-600 dark:text-indigo-400 hover:underline">
                  AI Analyst
                </button>
                .
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-4 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-5 py-2.5 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5"><Kbd>↑</Kbd><Kbd>↓</Kbd> navigate</span>
            <span className="inline-flex items-center gap-1.5"><Kbd>↵</Kbd> open</span>
            <span className="hidden sm:inline-flex items-center gap-1.5"><Kbd>esc</Kbd> close</span>
          </div>
          {query.trim().length >= 2 && !searching && (
            <span>{contentCount} content {contentCount === 1 ? "match" : "matches"}</span>
          )}
        </div>
      </div>
    </div>
  );
}
