// Presentation version of hie_restart_roadmap.js (ADS leadership, AHS Health Reform, DVHA).
// Needs pptxgenjs (NODE_PATH may point at a scratch install).
// Run: NODE_PATH=<dir>/node_modules node hie_restart_deck.js <out.pptx> <project root>
const fs = require("fs");
const path = require("path");
const pptxgen = require("pptxgenjs");
const { WS, tierOf, ids, T1, T2, T3 } = require("./hie_restart_data.js");

const [out, root] = process.argv.slice(2);
const VT = JSON.parse(fs.readFileSync(path.join(root, "frontend/lib/data/rht-review/vermont-year1.json"), "utf8"));
const act = k => { const a = VT.activities.find(x => x.activity.startsWith(k)); if (!a) throw new Error(k); return a; };
const M = v => "$" + (v / 1e6).toFixed(1) + "M";
const ehr = act("Incentivizing adoption"), ana = act("Transformation analytics"), xfer = act("Creating a centralized tool"),
  econ = act("e-Consult expansion"), clr = act("Support a statewide closed-loop"), gmcb = act("Green Mountain Care Board health care data");
const tierB = ["Grant funds to providers to adopt telehealth", "Grants to providers to adopt Artificial Intelligence",
  "Enhancing primary care-focused data", "Grants to providers to adopt Remote Patient Monitoring"].map(act);
const tierBsigned = tierB.reduce((s, a) => s + a.signed, 0), tierBn = tierB.reduce((s, a) => s + a.agreements, 0);
const platSigned = ehr.signed + econ.signed + xfer.signed + clr.signed + ana.signed + gmcb.signed;
const hris = VT.plannedWithoutAgreement.find(p => p.activity.startsWith("Shared Human Resources"));
const uncommitted = (ehr.planned_jan2026 - ehr.signed) + (ana.planned_jan2026 - ana.signed) + hris.planned_jan2026;
const DATE = "30 November 2026";

const NAVY = "1F3A5F", TEAL = "1C9C8C", GOLD = "D9A21B", INK = "222222", GREY = "5A6472", LIGHT = "EDF2F8", RED = "C8553D";
const pres = new pptxgen();
pres.layout = "LAYOUT_16x9"; // 10 x 5.625 in
pres.title = "Restarting the HIE Program";
pres.author = "Health Transformation Review";
const HF = "Cambria", BF = "Calibri";
let num = 1;

function slide(title, notes) {
  const s = pres.addSlide();
  s.background = { color: "FFFFFF" };
  s.addShape(pres.ShapeType.rect, { x: 0, y: 0, w: 10, h: 0.08, fill: { color: TEAL }, line: { color: TEAL } });
  s.addText(title, { x: 0.5, y: 0.25, w: 9, h: 0.7, fontFace: HF, fontSize: 26, bold: true, color: NAVY, margin: 0, valign: "middle" });
  num++;
  s.addText("HIE Program Restart Roadmap · DRAFT for discussion", { x: 0.5, y: 5.25, w: 6, h: 0.25, fontFace: BF, fontSize: 9, color: GREY, margin: 0 });
  s.addText(String(num), { x: 9.0, y: 5.25, w: 0.5, h: 0.25, fontFace: BF, fontSize: 9, color: GREY, align: "right", margin: 0 });
  if (notes) s.addNotes(notes);
  return s;
}
const bullets = (s, items, o = {}) => s.addText(items.map(t => ({ text: t, options: { bullet: { indent: 14 }, paraSpaceAfter: 6 } })),
  { x: 0.5, y: 1.1, w: 9, h: 3.9, fontFace: BF, fontSize: 15, color: INK, valign: "top", margin: 2, ...o });
function tbl(s, head, rows, colW, o = {}) {
  const h = head.map(t => ({ text: t, options: { bold: true, color: "FFFFFF", fill: { color: NAVY } } }));
  s.addTable([h, ...rows.map(r => r.map(c => (typeof c === "object" ? c : { text: String(c) })))], {
    x: 0.5, y: 1.1, w: 9, colW, fontFace: BF, fontSize: 11, color: INK, border: { type: "solid", pt: 0.5, color: "B0B7C3" },
    valign: "middle", margin: 0.05, ...o });
}
function stat(s, x, y, w, big, small, color = NAVY) {
  s.addShape(pres.ShapeType.rect, { x, y, w, h: 1.35, fill: { color: LIGHT }, line: { color: LIGHT } });
  s.addShape(pres.ShapeType.rect, { x, y, w: 0.07, h: 1.35, fill: { color }, line: { color } });
  s.addText(big, { x: x + 0.2, y: y + 0.1, w: w - 0.3, h: 0.6, fontFace: HF, fontSize: big.length > 8 ? 19 : 24, bold: true, color, margin: 0 });
  s.addText(small, { x: x + 0.2, y: y + 0.7, w: w - 0.3, h: 0.6, fontFace: BF, fontSize: 11, color: INK, margin: 0, valign: "top" });
}
const bar = (s, text, y = 4.1, h = 0.85, color = NAVY) => {
  s.addShape(pres.ShapeType.rect, { x: 0.5, y, w: 9, h, fill: { color }, line: { color } });
  s.addText(text, { x: 0.7, y, w: 8.6, h, fontFace: HF, fontSize: 15, bold: true, color: "FFFFFF", margin: 0, valign: "middle" });
};
const B = t => ({ text: t, options: { bold: true } });

// 1. Title
{
  const s = pres.addSlide();
  s.background = { color: NAVY };
  s.addText("Restarting the HIE Program", { x: 0.6, y: 1.0, w: 8.8, h: 1.3, fontFace: HF, fontSize: 38, bold: true, color: "FFFFFF", margin: 0, valign: "bottom" });
  s.addText("HIE · Unified Health Data Space · MDWAS · technical support to Rural Health Transformation — and how we decide which project managers return",
    { x: 0.6, y: 2.4, w: 8.8, h: 1.0, fontFace: BF, fontSize: 17, color: "DCE6F1", margin: 0 });
  s.addShape(pres.ShapeType.rect, { x: 0.6, y: 3.6, w: 1.2, h: 0.06, fill: { color: GOLD }, line: { color: GOLD } });
  s.addText(`ADS leadership · AHS Health Reform · DVHA · DRAFT for discussion · ${DATE}`, { x: 0.6, y: 3.8, w: 8.8, h: 0.4, fontFace: BF, fontSize: 13, color: "FFFFFF", margin: 0 });
  s.addNotes("Presented by the HIE Program Manager. The team is back in one ADS portfolio with a wider remit. This deck is the plan to restart, recover lost ground, and staff the program fairly. The written roadmap carries every source and the full tables.");
}

// 2. Question and answer
{
  const s = slide("The question, and the short answer",
    "Lead with the answer. Four phases; a published rubric for what to staff first; the same rubric decides who returns, so 'return' and 'stay' are compared on one scale.");
  s.addShape(pres.ShapeType.rect, { x: 0.5, y: 1.1, w: 9, h: 0.95, fill: { color: LIGHT }, line: { color: LIGHT } });
  s.addText("How does the program restart in practice, recover the ground lost during months without a team, and decide fairly which project managers come back?",
    { x: 0.7, y: 1.12, w: 8.6, h: 0.9, fontFace: BF, fontSize: 15, italic: true, color: NAVY, margin: 0, valign: "middle" });
  bullets(s, [
    "Four phases: Reset (Dec 2026) · Stabilize (Jan–Mar 2027) · Recover and connect (Apr–Dec 2027) · Scale (2028+)",
    "First 30 days: re-baseline every workstream from facts, and get ADS into the two decisions closing now",
    "Rank 15 workstreams on a weighted rubric tied to AHS priorities: 8 are Tier 1",
    "Five project-manager roles now, a sixth by mid-2027",
    "Same rubric applied to each manager's current project decides return or stay",
    "Returning HIE managers go where history can't be replaced; RHT-facing roles can be hired or contracted",
  ], { y: 2.2, h: 2.9, fontSize: 14 });
}

// 3. What moved
{
  const s = slide("While the team was dispersed, the work kept moving",
    `Platform: VITL signed with Outcome Healthcare on 30 June 2026; VITL says migration completes during Spring 2027 (press release 21 July 2026). RHT: ${VT.agreements.count} Year 1 agreements, ${M(VT.agreements.total)} (State list ${VT.agreements.listUpdate}); Year 2 award ${M(VT.award.fy2027)} announced 9 Nov 2026. § 9353: integration may begin 1 Jan 2027 on a majority of ALL Steering Committee members. MDAAP ended late 2025 (HIT Fund report). HIT Fund: sunset 1 July 2031 (Act 164 of 2026), balance about $10.3M after DVHA correction; match 83.8/16.2 DDI, 75/25 M&O.`);
  stat(s, 0.5, 1.15, 2.1, "Spring 2027", "HIE platform cutover target; the ADS go/no-go gate fell in the gap", RED);
  stat(s, 2.8, 1.15, 2.1, M(platSigned + tierBsigned), `RHT technology signed, mostly without ADS review`, NAVY);
  stat(s, 5.1, 1.15, 2.1, "1 Jan 2027", "Integration permitted under § 9353; no first uses prepared", GOLD);
  stat(s, 7.4, 1.15, 2.1, M(uncommitted), "Planned RHT technology money still uncommitted", TEAL);
  s.addText("Also: MDAAP, which paid behavioral-health and home-based providers to connect, ended in late 2025 with no funded successor.",
    { x: 0.5, y: 2.7, w: 9, h: 0.6, fontFace: BF, fontSize: 14, color: INK, margin: 0 });
  bar(s, "The constraint is delivery capacity, not money: HIT Fund extended to July 2031 (~$10.3M), federal match 83.8% build / 75% operations.", 3.6, 0.95);
}

// 4. Scope
{
  const s = slide("One architecture, four parts, one program",
    "One backlog, one schedule, one risk register. VDH registries and DMH's designated agency network are integration partners. GMCB's claims work is a coordination item: the goal is one claims answer, not running GMCB's project. The RHT-facing roles here are the same people as the embedded team in the AHS–ADS partnership roadmap; count them once.");
  const parts = [
    ["HIE (VHIE)", "Technical oversight of VITL and the platform migration; parity; security and DR; input to VITL contracts (SFY27 $7.0M ops + $5.0M build)", NAVY],
    ["UHDS", "Integrated clinical, claims, social and behavioral data; § 9353 use packages; data governance support", TEAL],
    ["MDWAS", "ADS-side operations (live Jan 2026); FHIR repository; second, State-controlled ingestion path", GOLD],
    ["RHT support", "Technical lead on shared platforms; standard grant conditions; RHT tool data into MDWAS/UHDS for CMS", GREY],
  ];
  parts.forEach(([h, body, c], i) => {
    const x = 0.5 + i * 2.28;
    s.addShape(pres.ShapeType.rect, { x, y: 1.15, w: 2.18, h: 0.6, fill: { color: c }, line: { color: "FFFFFF" } });
    s.addText(h, { x, y: 1.15, w: 2.18, h: 0.6, fontFace: BF, fontSize: 16, bold: true, color: "FFFFFF", align: "center", valign: "middle", margin: 2 });
    s.addText(body, { x, y: 1.85, w: 2.18, h: 2.1, fontFace: BF, fontSize: 12, color: INK, valign: "top", margin: 5, fill: { color: LIGHT } });
  });
  s.addText("Partners: VDH registries · DMH designated agencies · GMCB (one claims answer, not two) · VITL, Outcome Healthcare, Deloitte",
    { x: 0.5, y: 4.15, w: 9, h: 0.5, fontFace: BF, fontSize: 13, italic: true, color: GREY, margin: 0 });
  s.addText("Same team as the AHS–ADS partnership roadmap's embedded RHT project managers: counted once.",
    { x: 0.5, y: 4.6, w: 9, h: 0.4, fontFace: BF, fontSize: 13, bold: true, color: NAVY, margin: 0 });
}

// 5. Lost-ground ledger
{
  const s = slide("The lost-ground ledger",
    "Items marked 'verify' could not be confirmed from outside the team's files; the Phase 0 fact base answers them. Medicare is a re-baseline: Vermont withdrew from AHEAD in July 2026, so the reason becomes global-budget and price monitoring. AHS's January 2026 plan puts Medicare/statewide clinical at 2028–2029.");
  tbl(s, ["Item", "Planned", "Now (30 Nov 2026)", "Ground lost"], [
    ["Migration go/no-go gate", "Months 1–4 after 30 Jun contract, ADS-led", "Cutover target Spring 2027; gate held? verify", B("High")],
    ["FHIR R4 APIs", "Q3 2026", "Arrives with new platform, Spring 2027 at best", "~9 months"],
    ["2026 HIE Plan update", "October 2026", "Delivered? verify", "Unknown"],
    ["§ 9353 first approved uses", "Ready for 1 Jan 2027", "None prepared", B("Critical path")],
    ["RHT technology agreements", "ADS sign-off on data/interop buys", "Signed largely without; Year 2 in drafting", "Recoverable"],
    ["Behavioral-health connectivity", "MDAAP successor; all DAs sending data", "MDAAP ended late 2025; DAs sent no data (Feb 2025)", "~12 months"],
    ["Medicare + statewide clinical", "2026–2028, AHEAD-driven", "2028–2029; AHEAD withdrawn", "Re-base"],
    ["DR for a statewide asset", "Tested before cutover", "Verify", "Close before cutover"],
  ], [2.3, 2.3, 2.9, 1.5], { fontSize: 11 });
}

// 6. Windows
{
  const s = slide("What matters most is not lost yet",
    "Anchor dates: § 9353 integration permitted from 1 Jan 2027; platform cutover Spring 2027; FY2028 hospital budgets from Oct 2027; Statewide Strategic Plan due 15 Jan 2028 (older plans said Dec 2028); RHT funds must be spent by 30 Sept 2032.");
  const ev = [["Now", "Year 2 RHT agreements being written"], ["1 Jan 2027", "§ 9353 integration permitted"], ["Spring 2027", "HIE platform cutover"],
    ["Oct 2027", "FY2028 hospital budgets"], ["15 Jan 2028", "Statewide Strategic Plan"], ["30 Sep 2032", "RHT funds spent"]];
  s.addShape(pres.ShapeType.line, { x: 0.7, y: 2.0, w: 8.6, h: 0, line: { color: NAVY, width: 2 } });
  ev.forEach(([d, t], i) => {
    const x = 0.5 + i * 1.5;
    const c = i < 3 ? RED : NAVY;
    s.addShape(pres.ShapeType.ellipse, { x: x + 0.6, y: 1.88, w: 0.24, h: 0.24, fill: { color: c }, line: { color: c } });
    s.addText(d, { x, y: 1.3, w: 1.45, h: 0.45, fontFace: BF, fontSize: 13, bold: true, color: c, align: "center", margin: 0 });
    s.addText(t, { x, y: 2.25, w: 1.45, h: 0.8, fontFace: BF, fontSize: 11.5, color: INK, align: "center", valign: "top", margin: 0 });
  });
  s.addText("The first three are still open, and the restart is timed to catch them. Some dates in the July plan should be re-set, not chased.",
    { x: 0.5, y: 3.3, w: 9, h: 0.6, fontFace: BF, fontSize: 14, color: INK, margin: 0 });
  bar(s, "Catch the open decisions first; re-base the rest.", 4.1, 0.75);
}

// 7. Rubric
{
  const s = slide("Prioritizing by AHS's priorities: the rubric",
    "Each workstream is scored 1–5 on each criterion; the score is the weighted sum. The weights are a proposal: ask AHS to confirm or change them by 18 December. The same rubric is later applied to each project manager's current project.");
  tbl(s, ["Criterion", "Weight", "Scores 5 when…", "Grounded in"], [
    [B("Deadline exposure"), "25%", "Fixed statutory, federal or contract date within 6 months", "Act 68; Strategic Plan Jan 2028; FY2028 budgets"],
    [B("Federal funding at risk"), "25%", "Failure risks enhanced Medicaid match or RHT scoring", "Outcomes-Based Certification; CMS RHT progress scoring"],
    [B("Dependency position"), "25%", "Other components can't be measured or delivered until done", "Ch. 15 sequencing test: unified data is the gate"],
    [B("AHS stated priority"), "15%", "Named in AHS reform plans and RHT initiatives", "Acts 167/68; RHT's five initiatives"],
    [B("Window still open"), "10%", "A decision can be shaped now, not later", "Uncommitted RHT money; Year 2; pre-cutover"],
  ], [2.1, 0.8, 3.3, 2.8], { fontSize: 12.5 });
  s.addText("Tier 1 ≥ 3.85: named lead by Jan 2027 · Tier 2 3.00–3.84: by mid-2027 or bundled · Tier 3 < 3.00: parked, re-scored quarterly",
    { x: 0.5, y: 4.5, w: 9, h: 0.4, fontFace: BF, fontSize: 12.5, bold: true, color: NAVY, margin: 0 });
}

// 8. Scores
{
  const s = slide("The ranked workstreams",
    `Provisional scores by the Program Manager, for challenge. Tier 1: ${ids(T1)}. Tier 2: ${ids(T2)}. Tier 3: ${ids(T3)}. Tier 3 items are correctly waiting behind a gate (Medicare, social-needs data) or periodic (plan input): correctly waiting is not the same as late.`);
  const short = { W1: "Platform migration oversight", W2: "Federal compliance (certification, APDs)", W3: "VITL contract oversight, SFY28 contract",
    W4: "MDWAS ops + second ingestion path", W5: "UHDS § 9353 first uses + governance", W6: "RHT shared EHR", W7: "RHT transfer, e-Consult, referral integration",
    W8: "RHT analytics + GMCB: one claims answer", W9: "RHT grant technical conditions", W10: "Behavioral-health connectivity, Part 2",
    W11: "VDH registries native integration", W12: "Social-needs data integration", W13: "Medicare + statewide clinical phase",
    W14: "Security, DR before cutover", W15: "HIE Plan / report input" };
  const fill = t => ({ 1: "DCEFE9", 2: "FBF1D9", 3: "FFFFFF" })[t];
  const rows = WS.map(w => { const t = tierOf(w); const o = { fill: { color: fill(t) } };
    return [{ text: w.id, options: o }, { text: short[w.id], options: o }, { text: w.score.toFixed(2), options: o }, { text: String(t), options: { ...o, bold: true } }, { text: w.lead === "Program Manager" ? "PgM" : w.lead, options: o }]; });
  const half = Math.ceil(rows.length / 2);
  const opts = { fontSize: 10.5, y: 1.1, rowH: 0.24 };
  tbl(s, ["#", "Workstream", "Score", "Tier", "Lead"], rows.slice(0, half), [0.45, 2.45, 0.55, 0.4, 0.6], { ...opts, w: 4.45 });
  tbl(s, ["#", "Workstream", "Score", "Tier", "Lead"], rows.slice(half), [0.45, 2.45, 0.55, 0.4, 0.6], { ...opts, x: 5.05, w: 4.45 });
  s.addText("Green = Tier 1 · Amber = Tier 2 · White = Tier 3 · PgM = Program Manager", { x: 0.5, y: 4.85, w: 9, h: 0.3, fontFace: BF, fontSize: 10, italic: true, color: GREY, margin: 0 });
}

// 9. Roles
{
  const s = slide("Six project-manager roles",
    "Knowledge criticality = how much the work depends on HIE history that can't be learned quickly (interfaces, VITL relationship, CMS filings, consent history). If fewer HIE managers return than roles, fill PM-D and PM-E from outside first. Never fill PM-A from outside while a returning HIE manager is available.");
  tbl(s, ["Role", "Workstreams", "Knowledge criticality", "Needed", "Best filled by"], [
    [B("PM-A Platform migration and VITL"), "W1, W14, W3", "Very high", "Jan 2027", "Returning HIE PM"],
    [B("PM-B MDWAS and federal compliance"), "W2, W4", "High", "Jan 2027", "Returning HIE PM"],
    [B("PM-C UHDS integration and governance"), "W5 → W12, W13", "High", "Jan 2027", "Returning HIE PM"],
    [B("PM-D RHT shared platforms"), "W6, W7", "Medium", "Feb 2027", "New hire / contract PM + architect"],
    [B("PM-E RHT analytics and grant conditions"), "W8, W9", "Low–medium", "Feb 2027", "New hire, contract PM or BA lead"],
    [B("PM-F Behavioral and public health"), "W10, W11", "Medium–high", "By Jun 2027", "Returning HIE PM if available"],
  ], [3.0, 1.4, 1.5, 1.0, 2.1], { fontSize: 12.5 });
  s.addText("Plus the technical team (architect, security, analysts, engineers, data stewards, privacy). Build work can be contracted; ownership cannot.",
    { x: 0.5, y: 4.45, w: 9, h: 0.5, fontFace: BF, fontSize: 12.5, italic: true, color: GREY, margin: 0 });
}

// 10. Process
{
  const s = slide("Deciding who returns: five steps",
    "The point is one scale: each manager's current project is scored with its sponsor on the same five criteria. Need score = fit to the role (1–5) × role knowledge criticality (1–5), out of 25. Confirm HR and labor-agreement steps with ADS HR before any notice.");
  const steps = [["1 · Inventory", "1–12 Dec", "Current project + phase, HIE knowledge, backfill, preference (one-to-ones)"],
    ["2 · Score both sides", "8–18 Dec", "Current project scored with its sponsor; need score per person (/25)"],
    ["3 · Apply rules", "By 22 Dec", "Draft allocation, one-line rationale per person"],
    ["4 · Decide", "By 15 Jan", "ADS Secretary designee + AHS Health Reform + DVHA, on the published scores"],
    ["5 · Transition", "From mid-Jan", "People first, then sponsors; written handover and end date"]];
  steps.forEach(([h, when, body], i) => {
    const x = 0.5 + i * 1.82;
    s.addShape(pres.ShapeType.chevron, { x, y: 1.2, w: 1.78, h: 0.75, fill: { color: [NAVY, TEAL, GOLD, NAVY, TEAL][i] }, line: { color: "FFFFFF" } });
    s.addText(h, { x: x + 0.15, y: 1.2, w: 1.5, h: 0.75, fontFace: BF, fontSize: 12, bold: true, color: "FFFFFF", align: "center", valign: "middle", margin: 0 });
    s.addText(when, { x, y: 2.05, w: 1.72, h: 0.35, fontFace: BF, fontSize: 12, bold: true, color: NAVY, align: "center", margin: 0 });
    s.addText(body, { x, y: 2.45, w: 1.72, h: 1.5, fontFace: BF, fontSize: 11.5, color: INK, valign: "top", margin: 4, fill: { color: LIGHT } });
  });
  bar(s, "\"Return\" and \"stay\" are compared on one scale, so the decision follows AHS's priorities, not who asks first.", 4.15, 0.8);
}

// 11. Rules
{
  const s = slide("Decision rules and guardrails",
    "Tie-breaks in order: higher-tier workstream; then the person's preference; then continuity with a vendor or partner relationship. Guardrails: nobody is pulled within 60 days of a go-live unless the receiving workstream is Tier 1 and no one else can do it; no one is stretched across two Tier 1 roles to avoid hiring.");
  tbl(s, ["Outcome", "When", "Terms"], [
    [B("Return full-time"), "Need ≥ 16; HIE role outranks current project; backfill within 60 days", "Starts within 30 days"],
    [B("Phased return"), "Need ≥ 16, but current project in a critical phase within 90 days", "50% from January, 100% within 90 days; max two at once"],
    [B("Stay, knowledge custodian"), "Need 9–15, or current project outranks", "≤ 10% time for 6 months; defined handover outputs"],
    [B("Stay"), "Need < 9", "No HIE role; kept informed"],
  ], [2.2, 3.9, 2.9], { fontSize: 12.5 });
  s.addText([
    { text: "Tie-breaks: ", options: { bold: true } }, { text: "higher tier → preference → continuity.   ", options: {} },
    { text: "Guardrails: ", options: { bold: true } }, { text: "no pull within 60 days of a go-live (unless Tier 1 and no one else); no one stretched across two Tier 1 roles.", options: {} },
  ], { x: 0.5, y: 3.85, w: 9, h: 1.0, fontFace: BF, fontSize: 13, color: INK, margin: 6, fill: { color: LIGHT } });
}

// 12. Roadmap
{
  const s = slide("The restart roadmap",
    "Phase 1's compressed readiness review is the go/no-go the orientation phase should have ended with: NIST 800-53 accreditation, a representative interface sample through the parity suite, MPI and terminology confirmed, rollback plan, DR test. ADS holds standing authority to halt. Interfaces cut over in stages, each at 100% parity before its legacy side is turned off.");
  const phases = [
    ["0 · Reset", "Dec 2026", "Restart announced, one front door · 30-day fact base · migration stop-check · Year 2 RHT conditions · rubric + staffing inventory"],
    ["1 · Stabilize", "Jan – Mar 2027", "3-week readiness review, ADS can halt · APDs and certification reporting current · § 9353 use packages · joint RHT tiering · PM-A–E in seat"],
    ["2 · Recover & connect", "Apr – Dec 2027", "Migration done, re-certified · MDWAS second ingestion path · RHT tools connected · MDAAP successor · one claims answer with GMCB · SFY28 VITL terms"],
    ["3 · Scale", "2028 +", "Strategic Plan input (15 Jan 2028) · Medicare + statewide clinical 2028–29 · commercial 2029–30 · staffing flip · post-RHT operating costs"],
  ];
  phases.forEach(([h, when, body], i) => {
    const x = 0.5 + i * 2.28;
    s.addShape(pres.ShapeType.rect, { x, y: 1.15, w: 2.18, h: 0.75, fill: { color: [NAVY, TEAL, GOLD, GREY][i] }, line: { color: "FFFFFF" } });
    s.addText([{ text: h, options: { bold: true, breakLine: true } }, { text: when, options: { fontSize: 11 } }], { x, y: 1.15, w: 2.18, h: 0.75, fontFace: BF, fontSize: 14, color: "FFFFFF", align: "center", valign: "middle", margin: 2 });
    s.addText(body.split(" · ").map(t => ({ text: t[0].toUpperCase() + t.slice(1), options: { bullet: { indent: 10 }, paraSpaceAfter: 4 } })),
      { x, y: 2.0, w: 2.18, h: 3.0, fontFace: BF, fontSize: 12.5, color: INK, valign: "top", margin: 4, fill: { color: LIGHT } });
  });
}

// 13. 90 days
{
  const s = slide("The first 90 days",
    "Use this slide as the commitment. Each line is binary: done or not done.");
  tbl(s, ["By", "Done means"], [
    [B("31 Dec 2026"), "Restart announced · fact base complete, every 'verify' resolved · migration stop-check answered · weights confirmed · staffing inventory done · Year 2 technical conditions agreed with Health Reform"],
    [B("31 Jan 2027"), "Allocation decided and announced · PM-A, B, C in seat · readiness review under way · § 9353 use packages drafted · joint RHT classification complete"],
    [B("31 Mar 2027"), "Go/no-go decided with ADS sign-off · staged cutover against the parity suite · APDs and certification reporting current · PM-D, E in seat · first § 9353 uses before the Steering Committee"],
  ], [1.5, 7.5], { fontSize: 14 });
}

// 14. Governance
{
  const s = slide("Governance and cadence",
    "Charter, not statute. The RHT Digital Delivery Board is the one proposed in the AHS–ADS partnership roadmap. Escalations not resolved in 10 business days go to the monthly leadership report.");
  tbl(s, ["Forum", "Cadence", "Purpose"], [
    ["Program core team", "Weekly", "One backlog, schedule, risk register"],
    ["Migration control board (ADS, VITL, Outcome, DVHA)", "Weekly to cutover", "Interfaces, parity, go/no-go"],
    ["RHT Digital Delivery Board", "Biweekly", "Intake, Tier A, grant conditions"],
    ["HIE Steering Committee", "As scheduled", "§ 9353 uses, HIE Plan, escalation"],
    ["ADS Secretary + AHS leadership", "Monthly", "One-page scorecard and decisions"],
  ], [3.6, 1.6, 3.8], { fontSize: 11.5 });
  tbl(s, ["Decision", "ADS HIE", "AHS HR", "DVHA", "VITL/vendors"], [
    ["Prioritization weights", "R", "A", "C", "I"],
    ["Project-manager allocation", "R", "C", "C", "I"],
    ["Migration go/no-go, parity", "A/R", "I", "C", "R"],
    ["APDs and certification reporting", "R", "C", "A", "C"],
    ["RHT technical sign-off", "A/R", "C", "I", "I"],
  ], [3.6, 1.3, 1.3, 1.2, 1.6], { y: 3.15, fontSize: 11 });
}

// 15. Scorecard
{
  const s = slide("How we will know the restart is working", "Reviewed monthly with leadership.");
  tbl(s, ["Measure", "Target"], [
    ["Workstreams with fact-based status and named owner", "15 of 15 by 31 Dec 2026"],
    ["Tier 1 workstreams with a PM in seat", "8 of 8 by 28 Feb 2027"],
    ["Interfaces certified at 100% parity before decommission", "100%"],
    ["Exchange uptime / Medicaid match rate during migration", "≥ 99% / ≥ 95%"],
    ["Year 2 RHT technology agreements with technical conditions", "100%"],
    ["§ 9353 uses approved", "First uses by Q2 2027"],
    ["Designated + specialized service agencies sending data", "Rising quarterly; all 12 by end 2028"],
    ["RHT tools whose data reaches MDWAS/UHDS", "All Tier A by end 2028"],
  ], [5.8, 3.2], { fontSize: 13 });
}

// 16. Risks
{
  const s = slide("Risks to the restart", "The full risk table is in Section 9 of the written roadmap.");
  tbl(s, ["Risk", "Mitigation"], [
    ["Parts of production already cut over without a parity gate", "Readiness review covers migrated interfaces retrospectively; keep rollback"],
    ["Sponsors won't release people", "One published rubric; joint decision; phased-return and custodian options"],
    ["Fewer HIE PMs return than roles", "Fill PM-D/E from outside first; custodians carry the history"],
    ["VITL resists State technical direction", "State files the APDs; SFY28 contract terms; second ingestion path"],
    ["Year 1 RHT tools can't connect", "Amend at renewal / Year 2; fund integration as CMS reporting work"],
    ["Same people counted in two plans", "One team, one budget line with the partnership roadmap"],
  ], [4.3, 4.7], { fontSize: 13 });
}

// 17. Decisions
{
  const s = slide("Decisions requested", "Close on these five. Everything else follows.");
  s.addText([
    "Confirm the scope and the Program Manager as single ADS owner for HIE, UHDS, MDWAS and RHT technical support",
    "Confirm the prioritization weights by 18 December 2026",
    "Approve the project-manager decision process; final allocation by 15 January 2027",
    "No further production interface cutovers until the readiness review passes",
    "Year 2 RHT technology agreements carry the technical conditions; uncommitted EHR, analytics and HRIS money goes through joint review",
  ].map((t, i) => ({ text: `${i + 1}.  ${t}`, options: { paraSpaceAfter: 12, breakLine: true } })),
  { x: 0.5, y: 1.1, w: 9, h: 3.9, fontFace: BF, fontSize: 18, color: INK, valign: "top", margin: 2 });
}

// 18. Verify
{
  const s = slide("Still to verify before this is final",
    "Honest about the gaps: written from outside the team's working files. Sources: Health IT-Fund report (1 Sep 2026); VITL release (21 Jul 2026); AHS Year 2 release (9 Nov 2026); State RHT agreement list; Act 68 § 10 report; book Chs. 4 and 15; internal UHDS Transition Plan v3 and program plan.");
  bullets(s, [
    "Was the migration's orientation gate held, by whom, and how many interfaces are already in production on the new platform?",
    "Was the 2026 HIE Plan update delivered in October, and what does it commit to?",
    "Current state of IAPD/OAPD filings, and CMS's view of the platform change",
    "How many HIE project managers were dispersed, to which projects, at what phase",
    "Are the analytics contract and the GMCB data platform scoped to use MDWAS?",
  ], { h: 2.9, fontSize: 15 });
  s.addText("Resolved in favor of newer sources: certification secured 11 May 2022 (not Sept 2022); Strategic Plan due 15 Jan 2028 (not Dec 2028); build match now 83.8%.",
    { x: 0.5, y: 4.1, w: 9, h: 0.8, fontFace: BF, fontSize: 12.5, italic: true, color: GREY, margin: 6, fill: { color: LIGHT } });
}

pres.writeFile({ fileName: out }).then(f => console.log("wrote", f));
