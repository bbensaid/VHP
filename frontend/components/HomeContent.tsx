"use client";

import { RESEARCH_LAB_TOOL_COUNT } from "@/lib/taxonomy/tools";
import TimeAgo from "@/components/TimeAgo";
import { useState } from "react";
import Link from "next/link";
import PillarHero from "@/components/home/PillarHero";
import { PILLARS, EQUITY_IMPERATIVE } from "@/lib/taxonomy";
import { useBrand } from "@/components/BrandContext";
import { isVisibleHref } from "@/lib/brand";
import { type EnrichedWireItem } from "@/lib/wire/tag";

interface HomeContentProps {
  /** Live Wire headlines, already pillar-tagged (lib/wire). */
  feed: EnrichedWireItem[];
}

// How many headlines the home page shows; the rest are on /the-wire.
const HOME_WIRE_LIMIT = 8;

// ─── FILTER CHIP CONFIG ──────────────────────────────────────────────────────

// Built from the taxonomy so this row can never drift back to six. The five
// pillars are peers; the Equity Imperative is appended after a divider as a
// cross-cutting filter, not as a sixth pillar chip.
const chipClasses = (p: { classes: { headerBg: string; headerColor: string; borderAccent: string; hoverBg: string } }) =>
  `${p.classes.headerBg} ${p.classes.headerColor} ${p.classes.borderAccent} ${p.classes.hoverBg}`;

const PILLAR_FILTERS: { id: string; label: string; color?: string }[] = [
  { id: "all", label: "All" },
  ...PILLARS.map((p) => ({ id: p.id, label: p.label, color: chipClasses(p) })),
];

const IMPERATIVE_FILTER = {
  id: EQUITY_IMPERATIVE.id,
  label: "Equity Imperative",
  color: chipClasses(EQUITY_IMPERATIVE),
};

// ─── BADGE STYLES ────────────────────────────────────────────────────────────

const getBadgeStyle = (pillar: string) => {
  switch (pillar.toLowerCase()) {
    case "policy": return "text-blue-700 bg-blue-50 border-blue-200";
    case "economics": return "text-emerald-700 bg-emerald-50 border-emerald-200";
    case "technology": return "text-indigo-700 bg-indigo-50 border-indigo-200";
    case "clinical": return "text-red-700 bg-red-50 border-red-200";
    case "operations": return "text-amber-700 bg-amber-50 border-amber-200";
    default: return "text-slate-700 bg-slate-50 border-slate-200";
  }
};

const getBadgeLabel = (pillar: string) =>
  pillar && pillar !== "General" ? pillar.toUpperCase() : "NEWS";

// ─── PLATFORM CAPABILITIES ───────────────────────────────────────────────────

const CAPABILITIES = [
  {
    href: "/research-lab",
    emoji: "🧪",
    title: "Research Lab",
    desc: `${RESEARCH_LAB_TOOL_COUNT} interactive analytical tools — payment models, policy quality, population equity, and more.`,
    accent: "border-amber-200 hover:border-amber-400 hover:bg-amber-50",
    tag: `${RESEARCH_LAB_TOOL_COUNT} tools`,
    tagColor: "bg-amber-100 text-amber-700",
  },
  {
    href: "/htr-simulator",
    emoji: "⚙️",
    title: "HTR Simulator",
    desc: "Score your health transformation strategy across all 5 pillars, held to the Equity Imperative, with our scenario modeler.",
    accent: "border-indigo-200 hover:border-indigo-400 hover:bg-indigo-50",
    tag: "Interactive",
    tagColor: "bg-indigo-100 text-indigo-700",
  },
  {
    href: "/dashboard",
    emoji: "🗺️",
    title: "50-State Dashboard",
    desc: "Hospital-level performance data for the Rural Health Transformation Program across all states.",
    accent: "border-emerald-200 hover:border-emerald-400 hover:bg-emerald-50",
    tag: "50 states",
    tagColor: "bg-emerald-100 text-emerald-700",
  },
  {
    href: "/vermont-act-167",
    emoji: "📋",
    title: "Vermont Act 167",
    desc: "Deep analysis of Vermont's landmark hospital transformation legislation and the Oliver Wyman Report.",
    accent: "border-rose-200 hover:border-rose-400 hover:bg-rose-50",
    tag: "State Program",
    tagColor: "bg-rose-100 text-rose-700",
  },
  {
    href: "/california-calaim",
    emoji: "🌎",
    title: "California CalAIM",
    desc: "Inside the Medi-Cal transformation — whole-person care, housing, and equity initiatives.",
    accent: "border-rose-200 hover:border-rose-400 hover:bg-rose-50",
    tag: "State Program",
    tagColor: "bg-rose-100 text-rose-700",
  },
  {
    href: "/about/framework",
    emoji: "🕸️",
    title: "Five-Pillar Framework Map",
    desc: "Interactive dependency map showing how Policy, Technology, Economics, Clinical, and Operations interrelate — each held to the Equity Imperative.",
    accent: "border-indigo-200 hover:border-indigo-400 hover:bg-indigo-50",
    tag: "Interactive",
    tagColor: "bg-indigo-100 text-indigo-700",
  },
  {
    href: "/advisory-hub",
    emoji: "💼",
    title: "Advisory Services",
    desc: "Strategic consulting, custom research, financial audit, regulatory counsel, and executive training.",
    accent: "border-slate-200 hover:border-slate-400 hover:bg-slate-50",
    tag: "Premium",
    tagColor: "bg-slate-100 text-slate-600",
  },
  {
    href: "/pro-bono",
    emoji: "🤝",
    title: "Free Pro Bono Help",
    desc: "Planning, health IT, payment reform and training support for public agencies, community health centers and other nonprofits. Always free.",
    accent: "border-emerald-200 hover:border-emerald-400 hover:bg-emerald-50",
    tag: "Free",
    tagColor: "bg-emerald-100 text-emerald-700",
  },
  {
    href: "/teach",
    emoji: "🎓",
    title: "Teach with HTR",
    desc: "Week-by-week course companions, discussion questions and case studies for instructors and students.",
    accent: "border-sky-200 hover:border-sky-400 hover:bg-sky-50",
    tag: "Free",
    tagColor: "bg-sky-100 text-sky-700",
  },
];

// ─── TRENDING BY PILLAR ───────────────────────────────────────────────────────

// One card per pillar, in the taxonomy's load-bearing order. Equity is NOT
// here: it is the cross-cutting imperative, surfaced by its own filter chip
// above rather than competing for a slot in the pillar row. Operations,
// which this strip used to omit entirely, is back.
const TRENDING_TOPICS: Record<string, { topic: string; sub: string }> = {
  policy:     { topic: "CMS Final Rule on Prior Authorization",   sub: "Regulation & Legislation" },
  technology: { topic: "Generative AI in Clinical Documentation", sub: "AI & Machine Learning" },
  economics:  { topic: "Medicare Advantage Margin Compression",   sub: "Market & Finance" },
  clinical:   { topic: "Hospital-at-Home CMS Waiver Expansion",   sub: "Hospital-at-Home" },
  operations: { topic: "Rural Service Line Regionalization",      sub: "Workforce & Capacity" },
};

const TRENDING_PILLARS = PILLARS.map((p) => ({
  id: p.id,
  label: p.label,
  href: p.href,
  dot: p.classes.dot,
  ring: p.classes.ringLight,
  bg: `${p.classes.bgLight} ${p.classes.hoverBg}`,
  text: p.classes.textColor,
  ...TRENDING_TOPICS[p.id],
}));

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────

export default function HomeContent({ feed }: HomeContentProps) {
  const [pillarFilter, setPillarFilter] = useState("all");
  const { config: brand } = useBrand();
  const showLink = (href: string) => isVisibleHref(href, brand);

  // Equity is a cross-cutting flag on any pillar, not a pillar value.
  const filteredFeed = feed
    .filter((item) =>
      pillarFilter === "all" ||
      (pillarFilter === IMPERATIVE_FILTER.id
        ? item.equityFlag
        : item.pillar.toLowerCase() === pillarFilter)
    )
    .slice(0, HOME_WIRE_LIMIT);

  return (
    <>
      {/* HERO — the five pillars in sequence, one 2026 briefing each */}
      <PillarHero />

      {/* QUICK START — the two ways in the orientation strip does not already offer
          (Start Learning → /academy and Analyze Data → /research-lab duplicated its buttons; removed 2026-11-29 on the author's instruction) */}
      <section className="mb-8 md:mb-10">
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3">
          What would you like to do?
        </p>
        <div className="grid grid-cols-2 gap-2 md:gap-3">
          {[
            {
              href: "/policy",
              emoji: "🔍",
              label: "Explore Intelligence",
              desc: "Browse the 5-pillar knowledge base",
              bg: "bg-slate-50 hover:bg-slate-100 border-slate-200 hover:border-slate-300",
            },
            {
              href: "/advisory",
              emoji: "💼",
              label: "Talk to an Advisor",
              desc: "Strategic consulting & custom research",
              bg: "bg-indigo-50 hover:bg-indigo-100 border-indigo-200 hover:border-indigo-300",
            },
            {
              href: "/pro-bono",
              emoji: "🤝",
              label: "Get Free Pro Bono Help",
              desc: "For public-sector and nonprofit organizations. No fee, no contract.",
              bg: "bg-emerald-50 hover:bg-emerald-100 border-emerald-200 hover:border-emerald-300",
            },
          ].filter((card) => showLink(card.href)).map((card) => (
            <Link
              key={card.href}
              href={card.href}
              className={`group flex flex-col gap-1 md:gap-1.5 p-3 md:p-4 rounded-xl border-2 transition-all duration-150 ${card.bg}`}
            >
              <div className="flex items-center gap-2">
                <span className="text-lg md:text-xl leading-none">{card.emoji}</span>
                <span className="text-sm md:text-base font-black text-slate-800 group-hover:text-slate-900 leading-tight">
                  {card.label}
                </span>
              </div>
              <p className="text-xs md:text-sm text-slate-500 leading-snug hidden sm:block">{card.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* THE WIRE */}
      <section className="mb-12">
        {/* Header + filters */}
        <div className="mb-4 border-b border-slate-200 pb-3">
          <div className="flex items-center justify-between mb-3">
            <h2 className="ty-h3 font-black text-slate-900 uppercase tracking-tight">
              The Wire{" "}
              <span className="text-slate-400 font-normal normal-case ml-2 text-base">
                Real-time Intelligence
              </span>
            </h2>
            <Link
              href="/the-wire"
              className="text-xs font-bold text-slate-500 hover:text-indigo-600 transition-colors"
            >
              View All →
            </Link>
          </div>

          {/* Pillar filter chips */}
          <div className="flex flex-wrap gap-2">
            {PILLAR_FILTERS.map((f) => (
              <button
                key={f.id}
                onClick={() => setPillarFilter(f.id)}
                className={`px-3 py-1 rounded-full text-xs font-bold border transition-all ${
                  pillarFilter === f.id
                    ? f.id === "all"
                      ? "bg-slate-800 text-white border-slate-800"
                      : f.color?.replace("hover:", "") ?? "bg-slate-800 text-white border-slate-800"
                    : f.id === "all"
                    ? "bg-white text-slate-500 border-slate-200 hover:bg-slate-100"
                    : f.color ?? "bg-white text-slate-500 border-slate-200"
                }`}
              >
                {f.label}
              </button>
            ))}
            {/* Divider: everything left of it is a pillar; Equity is the
                cross-cutting imperative, deliberately outside the pillar run. */}
            <div className="w-px bg-slate-200 mx-1 self-stretch" />
            <button
              onClick={() => setPillarFilter(IMPERATIVE_FILTER.id)}
              title="The Equity Imperative — a cross-cutting test applied to every pillar, not a sixth pillar"
              className={`px-3 py-1 rounded-full text-xs font-bold border transition-all ${
                pillarFilter === IMPERATIVE_FILTER.id
                  ? IMPERATIVE_FILTER.color.replace("hover:", "")
                  : IMPERATIVE_FILTER.color
              }`}
            >
              {IMPERATIVE_FILTER.label}
            </button>
          </div>
        </div>

        {/* Feed items — live headlines, each opening the source article */}
        <div className="space-y-0">
          {filteredFeed.length > 0 ? (
            filteredFeed.map((item) => (
              <a
                key={item.url}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col md:flex-row md:items-center gap-2 md:gap-6 py-3 md:py-4 border-b border-slate-100 hover:bg-slate-50 transition-colors px-2 rounded -mx-2 group"
              >
                <div className="flex items-center gap-3 md:w-32 md:shrink-0">
                  <span
                    className={`text-[10px] font-black px-2 py-1 rounded md:w-full text-center border ${getBadgeStyle(item.pillar)}`}
                  >
                    {getBadgeLabel(item.pillar)}
                  </span>
                </div>
                <div className="grow min-w-0">
                  <p className="text-sm md:text-base font-bold text-slate-800 leading-snug group-hover:text-indigo-600 transition-colors">
                    {item.title}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {item.label}
                    {item.published_at && <TimeAgo iso={item.published_at} prefix=" · " />}
                    {item.equityFlag && <span className="ml-2 text-violet-600 font-semibold">⚖ Equity</span>}
                  </p>
                </div>
              </a>
            ))
          ) : feed.length > 0 ? (
            <div className="py-12 text-center text-slate-400 text-sm">
              No headlines match this filter right now.
              <button
                onClick={() => setPillarFilter("all")}
                className="ml-2 text-indigo-500 hover:underline font-bold"
              >
                Show all
              </button>
            </div>
          ) : (
            <div className="py-12 text-center text-slate-400 text-sm">
              Headlines are refreshing.{" "}
              <Link href="/the-wire" className="text-indigo-500 hover:underline font-bold">
                Open The Wire
              </Link>
            </div>
          )}
        </div>
        <Link
          href="/the-wire"
          className="block w-full mt-6 py-3 border border-slate-200 text-center text-slate-500 font-bold text-sm rounded hover:bg-slate-50 hover:text-slate-900 transition-colors"
        >
          More on The Wire →
        </Link>
      </section>

      {/* PLATFORM CAPABILITIES */}
      <section className="mb-12">
        <div className="flex items-center justify-between mb-5 border-b border-slate-200 pb-2">
          <h2 className="ty-h3 font-black text-slate-900 uppercase tracking-tight">
            What&apos;s on the Platform{" "}
            <span className="text-slate-400 font-normal normal-case ml-2 text-base">
              Tools, data &amp; programs
            </span>
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CAPABILITIES.filter((cap) => showLink(cap.href)).map((cap) => (
            <Link
              key={cap.href}
              href={cap.href}
              className={`group flex flex-col gap-3 p-4 rounded-xl border-2 transition-all duration-200 ${cap.accent}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="text-2xl leading-none">{cap.emoji}</span>
                  <h3 className="text-sm font-black text-slate-800 group-hover:text-slate-900 leading-tight">
                    {cap.title}
                  </h3>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap ${cap.tagColor}`}>
                  {cap.tag}
                </span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                {cap.desc}
              </p>
              <div className="text-xs font-bold text-indigo-600 group-hover:text-indigo-800 mt-auto">
                Explore →
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* TRENDING BY PILLAR */}
      <section className="mb-10">
        <div className="flex items-center justify-between mb-4 md:mb-5 border-b border-slate-200 pb-2">
          <h2 className="ty-h3 font-black text-slate-900 uppercase tracking-tight">
            Trending by Pillar{" "}
            <span className="hidden sm:inline text-slate-400 font-normal normal-case ml-2 text-base">
              Today&apos;s top signal per domain
            </span>
          </h2>
          <Link
            href="/trending-topics"
            className="text-xs font-bold text-slate-500 hover:text-indigo-600 transition-colors shrink-0 ml-2"
          >
            All Trends →
          </Link>
        </div>
        {/* Mobile: horizontal scroll strip; sm+: grid */}
        <div className="flex gap-3 overflow-x-auto pb-2 sm:pb-0 sm:grid sm:grid-cols-2 lg:grid-cols-5 snap-x snap-mandatory scrollbar-none">
          {TRENDING_PILLARS.map((p) => (
            <Link
              key={p.id}
              href={p.href}
              className={`group flex flex-col gap-2 p-3 rounded-xl ring-1 transition-all duration-150 shrink-0 w-52 sm:w-auto snap-start ${p.bg} ${p.ring}`}
            >
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${p.dot} shrink-0`} />
                <span className={`text-[10px] font-black uppercase tracking-wider ${p.text}`}>
                  {p.label}
                </span>
              </div>
              <p className="text-xs font-bold text-slate-700 leading-snug group-hover:text-slate-900 line-clamp-2">
                {p.topic}
              </p>
              <p className="text-[10px] text-slate-400 mt-auto">
                {p.sub}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
