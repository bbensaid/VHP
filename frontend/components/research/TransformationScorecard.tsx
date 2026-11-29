"use client";

import { useMemo, useState } from "react";
import HowToRead from "@/components/ui/HowToRead";
import Link from "next/link";
import type { PillarId } from "@/lib/taxonomy/pillars";
import { GATE_CLOSED, GATE_OPEN, runSequence, type PillarScores } from "@/lib/framework/sequence-engine";

// ─── PILLAR BENCHMARKS ────────────────────────────────────────────────────────
interface Milestone {
  label: string;
  date: string;
  status: "complete" | "active" | "upcoming";
  vermont?: string;
}

interface PillarConfig {
  id: string;
  label: string;
  icon: string;
  color: string;
  bg: string;
  border: string;
  barColor: string;
  labHref: string;
  dimensions: { label: string; benchmark: string }[];
  milestones: Milestone[];
}

const PILLARS: PillarConfig[] = [
  {
    id: "policy",
    label: "Policy",
    icon: "🏛️",
    color: "text-blue-700",
    bg: "bg-blue-50",
    border: "border-blue-200",
    barColor: "bg-blue-500",
    labHref: "/research-lab/policy-quality?tab=policy",
    dimensions: [
      { label: "APM contract portfolio maturity", benchmark: "≥50% revenue in VBC contracts" },
      { label: "State policy alignment", benchmark: "Active in ≥1 CMMI / state model" },
      { label: "Legislative monitoring", benchmark: "Weekly policy brief review process" },
      { label: "Regulatory compliance score", benchmark: "Zero material deficiencies" },
      { label: "Waiver strategy", benchmark: "1115 waiver strategy or roadmap" },
    ],
    milestones: [
      { label: "FY2026: ≥2.5% hospital spending reduction", date: "FY2026", status: "active", vermont: "Act 68 directs AHS to secure it; GMCB then set FY2027 commercial rates −2.9% statewide (Sept 2026)" },
      { label: "FY2028: RBP prices effective (Act 68)", date: "FY2028", status: "upcoming", vermont: "GMCB sets the Medicare-based RBP method by rule in 2027; maximum commercial rates take effect hospital FY2028" },
      { label: "FY2028: Global budgets (non-CAH)", date: "FY2028", status: "upcoming", vermont: "Required for one or more non-CAH hospitals, resources permitting; all hospitals by FY2030" },
      { label: "Jan 15, 2028: Statewide Strategic Plan", date: "Jan 2028", status: "upcoming", vermont: "AHS delivers plan to Vermont Legislature on or before January 15, 2028 (18 V.S.A. § 9403(d)(3))" },
    ],
  },
  {
    id: "economics",
    label: "Economics",
    icon: "💰",
    color: "text-emerald-700",
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    barColor: "bg-emerald-500",
    labHref: "/research-lab/payment-models?tab=apm-calc",
    dimensions: [
      { label: "Operating margin", benchmark: "CAH: ≥0.8% · PPS: ≥1.2% · Tertiary: ≥3.1%" },
      { label: "Days cash on hand", benchmark: "CAH: ≥45 days · PPS: ≥58 days" },
      { label: "Shared savings earned (annual)", benchmark: ">0 (positive net shared savings)" },
      { label: "TCOC trend vs. benchmark", benchmark: "≤CMS state benchmark PMPM" },
      { label: "RBP revenue impact modeled", benchmark: "10-year projection with 3 scenarios" },
    ],
    milestones: [
      { label: "FY2027: Commercial hospital rates −2.9% statewide (GMCB)", date: "Sep 2026", status: "complete", vermont: "GMCB FY2027 hospital budget decisions, September 2026" },
      { label: "FY2028: First RBP-driven premium effect (expected)", date: "FY2028", status: "upcoming", vermont: "GMCB and DFR must monitor whether lower hospital prices reach premiums (Act 68)" },
      { label: "FY2028: Global budget financial model live", date: "FY2028", status: "upcoming" },
      { label: "Post-2030: H.R. 1 Medicaid cliff management", date: "Post-2030", status: "upcoming", vermont: "Permanent Medicaid revenue reduction; RHT capital exhausted" },
    ],
  },
  {
    id: "technology",
    label: "Technology",
    icon: "💻",
    color: "text-indigo-700",
    bg: "bg-indigo-50",
    border: "border-indigo-200",
    barColor: "bg-indigo-500",
    labHref: "/research-lab/interoperability?tab=fhir",
    dimensions: [
      { label: "FHIR R4 API implementation", benchmark: "ONC-certified, payer-facing API active" },
      { label: "HIE connectivity (VITL/VHIE)", benchmark: "Active — required of every hospital in GMCB budget review (18 V.S.A. § 9456); voluntary for other providers" },
      { label: "AI clinical governance framework", benchmark: "65-dimension evaluation complete" },
      { label: "EHR optimization for VBC", benchmark: "Population health workflows active" },
      { label: "Telehealth / RPM penetration", benchmark: "≥20% of chronic disease panel" },
    ],
    milestones: [
      { label: "July 2025: Act 62 ends GMCB approval of HIE planning (DVHA runs the HIT Plan)", date: "Jul 2025", status: "complete" },
      { label: "FY2026: RHT AI scribe + RPM deployment", date: "FY2026", status: "active", vermont: "Vermont RHT-funded AI scribe and remote patient monitoring investments" },
      { label: "Jan 1, 2027: earliest clinical–claims integration in the Unified Health Data Space (18 V.S.A. § 9353)", date: "FY2027", status: "upcoming" },
      { label: "FY2028: FHIR interoperability for global budget data exchange", date: "FY2028", status: "upcoming" },
    ],
  },
  {
    id: "clinical",
    label: "Clinical",
    icon: "🩺",
    color: "text-red-700",
    bg: "bg-red-50",
    border: "border-red-200",
    barColor: "bg-red-500",
    labHref: "/research-lab/policy-quality?tab=quality",
    dimensions: [
      { label: "PCMH / NCQA recognition", benchmark: "≥80% of primary care practices recognized" },
      { label: "HEDIS composite performance", benchmark: "≥75th percentile on priority measures" },
      { label: "Care management penetration", benchmark: "≥90% of high-risk members in program" },
      { label: "30-day readmission rate", benchmark: "Below Vermont's 14.8% (AHS, Nov 2025)" },
      { label: "Primary care investment ratio", benchmark: "Strategic Plan primary-care spending target (due Jan 2028)" },
    ],
    milestones: [
      { label: "Jan 2028: Strategic Plan sets primary-care spending-share targets (Act 68)", date: "Jan 2028", status: "upcoming", vermont: "18 V.S.A. § 9403(b)(7). Vermont withdrew from AHEAD in July 2026, so no federal primary-care floor applies" },
      { label: "FY2028: Centers of Excellence designations (Oliver Wyman recommendation)", date: "FY2028", status: "upcoming" },
    ],
  },
  {
    id: "operations",
    label: "Operations",
    icon: "⚙️",
    color: "text-amber-700",
    bg: "bg-amber-50",
    border: "border-amber-200",
    barColor: "bg-amber-500",
    labHref: "/research-lab/knowledge-workspace?tab=readiness",
    dimensions: [
      { label: "VBC readiness score (HTR assessment)", benchmark: "≥60% (Advanced stage)" },
      { label: "Revenue cycle VBC optimization", benchmark: "HCC capture rate ≥95%" },
      { label: "Transformation plan status (Act 68)", benchmark: "Board-approved, RHRC-submitted" },
      { label: "AHS restructuring alignment", benchmark: "Program aligned with Act 68 mandate" },
      { label: "RHT investment deployment timeline", benchmark: "All awards contracted by FY2027" },
    ],
    milestones: [
      { label: "FY2026: Hospital transformation plans (Act 68, all 14)", date: "FY2026", status: "active", vermont: "All 14 hospitals have transformation plans; 11 of 13 eligible hospitals had executed grant agreements (AHS, June 2026)" },
      { label: "FY2026: AHS re-envisioning review (Act 119)", date: "FY2026", status: "active", vermont: "AHS report (Feb 2026): keep the agency unified; move clinical substance-use functions into DMH" },
      { label: "FY2027: RHT investments operational", date: "FY2027", status: "upcoming" },
    ],
  },
];


// The Equity Imperative -- NOT one of the five scored/aggregated pillars in
// PILLARS above. Same data shape (so it reuses the same card/milestone
// rendering), but tracked and displayed separately: it is the cross-cutting
// "is it just?" test applied to the five, not a sixth thing to average in.
const EQUITY_IMPERATIVE: PillarConfig = {
  id: "equity",
  label: "The Equity Imperative",
  icon: "⚖️",
  color: "text-violet-700",
  bg: "bg-violet-50",
  border: "border-violet-200",
  barColor: "bg-violet-500",
  labHref: "/research-lab/population-equity?tab=equity",
  dimensions: [
    { label: "HEROI composite equity score", benchmark: "≥70/100 (adequate performance)" },
    { label: "HEDIS disparity ratio (Black/White)", benchmark: "≤1.2× for priority measures" },
    { label: "SDOH screening rate", benchmark: "≥80% of attributed members screened annually" },
    { label: "Geographic equity (HSA variation)", benchmark: "≤15% performance range across HSAs" },
    { label: "Act 68 equity benchmark status", benchmark: "On track vs. Vermont statutory targets" },
  ],
  milestones: [
    { label: "FY2026: AHS outcome-measure reports, incl. reducing health inequities (Act 68 Sec. 11b)", date: "FY2026", status: "active", vermont: "Monthly reports to the Health Reform Oversight Committee, August 2025 – January 2027" },
    { label: "Jan 2028: Strategic Plan benchmarks for reducing disparities in access (Act 68)", date: "Jan 2028", status: "upcoming", vermont: "AHEAD's CMS-set equity targets no longer apply after Vermont's July 2026 withdrawal" },
  ],
};

// ─── SCORE INPUT ──────────────────────────────────────────────────────────────
const SCORE_LEVELS = [
  { value: 0,  label: "Not Started",  short: "NS",  color: "bg-rose-100 text-rose-700 border-rose-200" },
  { value: 25, label: "Early Stage",  short: "ES",  color: "bg-amber-100 text-amber-700 border-amber-200" },
  { value: 50, label: "In Progress",  short: "IP",  color: "bg-sky-100 text-sky-700 border-sky-200" },
  { value: 75, label: "Advanced",     short: "ADV", color: "bg-indigo-100 text-indigo-700 border-indigo-200" },
  { value: 100, label: "Optimized",   short: "OPT", color: "bg-emerald-100 text-emerald-700 border-emerald-200" },
];

const MILESTONE_STYLES = {
  complete:  { dot: "bg-emerald-500", badge: "bg-emerald-100 text-emerald-700 border-emerald-200", label: "Complete" },
  active:    { dot: "bg-rose-500 ring-2 ring-rose-200 animate-pulse", badge: "bg-rose-100 text-rose-700 border-rose-200", label: "Active" },
  upcoming:  { dot: "bg-slate-300", badge: "bg-slate-100 text-slate-500 border-slate-200", label: "Upcoming" },
};


function PillarDetailCard({ pillar, suffix, score, onScoreChange, milestonesOpen, onToggleMilestones }: {
  pillar: PillarConfig;
  suffix: string;
  score: number;
  onScoreChange: (value: number) => void;
  milestonesOpen: boolean;
  onToggleMilestones: () => void;
}) {
  const level = SCORE_LEVELS.findLast(l => score >= l.value) ?? SCORE_LEVELS[0];

  return (
    <div className={`rounded-xl border ${pillar.border} overflow-hidden`}>
      {/* Pillar header */}
      <div className={`${pillar.bg} px-5 py-4`}>
        <div className="flex flex-wrap items-center gap-3 mb-3">
          <span className="text-xl">{pillar.icon}</span>
          <span className={`font-black text-base ${pillar.color}`}>{pillar.label}{suffix}</span>
          <span className={`ml-auto text-xs font-black px-2.5 py-1 rounded-lg border ${level.color}`}>{level.label}</span>
          <span className={`text-lg font-black ${pillar.color}`}>{score}%</span>
        </div>

        {/* Score slider */}
        <div className="flex items-center gap-3">
          <div className="flex-1 h-2 rounded-full bg-white/60 overflow-hidden">
            <div className={`h-full rounded-full transition-all ${pillar.barColor}`} style={{ width: `${score}%` }} />
          </div>
          <div className="flex gap-1.5">
            {SCORE_LEVELS.map(l => (
              <button
                key={l.value}
                onClick={() => onScoreChange(l.value)}
                className={`text-[9px] font-black px-1.5 py-0.5 rounded border transition-all ${
                  score === l.value ? l.color + " font-black" : "bg-white/80 border-slate-200 text-slate-500 hover:border-slate-400"
                }`}
                title={l.label}
              >
                {l.short}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Dimensions */}
      <div className="bg-white px-5 py-3">
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Key Benchmarks</p>
        <div className="space-y-1.5">
          {pillar.dimensions.map(dim => (
            <div key={dim.label} className="flex items-start gap-2">
              <span className={`text-[9px] font-black shrink-0 mt-0.5 ${pillar.color}`}>▸</span>
              <div>
                <span className="text-xs font-bold text-slate-700">{dim.label}</span>
                <span className="text-[10px] text-slate-400 ml-1.5">HTR suggested target: {dim.benchmark}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Milestones toggle */}
        <button
          onClick={onToggleMilestones}
          className={`mt-3 flex items-center gap-1.5 text-[10px] font-bold ${pillar.color} hover:underline`}
        >
          <span>{milestonesOpen ? "▾" : "▸"}</span>
          Vermont Act 68 Milestones ({pillar.milestones.length})
        </button>

        {milestonesOpen && (
          <div className="mt-3 space-y-2 border-t border-slate-100 pt-3">
            {pillar.milestones.map(m => {
              const s = MILESTONE_STYLES[m.status];
              return (
                <div key={m.label} className="flex items-start gap-2.5">
                  <div className={`w-2.5 h-2.5 rounded-full shrink-0 mt-1 ${s.dot}`} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-slate-800">{m.label}</span>
                      <span className={`text-[9px] font-black px-1.5 py-0.5 rounded border ${s.badge}`}>{s.label}</span>
                    </div>
                    {m.vermont && (
                      <p className="text-[10px] text-slate-400 mt-0.5 leading-relaxed">{m.vermont}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-3">
          <Link
            href={pillar.labHref}
            className={`text-[10px] font-black ${pillar.color} hover:underline`}
          >
            Open {pillar.label} Research Lab →
          </Link>
        </div>
      </div>
    </div>
  );
}

// ─── RAG mapping for the PMO-divergence check ────────────────────────────────
// Thresholds are the sequence engine's own gate cut-offs (GATE_OPEN 70 / GATE_CLOSED 40).
type Rag = "green" | "amber" | "red";
const RAG_RANK: Record<Rag, number> = { red: 0, amber: 1, green: 2 };
const RAG_TEXT: Record<Rag, string> = { green: "text-emerald-700", amber: "text-amber-700", red: "text-rose-700" };
function ragFor(score: number): Rag {
  if (score >= GATE_OPEN) return "green";
  if (score >= GATE_CLOSED) return "amber";
  return "red";
}

// ─── COMPONENT ────────────────────────────────────────────────────────────────
export default function TransformationScorecard() {
  const [scores, setScores] = useState<Record<string, number>>({
    policy: 50, technology: 50, economics: 25, clinical: 75, operations: 50,
  });
  const [equityScore, setEquityScore] = useState(25);
  const [showMilestones, setShowMilestones] = useState<Record<string, boolean>>({});
  // What the PMO's own status report says for each pillar — compared below against
  // the dependency-gated score (Chapter 15 §15.15: divergence is a governance finding).
  const [pmoStatus, setPmoStatus] = useState<Record<string, Rag | "">>({});

  function setScore(pillarId: string, value: number) {
    setScores(prev => ({ ...prev, [pillarId]: value }));
  }

  function toggleMilestones(id: string) {
    setShowMilestones(prev => ({ ...prev, [id]: !prev[id] }));
  }

  const overallScore = Math.round(Object.values(scores).reduce((a, b) => a + b, 0) / PILLARS.length);

  function overallLabel(score: number) {
    if (score >= 80) return { label: "Transformation Leader", color: "text-emerald-700" };
    if (score >= 60) return { label: "Advanced — On Track", color: "text-indigo-700" };
    if (score >= 40) return { label: "In Progress — Building Capability", color: "text-sky-700" };
    if (score >= 20) return { label: "Early Stage — Foundation Required", color: "text-amber-700" };
    return { label: "Pre-Transformation", color: "text-rose-700" };
  }

  const overallStatus = overallLabel(overallScore);

  // The same dependency engine the HTR Simulator runs (lib/framework/sequence-engine.ts).
  // The plain average above is what the self-scores look like on paper; this is what the
  // sequence actually delivers once a weak upstream pillar caps the ones downstream of it —
  // which is why a strong Economics/Clinical score with weak Policy/Technology collapses here
  // (Appendix H capstone) instead of averaging out.
  const sequence = useMemo(() => runSequence(scores as PillarScores), [scores]);

  // Find the weakest pillar
  const weakestPillar = PILLARS.reduce((a, b) => scores[a.id] <= scores[b.id] ? a : b);

  return (
    <div className="space-y-6">
      {/* Overall dashboard */}
      <div className="bg-slate-950 rounded-2xl p-6 text-white">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-amber-400 mb-1">Transformation Readiness Scorecard</p>
            <h2 className="text-2xl font-black tracking-tight">{overallScore}% — {overallStatus.label}</h2>
            <p className="text-sm text-slate-400 mt-1">Five-Pillar Assessment · Self-Scored · Vermont Act 68 Milestones Integrated · Equity Imperative Checked</p>
          </div>
          <Link
            href="/research-lab/knowledge-workspace?tab=readiness"
            className="text-xs font-bold bg-amber-400 hover:bg-amber-300 text-slate-900 px-4 py-2 rounded-xl transition-all"
          >
            Full 30-Dimension Assessment →
          </Link>
        </div>

        <HowToRead id="tsc.scores" className="mb-4" />
        {/* Overall bar */}
        <div className="h-3 rounded-full bg-slate-800 overflow-hidden mb-6">
          <div
            className={`h-full rounded-full transition-all ${overallScore >= 80 ? "bg-emerald-500" : overallScore >= 60 ? "bg-indigo-500" : overallScore >= 40 ? "bg-sky-500" : overallScore >= 20 ? "bg-amber-500" : "bg-rose-500"}`}
            style={{ width: `${overallScore}%` }}
          />
        </div>

        {/* Dependency-gated composite */}
        <div className="mb-6 grid sm:grid-cols-2 gap-3">
          <div className="bg-slate-900 rounded-xl p-3 border border-slate-800">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Delivered after dependency gates</p>
            <p className="text-xl font-black text-white tabular-nums">
              {Math.round(sequence.effectiveComposite)}%
              {sequence.sequenceLoss > 0 && (
                <span className="text-sm font-bold text-rose-400 ml-2">−{Math.round(sequence.sequenceLoss)} pts lost to sequence</span>
              )}
            </p>
            <p className="text-[10px] text-slate-500 mt-1">The average above, re-run through the nine dependencies (Chapter 1 §1.4). A downstream pillar can only deliver what its upstream gates allow.</p>
          </div>
          {sequence.bindingConstraint && (
            <div className="bg-slate-900 rounded-xl p-3 border border-amber-500/40">
              <p className="text-[10px] font-black uppercase tracking-widest text-amber-400 mb-1">Binding constraint</p>
              <p className="text-xl font-black text-white">{PILLARS.find(p => p.id === sequence.bindingConstraint)?.label}</p>
              <p className="text-[10px] text-slate-500 mt-1">The pillar whose improvement lifts delivered readiness most — found by sensitivity, as on the HTR Simulator, not by the lowest bar.</p>
            </div>
          )}
        </div>

        {/* Pillar score bars */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {PILLARS.map(pillar => (
            <div key={pillar.id} className="text-center">
              <div className="text-lg mb-1">{pillar.icon}</div>
              <div className="text-xl font-black text-white mb-1">{scores[pillar.id]}%</div>
              <div className="h-1.5 rounded-full bg-slate-700 overflow-hidden mb-1">
                <div
                  className={`h-full rounded-full transition-all ${pillar.barColor}`}
                  style={{ width: `${scores[pillar.id]}%` }}
                />
              </div>
              <div className="text-[10px] font-bold text-slate-400">{pillar.label}</div>
            </div>
          ))}
        </div>

        {/* The Equity Imperative -- its own row, ring-highlighted, not a 6th tile
            in the grid above. */}
        <div className="mt-4 rounded-xl p-3 bg-violet-950/40 ring-2 ring-violet-500/40">
          <div className="flex items-center gap-3">
            <span className="text-lg">{EQUITY_IMPERATIVE.icon}</span>
            <div className="flex-1">
              <p className="text-[10px] font-black uppercase tracking-widest text-violet-300">The Equity Imperative — is it just?</p>
              <div className="h-1.5 rounded-full bg-slate-700 overflow-hidden mt-1">
                <div className="h-full rounded-full transition-all bg-violet-500" style={{ width: `${equityScore}%` }} />
              </div>
            </div>
            <span className="text-lg font-black text-white">{equityScore}%</span>
          </div>
        </div>

        {/* Focus area */}
        {weakestPillar && (
          <div className="mt-4 bg-slate-800 rounded-xl p-3">
            <p className="text-[10px] font-black uppercase tracking-widest text-rose-400 mb-1">Priority Focus Area</p>
            <p className="text-sm font-bold text-white">
              {weakestPillar.icon} {weakestPillar.label} Pillar — Score: {scores[weakestPillar.id]}%
            </p>
            <Link href={weakestPillar.labHref} className="text-[10px] font-bold text-amber-400 hover:text-amber-300 mt-1 inline-block">
              Open {weakestPillar.label} Research Lab →
            </Link>
          </div>
        )}
      </div>

      {/* Pillar detail cards */}
      <div className="space-y-4">
        {PILLARS.map(pillar => (
          <PillarDetailCard
            key={pillar.id}
            pillar={pillar}
            suffix=" Pillar"
            score={scores[pillar.id]}
            onScoreChange={(v) => setScore(pillar.id, v)}
            milestonesOpen={!!showMilestones[pillar.id]}
            onToggleMilestones={() => toggleMilestones(pillar.id)}
          />
        ))}
      </div>

      {/* The Equity Imperative detail card -- outside the PILLARS.map above,
          same card shape (so scoring and milestones work identically), but a
          violet ring instead of a plain border so it doesn't read as a 6th
          pillar in the list. */}
      <div className="ring-4 ring-violet-100 rounded-xl">
        <PillarDetailCard
          pillar={EQUITY_IMPERATIVE}
          suffix=""
          score={equityScore}
          onScoreChange={setEquityScore}
          milestonesOpen={!!showMilestones.equity}
          onToggleMilestones={() => toggleMilestones("equity")}
        />
      </div>

      {/* PMO status reporting vs. the scorecard */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Outside-reviewer check</p>
        <h3 className="text-sm font-black text-slate-900 mb-1">Does your PMO&apos;s status report agree with the scorecard?</h3>
        <p className="text-xs text-slate-500 mb-4 leading-relaxed">
          Enter the RAG status your program office currently reports for each pillar. The scorecard status is derived from the
          dependency-gated score above (≥70 green, 40–69 amber, below 40 red — the gate thresholds the HTR Simulator uses). A pillar
          the PMO reports greener than the scorecard is the divergence Chapter 15 calls a governance finding in itself.
        </p>
        <div className="space-y-2">
          {PILLARS.map(pillar => {
            const delivered = sequence.pillars[pillar.id as PillarId].effective;
            const reviewer = ragFor(delivered);
            const reported = pmoStatus[pillar.id] ?? "";
            const diverges = reported !== "" && RAG_RANK[reported] > RAG_RANK[reviewer];
            return (
              <div key={pillar.id} className="flex flex-wrap items-center gap-3 text-xs">
                <span className="w-28 font-bold text-slate-700">{pillar.icon} {pillar.label}</span>
                <label className="flex items-center gap-1.5 text-slate-500">
                  PMO reports
                  <select
                    value={reported}
                    onChange={e => setPmoStatus(prev => ({ ...prev, [pillar.id]: e.target.value as Rag | "" }))}
                    className="border border-slate-200 rounded-lg px-2 py-1 text-xs font-bold text-slate-700 bg-white"
                  >
                    <option value="">—</option>
                    <option value="green">Green</option>
                    <option value="amber">Amber</option>
                    <option value="red">Red</option>
                  </select>
                </label>
                <span className="text-slate-500">
                  Scorecard: <strong className={RAG_TEXT[reviewer]}>{reviewer}</strong> ({Math.round(delivered)}%)
                </span>
                {diverges && (
                  <span className="text-[10px] font-black uppercase tracking-wider text-rose-700 bg-rose-50 border border-rose-200 rounded px-2 py-0.5">
                    Divergence — governance finding
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Methodology */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Scorecard Methodology</p>
        <p className="text-xs text-slate-500 leading-relaxed">
          Executive-level dashboard for tracking transformation progress across all five HTR pillars, each checked against the Equity Imperative. Self-score each pillar from 0% (Pre-Transformation) to 100% (Optimized). Vermont Act 68 statutory milestones are integrated into each pillar — active milestones reflect current FY2026 obligations. For a full 30-dimension assessment with specific capability scoring, use the <Link href="/research-lab/knowledge-workspace?tab=readiness" className="text-sky-600 font-bold hover:underline">VBC Readiness Assessment</Link>. For executive reporting or board presentation support, contact HTR Advisory.
        </p>
      </div>
    </div>
  );
}
