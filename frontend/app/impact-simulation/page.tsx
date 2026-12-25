"use client";

import { useState, useMemo } from "react";
import HowToRead from "@/components/ui/HowToRead";
import Link from "next/link";
import FromTheBook from "@/components/FromTheBook";
import ShortfallPropagation from "@/components/framework/ShortfallPropagation";
import { ChevronRightIcon, ArrowPathIcon, DocumentArrowDownIcon } from "@heroicons/react/24/outline";

// ─── TYPES ────────────────────────────────────────────────────────────────────

// Five pillars, load-bearing order. Equity is a valid impact dimension every
// scenario still computes (ImpactDimension) but is NOT one of the 5 pillars
// aggregated into the overall/positive/negative pillar counts below — it is
// rendered separately as the Equity Imperative check.
type Pillar = "Policy" | "Technology" | "Economics" | "Clinical" | "Operations";
type ImpactDimension = Pillar | "Equity";
type Direction = "positive" | "neutral" | "negative" | "critical";

interface PillarImpact {
  pillar: ImpactDimension;
  score: number;        // -100 to +100
  direction: Direction;
  headline: string;
  details: string[];
  bindingConstraint?: string;
}

interface ScenarioTemplate {
  id: string;
  label: string;
  category: string;
  color: string;
  description: string;
  inputs: InputDef[];
  compute: (inputs: Record<string, number | string>) => PillarImpact[];
}

interface InputDef {
  id: string;
  label: string;
  type: "slider" | "select";
  min?: number;
  max?: number;
  default: number | string;
  unit?: string;
  options?: { value: string; label: string }[];
}

// ─── PILLAR CONFIG ────────────────────────────────────────────────────────────

const PILLAR_COLORS: Record<ImpactDimension, { bg: string; text: string; border: string; bar: string }> = {
  Policy:     { bg: "bg-blue-50",    text: "text-blue-700",    border: "border-blue-200",    bar: "bg-blue-500" },
  Economics:  { bg: "bg-emerald-50",text: "text-emerald-700",border: "border-emerald-200",bar: "bg-emerald-500" },
  Technology: { bg: "bg-indigo-50", text: "text-indigo-700", border: "border-indigo-200", bar: "bg-indigo-500" },
  Clinical:   { bg: "bg-rose-50",   text: "text-rose-700",   border: "border-rose-200",   bar: "bg-rose-500" },
  Equity:     { bg: "bg-violet-50", text: "text-violet-700", border: "border-violet-200", bar: "bg-violet-500" },
  Operations: { bg: "bg-amber-50",   text: "text-amber-700",   border: "border-amber-200",   bar: "bg-amber-500" },
};

function scoreToDirection(s: number): Direction {
  if (s >= 40)  return "positive";
  if (s >= -10) return "neutral";
  if (s >= -40) return "negative";
  return "critical";
}

// Same bands as scoreLabel(): the colour once used 40/−10/−40 while the words used 20/−20/−60,
// so a +30 card read "Positive" in amber (2026-11-29).
function scoreToColor(s: number) {
  if (s >= 20)  return "text-emerald-700 bg-emerald-50 border-emerald-200";
  if (s >= -20) return "text-amber-700 bg-amber-50 border-amber-200";
  if (s >= -60) return "text-orange-700 bg-orange-50 border-orange-200";
  return "text-red-700 bg-red-50 border-red-200";
}

function scoreLabel(s: number) {
  if (s >= 60)  return "Strong positive";
  if (s >= 20)  return "Positive";
  if (s >= -20) return "Neutral / mixed";
  if (s >= -60) return "Negative";
  return "Critical risk";
}

// ─── SCENARIO DEFINITIONS WITH REAL COMPUTE ENGINES ─────────────────────────

const SCENARIOS: ScenarioTemplate[] = [
  // ─── 1. Vermont Hospital Restructuring ────────────────────────────────────
  {
    id: "vt_restructuring",
    label: "Vermont Hospital Restructuring",
    category: "Vermont / Act 167",
    color: "text-red-700 border-red-200 bg-red-50",
    description: "Model the cross-pillar impact of closing inpatient units at at-risk hospitals (Gifford, Grace Cottage, North Country, Springfield) and redirecting volume to regional specialty centers per the Act 167 Wyman report.",
    inputs: [
      { id: "hospitals_closed", label: "Hospitals converting to REH/CACC", type: "slider", min: 0, max: 4, default: 2, unit: "hospitals" },
      { id: "transport_investment", label: "EMS & transport investment", type: "select", default: "moderate",
        options: [{ value: "none", label: "None" }, { value: "moderate", label: "Moderate (assumed $20M)" }, { value: "full", label: "Full (assumed $50M+)" }] },
      { id: "housing_built", label: "Affordable housing units built", type: "slider", min: 0, max: 2000, default: 500, unit: "units" },
      { id: "timeline_years", label: "Implementation timeline", type: "slider", min: 2, max: 6, default: 4, unit: "years" },
    ],
    compute(inp) {
      const n = inp.hospitals_closed as number;
      const transport = inp.transport_investment as string;
      const housing = inp.housing_built as number;
      const timeline = inp.timeline_years as number;
      const transportBoost = transport === "full" ? 30 : transport === "moderate" ? 15 : 0;
      const housingBoost = Math.min(25, housing / 40);
      const speedBonus = Math.max(0, (6 - timeline) * 5);

      return [
        { pillar: "Policy", score: 45 + speedBonus - n * 2,
          direction: scoreToDirection(45 + speedBonus - n * 2),
          headline: "Regulatory alignment needed for REH/CACC conversions",
          details: [
            "GMCB must approve CON changes for each restructured facility",
            "State licensure and funding must be in place for any Rural Emergency Hospital conversion",
            "AHS must convene community stakeholders in each HSA before closure",
            n > 2 ? "High political risk — communities strongly opposed to closures" : "Manageable with proper community engagement",
          ],
          bindingConstraint: n > 3 ? "Legislative approval and community buy-in are binding constraints at this scale" : undefined,
        },
        { pillar: "Economics", score: 50 + n * 8 - (timeline > 4 ? 10 : 0),
          direction: scoreToDirection(50 + n * 8),
          headline: `Projected $${(n * 25 + housingBoost).toFixed(0)}M–$${(n * 45 + housingBoost + 50).toFixed(0)}M in savings over 5 years`,
          details: [
            `Closing ${n} inpatient unit(s): ~$${n * 25}M direct savings`,
            "Shared services and lower administrative costs add savings (Oliver Wyman: >$400M direct savings over 5 years across its recommendations)",
            housingBoost > 10 ? `Housing investment reduces avoidable hospitalizations: ~$${housingBoost.toFixed(0)}M indirect savings` : "Limited indirect savings without housing investment",
            "Reference-based pricing at 200% Medicare adds further savings",
          ],
        },
        { pillar: "Operations", score: 20 + transportBoost - (transport === "none" ? 20 : 0),
          direction: scoreToDirection(20 + transportBoost - (transport === "none" ? 20 : 0)),
          headline: transport === "none" ? "EMS gap is critical — transfers cannot be safely managed" : "Transfer routing manageable with EMS investment",
          details: [
            "Bed Capacity & Transfer tool must be operational before any closure",
            transport === "none" ? "⚠ No EMS investment: longer transports for patients whose local inpatient unit closes" : "EMS regionalization: coordinated transfers between hospital service areas",
            "Neighbouring hospitals must have capacity for shifted volume (an Oliver Wyman condition)",
            "Staff redeployment plan needed 12 months before IP unit closures",
          ],
          bindingConstraint: transport === "none" ? "EMS investment is a prerequisite — proceeding without it risks patient harm" : undefined,
        },
        { pillar: "Clinical", score: 35 + n * 5,
          direction: scoreToDirection(35 + n * 5),
          headline: "Care quality improves at regional COEs; access risk during transition",
          details: [
            "Regional centers of excellence: higher volume → better outcomes for complex surgery, psych, OB",
            "75% of UVMMC physicians below the 50th productivity percentile (UVMMC self-reported 2023, via Oliver Wyman) — COE model forces improvement",
            `Transition period: ${Math.max(1, timeline - 1)}-year window of access risk for communities near closed units`,
            "Telehealth and Hospital-at-Home programs must be operational before closures",
          ],
        },
        { pillar: "Equity", score: housingBoost + transportBoost - 10,
          direction: scoreToDirection(housingBoost + transportBoost - 10),
          headline: housing > 800 ? "Equity improves with strong housing + transport package" : "Equity risk without housing and transport investment",
          details: [
            `${housing} housing units: ${housing > 800 ? "significant" : housing > 300 ? "moderate" : "insufficient"} SDOH impact`,
            transport === "full" ? "Full EMS investment: reduces access disparity for rural populations" : "Transport gaps disproportionately affect low-income, elderly, and non-English-speaking populations",
            "Language-accessible telehealth and mobile clinics needed in closed-unit communities",
            "PACE and SASH programs must expand to absorb social care previously handled in-hospital",
          ],
          bindingConstraint: housing < 200 && transport === "none" ? "Without housing + transport, this restructuring increases health inequity for vulnerable populations" : undefined,
        },
        { pillar: "Technology", score: 55,
          direction: "positive",
          headline: "VITL interoperability and EMR integration are prerequisites",
          details: [
            "Clinical data exchange through VITL's health information exchange must reach every affected provider first",
            "Bed Capacity & Transfer tool requires real-time data feeds from all 14 hospitals",
            "Telehealth infrastructure needed at all restructured sites (REH/CACC)",
            "Broadband expansion (Starlink/rural) required for remote monitoring in home-based care",
          ],
        },
      ];
    },
  },

  // ─── 2. Global Budget / Reference-Based Pricing ───────────────────────────
  {
    id: "global_budget",
    label: "Global Budget & Reference-Based Pricing",
    category: "Payment Reform",
    color: "text-emerald-700 border-emerald-200 bg-emerald-50",
    description: "Model the five-pillar impact of moving PPS hospitals to reference-based pricing at a target % of Medicare, aligned with the Act 167 recommendation of ≤200% Medicare, checked against the Equity Imperative.",
    inputs: [
      { id: "medicare_pct", label: "Reference price (% of Medicare)", type: "slider", min: 150, max: 300, default: 200, unit: "%" },
      { id: "timeline_months", label: "Phase-in timeline", type: "slider", min: 12, max: 60, default: 36, unit: "months" },
      { id: "payer_scope", label: "Payer scope", type: "select", default: "state_employees",
        options: [
          { value: "state_employees", label: "State employees only" },
          { value: "medicaid", label: "Medicaid only" },
          { value: "all_payer", label: "All-payer (full)" },
        ]},
    ],
    compute(inp) {
      const pct = inp.medicare_pct as number;
      const months = inp.timeline_months as number;
      const scope = inp.payer_scope as string;
      const aggressiveness = Math.max(0, 250 - pct) / 100; // higher if lower price target
      const scopeMultiplier = scope === "all_payer" ? 1.0 : scope === "medicaid" ? 0.5 : 0.25;
      const speedRisk = months < 24 ? -15 : 0;

      return [
        { pillar: "Policy", score: 50 + speedRisk,
          direction: scoreToDirection(50 + speedRisk),
          headline: scope === "all_payer" ? "Requires major legislation — significant political risk" : "Achievable via GMCB regulatory action for limited scope",
          details: [
            scope === "all_payer" ? "All-payer requires Act of Legislature + CMS approval" : "Limited scope achievable via GMCB rulemaking within 12 months",
            `Montana's state employee plan pays 220-225% inpatient, 230-250% outpatient (Oliver Wyman) — Vermont target of ${pct}% is ${pct <= 220 ? "aggressive" : "comparable"}`,
            "GMCB must modify hospital budget review process to align with reference prices",
            months < 24 ? "Rapid phase-in increases legal challenge risk from hospital systems" : "36-month phase-in is standard practice in reference-based pricing implementations",
          ],
        },
        { pillar: "Economics", score: Math.round(40 + aggressiveness * 30 * scopeMultiplier + speedRisk / 2),
          direction: scoreToDirection(40 + aggressiveness * 30 * scopeMultiplier),
          headline: `Estimated annual savings: $${Math.round(aggressiveness * 120 * scopeMultiplier)}M–$${Math.round(aggressiveness * 200 * scopeMultiplier)}M`,
          details: [
            `At ${pct}% of Medicare: ${aggressiveness > 0.5 ? "aggressive" : "moderate"} price compression`,
            scope === "all_payer" ? "Full savings realized — Montana's state employee plan saved $47.8M in 2017–2019 (Oliver Wyman)" : `Partial savings — ${Math.round(scopeMultiplier * 100)}% of full potential`,
            pct <= 200 ? "Hospitals below 200% Medicare will face revenue shortfall — accelerates restructuring need" : "Hospitals above 220% Medicare are unlikely to face immediate revenue cliff",
            "Savings can be reinvested in community-based care, primary care, and SDOH programs",
          ],
        },
        { pillar: "Operations", score: -20 + (months > 24 ? 15 : 0),
          direction: scoreToDirection(-20 + (months > 24 ? 15 : 0)),
          headline: "Revenue cycle disruption is significant — billing systems must be overhauled",
          details: [
            "All hospitals must adopt consistent accounting methods (GMCB mandate)",
            "Prior authorization processes must be streamlined — currently adds $X/encounter",
            months < 24 ? "Rapid phase-in: insufficient time for revenue cycle adaptation" : "Adequate phase-in: allows billing system upgrades and staff retraining",
            "UVMMC administrative cost: $3,826 per adjusted discharge vs. a $1,427 benchmark (AHS, Nov 2025) — reference pricing creates strong efficiency pressure",
          ],
          bindingConstraint: scope === "all_payer" && pct < 175 ? "Prices below 175% Medicare may cause hospital insolvency before structural changes can absorb the shock" : undefined,
        },
        { pillar: "Clinical", score: 30,
          direction: "positive",
          headline: "Pressure on UVMMC productivity improves care access",
          details: [
            "75% of UVMMC physicians below the 50th productivity percentile (Oliver Wyman) — pricing pressure accelerates productivity improvement",
            "Specialty consolidation at COEs improves clinical quality through volume",
            "Reference pricing creates incentive to shift low-acuity cases to ambulatory settings",
            "Oliver Wyman reports savings for Montana ($47.8M, 2017–2019) and Oregon ($113M in 2021) state employee plans",
          ],
        },
        { pillar: "Equity", score: 20 + Math.round(scopeMultiplier * 15),
          direction: "positive",
          headline: "Bends premium trend — reduces affordability burden on working Vermonters",
          details: [
            "Vermont's lowest-cost silver premium doubled from 2018 to 2024, $474 to $948 a month (KFF; Oliver Wyman, Act 167 report) — reference pricing directly addresses this",
            scope === "all_payer" ? "All-payer scope: maximum premium reduction benefit for commercially insured Vermonters" : "Limited scope: premium reduction benefit only for covered population",
            "Savings must be reinvested in SDOH, housing, and rural access — otherwise equity gains are lost",
            "Low-income populations benefit most from premium reduction",
          ],
        },
        { pillar: "Technology", score: 15,
          direction: "neutral",
          headline: "Claims data infrastructure and VITL required to manage reference pricing",
          details: [
            "VITL must include pharmacy claims data (currently missing) for accurate TCOC measurement",
            "All-payer TCOC measurement requires real-time attribution — current EMR connectivity insufficient",
            "Standardized accounting system required across all hospitals (GMCB mandate)",
            "Provider participation must become mandatory — the voluntary OneCare model (wound down end of 2025) proved insufficient for all-payer",
          ],
        },
      ];
    },
  },

  // ─── 3. Hospital-at-Home Launch ───────────────────────────────────────────
  {
    id: "hospital_at_home",
    label: "Hospital-at-Home Program Launch",
    category: "Care Delivery",
    color: "text-rose-700 border-rose-200 bg-rose-50",
    description: "Model what happens when Vermont launches a Hospital-at-Home program — acute care delivered in the home setting, reducing unnecessary inpatient stays and freeing bed capacity at strained facilities.",
    inputs: [
      { id: "target_patients", label: "Target patients per year", type: "slider", min: 100, max: 2000, default: 500, unit: "patients" },
      { id: "broadband_coverage", label: "Rural broadband coverage", type: "select", default: "partial",
        options: [{ value: "none", label: "Current coverage only" }, { value: "partial", label: "Partial expansion" }, { value: "full", label: "Full rural coverage" }] },
      { id: "lead_hospital", label: "Lead hospital", type: "select", default: "uvmmc",
        options: [
          { value: "uvmmc", label: "UVMMC (Burlington)" },
          { value: "cvmc", label: "CVMC (Barre)" },
          { value: "consortium", label: "Multi-hospital consortium" },
        ]},
    ],
    compute(inp) {
      const pts = inp.target_patients as number;
      const broadband = inp.broadband_coverage as string;
      const lead = inp.lead_hospital as string;
      const broadbandBoost = broadband === "full" ? 25 : broadband === "partial" ? 12 : 0;
      const scaleScore = Math.min(40, pts / 50);
      const consortiumBonus = lead === "consortium" ? 15 : 0;

      return [
        { pillar: "Policy", score: 55,
          direction: "positive",
          headline: "CMS Acute Hospital Care at Home waiver provides federal framework",
          details: [
            "Medicare requires 2 clinician visits per day — Vermont must implement this protocol",
            "State must develop payment model for non-transport EMS participation (community paramedicine)",
            "AHS must approve broadband and electrical infrastructure investment as HaH prerequisites",
            "GMCB must allow hospital budgets to credit HaH activity against inpatient utilization",
          ],
        },
        { pillar: "Economics", score: 30 + scaleScore,
          direction: scoreToDirection(30 + scaleScore),
          headline: `Estimated savings: $${Math.round(pts * 1200 / 1000)}K–$${Math.round(pts * 2000 / 1000)}K annually`,
          details: [
            `${pts} patients/year at an assumed $1,200–$2,000 saving per stay (model assumption): ~$${Math.round(pts * 1.2)}K+`,
            "Brigham and Women's randomized trial: 38% lower adjusted cost per acute episode, with fewer readmissions (Levine et al., Annals of Internal Medicine, 2020)",
            lead === "consortium" ? "Multi-hospital consortium: economies of scale in monitoring, pharmacy, and logistics" : "Single-hospital model: higher per-patient cost than consortium",
          ],
        },
        { pillar: "Operations", score: 20 + broadbandBoost - (broadband === "none" ? 15 : 0),
          direction: scoreToDirection(20 + broadbandBoost - (broadband === "none" ? 15 : 0)),
          headline: broadband === "none" ? "Broadband gap severely limits rural reach" : "Operationally viable with proper monitoring infrastructure",
          details: [
            broadband === "none" ? "⚠ Homes without reliable broadband cannot be monitored — significant rural exclusion" : `Broadband expansion covers ${broadband === "full" ? "all" : "most"} rural homes`,
            "Requires central monitoring facility for vital signs, medication adherence, and alerts",
            "EMS/paramedics must be available for rapid home visits (community paramedicine model)",
            "Discharge planning and case management capacity must expand to support transitions",
          ],
          bindingConstraint: broadband === "none" ? "Broadband is a binding prerequisite — rural patients cannot be served without it" : undefined,
        },
        { pillar: "Clinical", score: 50,
          direction: "positive",
          headline: "Clinical evidence strong — equivalent or better outcomes vs. inpatient",
          details: [
            "Multiple RCTs confirm equivalent safety and quality for qualifying conditions (pneumonia, CHF, COPD)",
            "Conditions: pneumonia, CHF, COPD exacerbation, cellulitis, DVT — well-defined eligibility criteria",
            "Reduces hospital-acquired infections, delirium in elderly patients",
            "Requires EHR integration for remote monitoring data to flow into clinical record",
          ],
        },
        { pillar: "Equity", score: 20 + broadbandBoost - 10,
          direction: scoreToDirection(20 + broadbandBoost - 10),
          headline: broadband === "full" ? "Equity-positive with full rural broadband" : "Equity risk if rural populations excluded",
          details: [
            broadband === "none" ? "⚠ Without broadband, HaH benefits accrue primarily to Burlington/Barre — widens rural-urban disparity" : "Broadband investment is the key equity lever for this program",
            "Must include language-accessible telehealth interfaces",
            "Elderly patients (65+, projected above 30% of Vermont by 2040 per Oliver Wyman) are primary beneficiaries — high alignment",
            "SASH and PACE programs can provide supplemental support for HaH-enrolled patients",
          ],
        },
        { pillar: "Technology", score: 55 + broadbandBoost / 2,
          direction: "positive",
          headline: "Technology infrastructure is the core enabler",
          details: [
            "Remote monitoring devices: EKG, pulse oximeter, blood pressure, weight scale — FDA-cleared",
            "Centralized monitoring platform (Epic-integrated preferred) for clinician oversight",
            "Broadband or LTE fallback required at all patient homes",
            "Tablet-based telehealth for daily clinician video visits (Medicare requirement)",
          ],
        },
      ];
    },
  },

  // ─── 4. EMS Regionalization ───────────────────────────────────────────────
  {
    id: "ems_regionalization",
    label: "EMS Professionalization & Regionalization",
    category: "Vermont / Act 167",
    color: "text-amber-700 border-amber-200 bg-amber-50",
    description: "Model the impact of professionalizing Vermont's EMS system and creating regional coordination centers — a top AHS priority for 2025 that is a prerequisite for any hospital restructuring.",
    inputs: [
      { id: "regional_stations", label: "New regional EMS stations", type: "slider", min: 2, max: 12, default: 6, unit: "stations" },
      { id: "community_paramedicine", label: "Community paramedicine program", type: "select", default: "partial",
        options: [{ value: "none", label: "None" }, { value: "partial", label: "Partial (3 regions)" }, { value: "statewide", label: "Statewide" }] },
      { id: "starlink_emts", label: "Starlink broadband for EMTs", type: "select", default: "yes",
        options: [{ value: "yes", label: "Yes" }, { value: "no", label: "No" }] },
    ],
    compute(inp) {
      const stations = inp.regional_stations as number;
      const paramedicine = inp.community_paramedicine as string;
      const starlink = inp.starlink_emts as string;
      const starlinkBoost = starlink === "yes" ? 15 : 0;
      const paramedicineBoost = paramedicine === "statewide" ? 30 : paramedicine === "partial" ? 15 : 0;
      const stationScore = Math.min(40, stations * 5);

      return [
        { pillar: "Policy", score: 60 + starlinkBoost / 3,
          direction: "positive",
          headline: "Legislature must approve EMS funding and zoning/environmental changes",
          details: [
            "Vermont Legislature must approve EMS transformation funding (2025 priority per Wyman report)",
            "Expand professional licensure scope for EMTs and paramedics (Act 167 recommendation)",
            "Reimburse non-transport EMS services — currently not funded under Medicare/Medicaid",
            starlink === "yes" ? "Starlink deployment requires FCC coordination and rural infrastructure permits" : "Without broadband, EMTs cannot access patient records or telemedicine support in field",
          ],
        },
        { pillar: "Economics", score: 35 + stationScore / 2,
          direction: scoreToDirection(35 + stationScore / 2),
          headline: `Investment: ~$${Math.round(stations * 1.5)}M setup + $${Math.round(stations * 1.1)}M/year operating`,
          details: [
            `${stations} stations × $1.5M setup (model assumption) = $${Math.round(stations * 1.5)}M one-time cost`,
            `${stations} stations × $1.1M/year (model assumption) = $${Math.round(stations * 1.1)}M annual operating`,
            paramedicineBoost > 0 ? `Community paramedicine: aims to reduce avoidable ED visits (32.3% of Vermont ED visits are potentially avoidable — AHS, Nov 2025)` : "No community paramedicine: foregoes significant cost savings",
            "Oliver Wyman lists EMS funding and regionalization among its first legislative priorities",
          ],
        },
        { pillar: "Operations", score: 60 + stationScore + starlinkBoost,
          direction: "positive",
          headline: "Dramatically reduces the 31-agency coordination problem",
          details: [
            "A Vermont clinician told Oliver Wyman: 'I have to call up to 31 EMS agencies' to arrange a transfer",
            `${stations} regional stations: creates centralized dispatch and coordination`,
            starlink === "yes" ? "Starlink: EMTs access patient records, telemedicine, and bed availability in real time" : "Without Starlink: field teams cannot access VITL or bed capacity tools",
            "Regional EMS is a prerequisite for hospital closures — without it, transfers cannot be managed safely",
          ],
        },
        { pillar: "Clinical", score: 40 + paramedicineBoost / 2,
          direction: scoreToDirection(40 + paramedicineBoost / 2),
          headline: "Faster response times + community paramedicine expands care reach",
          details: [
            "Regional coordination shortens the time to arrange inter-facility transfers",
            paramedicine === "statewide" ? "Statewide community paramedicine: paramedics deliver wound care, medication admin, and care transitions in home" : "",
            paramedicine !== "none" ? "Community paramedicine reduces SNF transfer delays and unnecessary ED visits" : "Missed opportunity: community paramedicine is high-ROI with existing EMS staff",
            "Enables Hospital-at-Home program by providing daily in-home clinical visits",
          ],
        },
        { pillar: "Equity", score: 35 + paramedicineBoost,
          direction: scoreToDirection(35 + paramedicineBoost),
          headline: "Narrows the rural access gap",
          details: [
            `${stations} regional stations: shorter distances to a staffed ambulance for rural HSAs`,
            paramedicine === "statewide" ? "Statewide community paramedicine: migrant workers, homebound elderly, and low-income households all reached" : "",
            "Non-emergent transport for medical appointments addresses Oliver Wyman's transportation imperative",
          ],
        },
        { pillar: "Technology", score: 45 + starlinkBoost,
          direction: scoreToDirection(45 + starlinkBoost),
          headline: starlink === "yes" ? "Starlink integration makes field teams data-capable" : "Limited technology benefit without broadband",
          details: [
            starlink === "yes" ? "Satellite connectivity keeps field teams online where cellular coverage fails" : "Without Starlink: field teams remain data-isolated",
            "EMT tablets: access VITL patient records, bed capacity tool, transfer routing in field",
            "Regional dispatch software: integrates with hospital bed capacity feeds",
            "Two-way radio upgrades required for regional stations",
          ],
        },
      ];
    },
  },
];

// ─── PILLAR CARD ──────────────────────────────────────────────────────────────

function PillarCard({ impact }: { impact: PillarImpact }) {
  const [expanded, setExpanded] = useState(false);
  const c = PILLAR_COLORS[impact.pillar];
  const scoreCol = scoreToColor(impact.score);
  const bar = Math.abs(impact.score);
  const isPositive = impact.score >= 0;

  return (
    <div className={`rounded-xl border ${c.border} ${c.bg} overflow-hidden`}>
      <div className="p-4">
        <div className="flex items-start justify-between gap-3 mb-2">
          <span className={`text-[10px] font-black uppercase tracking-widest ${c.text}`}>{impact.pillar}</span>
          <span className={`text-[11px] font-black px-2 py-0.5 rounded-full border ${scoreCol}`}>
            {isPositive ? "+" : ""}{impact.score} · {scoreLabel(impact.score)}
          </span>
        </div>
        {/* Score bar */}
        <div className="w-full h-1.5 bg-white/60 rounded-full mb-3">
          <div
            className={`h-1.5 rounded-full transition-all duration-500 ${isPositive ? c.bar : "bg-red-400"}`}
            style={{ width: `${Math.min(100, bar)}%` }}
          />
        </div>
        <p className="text-sm font-bold text-slate-800 leading-snug mb-2">{impact.headline}</p>
        {impact.bindingConstraint && (
          <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-2">
            <p className="text-xs font-bold text-red-700">⚠ Binding constraint: {impact.bindingConstraint}</p>
          </div>
        )}
        <button onClick={() => setExpanded(!expanded)}
          className={`text-xs font-bold ${c.text} flex items-center gap-1 hover:opacity-70 transition-opacity`}>
          {expanded ? "Hide details" : "Show details"}
          <ChevronRightIcon className={`w-3.5 h-3.5 transition-transform ${expanded ? "rotate-90" : ""}`} />
        </button>
      </div>
      {expanded && (
        <div className="border-t border-white/50 bg-white/40 px-4 py-3">
          <ul className="space-y-1.5">
            {impact.details.filter(Boolean).map((d, i) => (
              <li key={i} className="text-xs text-slate-700 flex gap-2">
                <span className={`mt-0.5 shrink-0 ${c.text}`}>•</span>
                <span>{d}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

// ─── SCENARIO INPUT ───────────────────────────────────────────────────────────

function ScenarioInputs({ scenario, values, onChange }: {
  scenario: ScenarioTemplate;
  values: Record<string, number | string>;
  onChange: (id: string, val: number | string) => void;
}) {
  return (
    <div className="space-y-5">
      {scenario.inputs.map((inp) => (
        <div key={inp.id}>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-bold text-slate-700">{inp.label}</label>
            {inp.type === "slider" && (
              <span className="text-sm font-black text-slate-900">
                {values[inp.id]}{inp.unit ? ` ${inp.unit}` : ""}
              </span>
            )}
          </div>
          {inp.type === "slider" ? (
            <input type="range"
              min={inp.min} max={inp.max}
              value={values[inp.id] as number}
              onChange={(e) => onChange(inp.id, Number(e.target.value))}
              className="w-full accent-indigo-600"
            />
          ) : (
            <select
              value={values[inp.id] as string}
              onChange={(e) => onChange(inp.id, e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
              {inp.options?.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          )}
        </div>
      ))}
    </div>
  );
}

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────

export default function ImpactSimulationPage() {
  const [selectedId, setSelectedId] = useState<string>(SCENARIOS[0].id);
  const scenario = SCENARIOS.find((s) => s.id === selectedId)!;

  const defaultValues = useMemo(() => {
    const d: Record<string, number | string> = {};
    for (const inp of scenario.inputs) d[inp.id] = inp.default;
    return d;
    // `scenario.inputs` is fixed by `scenario.id` via SCENARIOS.find.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scenario.id]);

  const [values, setValues] = useState<Record<string, number | string>>(defaultValues);

  // Reset when scenario changes
  const handleSelectScenario = (id: string) => {
    setSelectedId(id);
    const s = SCENARIOS.find((s) => s.id === id)!;
    const d: Record<string, number | string> = {};
    for (const inp of s.inputs) d[inp.id] = inp.default;
    setValues(d);
  };

  const impacts = useMemo(() => scenario.compute(values), [scenario, values]);

  // The Equity Imperative is checked, not averaged in — it is not one of the
  // five pillars the overall score aggregates.
  const pillarImpacts = useMemo(() => impacts.filter((i) => i.pillar !== "Equity"), [impacts]);
  const equityImpact = impacts.find((i) => i.pillar === "Equity");

  const overallScore = Math.round(pillarImpacts.reduce((s, i) => s + i.score, 0) / pillarImpacts.length);
  const bindingConstraints = impacts.filter((i) => i.bindingConstraint);
  const positives = pillarImpacts.filter((i) => i.score >= 20).length;
  const negatives = pillarImpacts.filter((i) => i.score < -10).length;

  return (
    <div className="bg-white font-sans text-slate-800 min-h-screen">

      {/* Header */}
      <section className="bg-slate-950 text-white border-b border-slate-800 py-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-[10px] font-semibold uppercase tracking-widest text-violet-400 block mb-1">
            Cross-Pillar Impact Simulation
          </span>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight">Impact Simulation Engine</h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Select a transformation scenario, adjust parameters, and see how it propagates across all five pillars simultaneously — and whether it passes the Equity Imperative.
          </p>
        </div>
      </section>

      {/* ── FROM THE BOOK ─────────────────────────────────────────────────── */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <FromTheBook
          chapter="Chapter 15"
          chapterTitle="Healthcare Transformation as Portfolio Management"
          excerpt="Chapter 15 treats a transformation agenda as a portfolio with dependencies rather than a list of initiatives — which is what this engine models. The propagation logic it runs on is Chapter 1's: a shortfall in one pillar surfaces in another's results a year later, which is precisely why it gets missed."
          href="/read/chapter-15"
        />
      </section>

      {/* Over time, not just at once — Chapter 1's lag claim. */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <ShortfallPropagation />
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">

          {/* Left: scenario selector + inputs */}
          <div className="lg:col-span-1 space-y-6">
            <div>
              <h2 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-3">Select scenario</h2>
              <div className="space-y-2">
                {SCENARIOS.map((s) => (
                  <button key={s.id} onClick={() => handleSelectScenario(s.id)}
                    className={`w-full text-left p-3 rounded-xl border transition-all ${
                      selectedId === s.id
                        ? `${s.color} border-current shadow-sm`
                        : "border-slate-200 hover:border-slate-300 bg-white"
                    }`}>
                    <p className={`text-[10px] font-black uppercase tracking-widest mb-0.5 ${selectedId === s.id ? "" : "text-slate-400"}`}>
                      {s.category}
                    </p>
                    <p className={`text-sm font-black ${selectedId === s.id ? "" : "text-slate-700"}`}>{s.label}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Inputs */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
              <h2 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-4">Parameters</h2>
              <ScenarioInputs scenario={scenario} values={values} onChange={(id, val) => setValues((v) => ({ ...v, [id]: val }))} />
            </div>

            {/* Links */}
            <div className="space-y-2">
              <Link href="/bed-capacity" className="block text-xs font-bold text-indigo-600 hover:underline">
                → Bed Capacity & Transfer Tool
              </Link>
              <Link href="/vermont-act-167/simulator" className="block text-xs font-bold text-indigo-600 hover:underline">
                → Act 167 Hospital Simulator
              </Link>
              <Link href="/vermont-rht-program" className="block text-xs font-bold text-indigo-600 hover:underline">
                → Vermont RHT Program
              </Link>
            </div>
          </div>

          {/* Right: results */}
          <div className="lg:col-span-2 space-y-6">

            {/* Scenario description */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">{scenario.category}</p>
              <h2 className="text-lg font-black text-slate-900 mb-2">{scenario.label}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{scenario.description}</p>
            </div>

            {/* Summary scores */}
            <div className="grid grid-cols-3 gap-4">
              <div className={`rounded-xl border p-4 text-center ${scoreToColor(overallScore)}`}>
                <p className="text-2xl font-black">{overallScore > 0 ? "+" : ""}{overallScore}</p>
                <p className="text-xs font-bold mt-1">Overall score (5 pillars)</p>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-center">
                <p className="text-2xl font-black text-emerald-700">{positives}</p>
                <p className="text-xs font-bold text-emerald-700 mt-1">Positive pillars</p>
              </div>
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-center">
                <p className="text-2xl font-black text-red-700">{negatives + bindingConstraints.length}</p>
                <p className="text-xs font-bold text-red-700 mt-1">At-risk pillars</p>
              </div>
            </div>

            {/* Binding constraints callout */}
            {bindingConstraints.length > 0 && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                <p className="text-sm font-black text-red-800 mb-2">⚠ {bindingConstraints.length} binding constraint{bindingConstraints.length > 1 ? "s" : ""} — resolve before proceeding</p>
                {bindingConstraints.map((b, i) => (
                  <p key={i} className="text-xs text-red-700 mt-1">• {b.pillar}: {b.bindingConstraint}</p>
                ))}
              </div>
            )}

            {/* Pillar cards */}
            <div>
              <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-3">Cross-pillar impact</h3>
              <HowToRead id="impact.pillars" className="mb-4" />
              <div className="grid sm:grid-cols-2 gap-4">
                {pillarImpacts.map((impact) => <PillarCard key={impact.pillar} impact={impact} />)}
              </div>
            </div>

            {/* The Equity Imperative check -- deliberately separate from the
                5-pillar grid above, not a 6th card in the same row. */}
            {equityImpact && (
              <div>
                <h3 className="text-xs font-black uppercase tracking-widest text-violet-600 mb-3">The Equity Imperative — is it just?</h3>
                <div className="ring-4 ring-violet-50 rounded-xl">
                  <PillarCard impact={equityImpact} />
                </div>
              </div>
            )}

            {/* Score interpretation */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
              <p className="text-xs font-black uppercase tracking-widest text-slate-400 mb-2">Score guide</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                {[
                  { range: "+40 to +100", label: "Strong positive", color: "bg-emerald-100 text-emerald-700" },
                  { range: "-10 to +39", label: "Neutral / mixed", color: "bg-amber-100 text-amber-700" },
                  { range: "-40 to -11", label: "Negative impact", color: "bg-orange-100 text-orange-700" },
                  { range: "-100 to -41", label: "Critical risk", color: "bg-red-100 text-red-700" },
                ].map((g) => (
                  <div key={g.range} className={`rounded-lg px-2 py-1.5 ${g.color}`}>
                    <p className="font-black">{g.range}</p>
                    <p className="font-medium mt-0.5">{g.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
