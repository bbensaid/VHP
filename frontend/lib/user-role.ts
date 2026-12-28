// The visitor roles offered on /welcome (stored in localStorage "htr-user-role"),
// and what the homepage puts first for each (author-approved 2026-11-29, step D).
// Every tool id below is in the registry (lib/taxonomy/tools.ts); getTool() throws on a bad id.
import type { PillarId } from "@/lib/taxonomy/pillars";

export const ROLES = [
  { id: "executive",  label: "Hospital / Health System Executive", icon: "🏥" },
  { id: "policy",     label: "Policy Analyst / Government Official", icon: "🏛️" },
  { id: "clinician",  label: "Clinician (MD, NP, PA)",              icon: "🩺" },
  { id: "economist",  label: "Health Economist / Actuary",           icon: "📊" },
  { id: "tech",       label: "Health Tech Professional",             icon: "💻" },
  { id: "compliance", label: "Medicaid / Compliance Officer",        icon: "📋" },
  { id: "researcher", label: "Student / Researcher",                 icon: "🎓" },
  { id: "instructor", label: "Instructor / Teacher",                 icon: "🧑‍🏫" },
  { id: "investor",   label: "Investor / Consultant",                icon: "💼" },
] as const;

export type RoleId = (typeof ROLES)[number]["id"];

/** First hero slide and the one tool the orientation strip suggests, per role. */
export const ROLE_HOME: Record<RoleId, { pillar: PillarId; tool: string }> = {
  executive:  { pillar: "economics",  tool: "hospital-stress-test" },
  policy:     { pillar: "policy",     tool: "policy-simulator" },
  clinician:  { pillar: "clinical",   tool: "clinical-quality-optimizer" },
  economist:  { pillar: "economics",  tool: "cea-calculator" },
  tech:       { pillar: "technology", tool: "fhir-lab" },
  compliance: { pillar: "policy",     tool: "medicaid-wr-calculator" },
  researcher: { pillar: "policy",     tool: "evidence-library" },
  instructor: { pillar: "policy",     tool: "framework-map" },
  investor:   { pillar: "economics",  tool: "investment-tracker" },
};

export function readRole(): RoleId | null {
  try {
    const r = localStorage.getItem("htr-user-role");
    return r && r in ROLE_HOME ? (r as RoleId) : null;
  } catch {
    return null;
  }
}
