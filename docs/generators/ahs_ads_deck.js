// Presentation version of ahs_ads_partnership.js (AHS Health Reform team audience).
// Needs pptxgenjs (NODE_PATH may point at a scratch install).
// Run: NODE_PATH=<dir>/node_modules node ahs_ads_deck.js <out.pptx> <project root>
const fs = require("fs");
const path = require("path");
const pptxgen = require("pptxgenjs");

const [out, root] = process.argv.slice(2);
const VT = JSON.parse(fs.readFileSync(path.join(root, "frontend/lib/data/rht-review/vermont-year1.json"), "utf8"));
const act = k => { const a = VT.activities.find(x => x.activity.startsWith(k)); if (!a) throw new Error(k); return a; };
const M = v => "$" + (v / 1e6).toFixed(1) + "M";
const TECH = [
  ["A", "Incentivizing adoption of a shared Electronic Health Record", "Shared EHR/EMR adoption"],
  ["A", "e-Consult expansion", "Statewide e-Consult"],
  ["A", "Transformation analytics and support", "Transformation analytics"],
  ["A", "Creating a centralized tool to guide interfacility transfers", "Transfer-center / bed tool"],
  ["A", "Green Mountain Care Board health care data platform", "GMCB data platform"],
  ["A", "Support a statewide closed-loop referral system", "Closed-loop referral"],
  ["B", "Grant funds to providers to adopt telehealth technology", "Telehealth grants"],
  ["B", "Grants to providers to adopt Artificial Intelligence", "AI scribe grants"],
  ["B", "Enhancing primary care-focused data and analytics infrastructure", "Practice data & analytics"],
  ["B", "Grants to providers to adopt Remote Patient Monitoring", "Remote monitoring grants"],
].map(([tier, k, label]) => ({ tier, label, ...act(k) }));
const sum = xs => xs.reduce((s, x) => s + x.signed, 0);
const techSigned = sum(TECH), techN = TECH.reduce((s, t) => s + t.agreements, 0);
const all = VT.agreements.total, Y1 = VT.award.fy2026, Y2 = VT.award.fy2027;
const ehr = act("Incentivizing adoption"), ana = act("Transformation analytics");
const hris = VT.plannedWithoutAgreement.find(p => p.activity.startsWith("Shared Human Resources"));
const uncommitted = (ehr.planned_jan2026 - ehr.signed) + (ana.planned_jan2026 - ana.signed) + hris.planned_jan2026;

const NAVY = "1F3A5F", TEAL = "1C9C8C", GOLD = "D9A21B", INK = "222222", GREY = "5A6472", LIGHT = "EDF2F8", RED = "C8553D";
const pres = new pptxgen();
pres.layout = "LAYOUT_16x9"; // 10 x 5.625 in
pres.title = "Delivering Rural Health Transformation Together";
pres.author = "Health Transformation Review";
const HF = "Cambria", BF = "Calibri";
let num = 0;

function slide(title, notes) {
  const s = pres.addSlide();
  s.background = { color: "FFFFFF" };
  s.addShape(pres.ShapeType.rect, { x: 0, y: 0, w: 10, h: 0.08, fill: { color: TEAL }, line: { color: TEAL } });
  s.addText(title, { x: 0.5, y: 0.25, w: 9, h: 0.7, fontFace: HF, fontSize: 26, bold: true, color: NAVY, margin: 0, valign: "middle" });
  num++;
  s.addText("AHS–ADS RHT Partnership Roadmap · DRAFT for discussion", { x: 0.5, y: 5.25, w: 6, h: 0.25, fontFace: BF, fontSize: 9, color: GREY, margin: 0 });
  s.addText(String(num + 1), { x: 9.0, y: 5.25, w: 0.5, h: 0.25, fontFace: BF, fontSize: 9, color: GREY, align: "right", margin: 0 });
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
  s.addText(big, { x: x + 0.2, y: y + 0.1, w: w - 0.3, h: 0.6, fontFace: HF, fontSize: 26, bold: true, color, margin: 0 });
  s.addText(small, { x: x + 0.2, y: y + 0.7, w: w - 0.3, h: 0.6, fontFace: BF, fontSize: 11, color: INK, margin: 0, valign: "top" });
}

// 1. Title
{
  const s = pres.addSlide();
  s.background = { color: NAVY };
  s.addText("Delivering Rural Health Transformation Together", { x: 0.6, y: 1.1, w: 8.8, h: 1.4, fontFace: HF, fontSize: 36, bold: true, color: "FFFFFF", margin: 0, valign: "bottom" });
  s.addText("An AHS–ADS partnership roadmap, and the ADS resources the RHT portfolio needs", { x: 0.6, y: 2.6, w: 8.8, h: 0.8, fontFace: BF, fontSize: 18, color: "DCE6F1", margin: 0 });
  s.addShape(pres.ShapeType.rect, { x: 0.6, y: 3.6, w: 1.2, h: 0.06, fill: { color: GOLD }, line: { color: GOLD } });
  s.addText("AHS Health Reform team · DRAFT for discussion · 29 November 2026", { x: 0.6, y: 3.8, w: 8.8, h: 0.4, fontFace: BF, fontSize: 13, color: "FFFFFF", margin: 0 });
  s.addNotes("Purpose: answer one question for the Health Reform team: what ADS resources do the RHT projects need, and how should AHS and ADS work together to deploy them. The full written report carries every source.");
}

// 2. Question and answer
{
  const s = slide("The question, and the short answer",
    "Lead with the answer. The rest of the deck is the evidence and the detail behind each element of the recommendation.");
  s.addShape(pres.ShapeType.rect, { x: 0.5, y: 1.1, w: 9, h: 1.0, fill: { color: LIGHT }, line: { color: LIGHT } });
  s.addText("What ADS resources does AHS need so that RHT projects are delivered on time, connect to Vermont's health data infrastructure, and produce evidence CMS will accept?",
    { x: 0.7, y: 1.15, w: 8.6, h: 0.9, fontFace: BF, fontSize: 15, italic: true, color: NAVY, margin: 0, valign: "middle" });
  bullets(s, [
    "One program, two agencies: a signed RHT Digital Delivery Charter (an MOU, not legislation)",
    "An embedded ADS RHT team of about 11 people inside EPMO 4, sitting with Health Reform",
    "Tiered technical review with published turnaround times: fast where risk is low, thorough where it is high",
    "Standard technical conditions in every RHT technology grant",
    "One ADS owner for health data across DVHA, GMCB, DMH and VDH",
    "About $1.5M–$2.3M a year (planning estimate), roughly 1% of the Year 2 award",
  ], { y: 2.25, h: 2.9 });
}

// 3. Money
{
  const s = slide("RHT money, and how much of it is technology",
    `Year 1 ${M(Y1)}, Year 2 ${M(Y2)}. ${VT.agreements.count} agreements signed worth ${M(all)} (State list ${VT.agreements.listUpdate}). Technology here means agreements that buy, build or connect software, data pipelines or interfaces. Uncommitted = remaining planned shared-EHR and analytics money plus the HRIS line with no agreement yet.`);
  stat(s, 0.5, 1.2, 2.1, M(Y1 + Y2), `Two-year award\n(Y1 ${M(Y1)} · Y2 ${M(Y2)})`);
  stat(s, 2.8, 1.2, 2.1, M(all), `${VT.agreements.count} Year 1 agreements signed`);
  stat(s, 5.1, 1.2, 2.1, M(techSigned), `${techN} agreements in technology (${Math.round(100 * techSigned / all)}% of signed)`, TEAL);
  stat(s, 7.4, 1.2, 2.1, M(uncommitted), "Planned technology money not yet committed", GOLD);
  s.addText("The uncommitted money (the rest of the shared-EHR and analytics lines, and the shared HRIS) is the window to get the partnership right before contracts are signed.",
    { x: 0.5, y: 2.85, w: 9, h: 0.8, fontFace: BF, fontSize: 15, color: INK, margin: 0 });
  s.addText("Source: State of Vermont RHT Year 1 agreement list; CMS award notices; HTR RHT review (/rht-review/vermont).", { x: 0.5, y: 4.8, w: 9, h: 0.3, fontFace: BF, fontSize: 9, italic: true, color: GREY, margin: 0 });
}

// 4. Tiers
{
  const s = slide("Technology in the RHT portfolio: two kinds of help",
    "Tier A are statewide platforms or State contracts that must interoperate with the UHDS: they need full ADS project delivery. Tier B are grants to individual providers: ADS's lever is standard conditions in the grant, not approval of each purchase. Tier C (workforce, facilities, housing) is screened at intake for embedded IT.");
  const A = TECH.filter(t => t.tier === "A"), B = TECH.filter(t => t.tier === "B");
  tbl(s, ["Tier", "Activities (signed)", "Total", "ADS role"], [
    [{ text: "A · Shared platforms & State contracts", options: { bold: true } }, A.map(t => `${t.label} ${M(t.signed)}`).join("\n"), M(sum(A)), "ADS PM + analyst; architecture & security sign-off; UHDS integration plan before contract"],
    [{ text: "B · Provider technology grants", options: { bold: true } }, B.map(t => `${t.label} ${M(t.signed)}`).join("\n"), M(sum(B)), "Standard technical conditions in every grant; light check of each award; data feeds for outcomes"],
  ], [1.7, 3.4, 0.9, 3.0], { fontSize: 13 });
}

// 5. Why
{
  const s = slide("Why technology is the critical path",
    "Book Ch.4 §4.3.10 and Ch.15 §15.8: every RHT tool is a point solution until it connects to the same patient identity, clinical record and claims data. That data is also the evidence for CMS, which scores each year partly on implementation progress.");
  bullets(s, [
    "Transfer-center tool: needs a matched patient across facilities in real time (master patient index + ADT)",
    "e-Consult: useful only if the answer lands in the patient's longitudinal record (FHIR + clinical repository)",
    "Remote monitoring & mobile health: data must be matched and merged with claims to show admissions fell",
    "Shared EHR: must meet the FHIR/USCDI standards the UHDS enforces, or it cannot connect",
    "Analytics: meant to sit on the integrated UHDS data; scoped apart, Vermont pays twice",
  ], { h: 2.8, fontSize: 14 });
  s.addShape(pres.ShapeType.rect, { x: 0.5, y: 4.0, w: 9, h: 0.95, fill: { color: NAVY }, line: { color: NAVY } });
  s.addText("Capital arriving ahead of the data capability meant to carry it does not buy transformation. It buys disconnected purchases.",
    { x: 0.7, y: 4.0, w: 8.6, h: 0.95, fontFace: HF, fontSize: 15, bold: true, color: "FFFFFF", margin: 0, valign: "middle" });
}

// 6. What ADS brings
{
  const s = slide("What ADS already brings",
    "Sources: ADS EPMO Annual Report FY26 and 2026 Annual Report (21 Jan 2026); One ADS vision (JITOC, 2 Dec 2025).");
  bullets(s, [
    "A dedicated AHS portfolio (EPMO 4); Human Services is 58% of the $740.8M of IT activity the EPMO reports",
    "RHT experience from day one: the EPMO ran the State's RHT application project with Manatt (closed June 2025)",
    "Enterprise Architecture Office, Business Transformation Office, security operations, IT procurement, data and AI governance",
    "The ADS–AHS HIE team delivered CMS Outcomes-Based Certification and kept the exchange up through COVID-19 and the 2020 ransomware attack",
    "MDWAS ($63.5M) live since January 2026: the backbone of the Unified Health Data Space",
  ]);
}

// 7. Legal frame
{
  const s = slide("The law already settles who is involved",
    "Quote the statute, not opinion. Key nuance: ADS's reach is State government IT; for provider subgrants the lever is the grant agreement.");
  tbl(s, ["Statute", "What it says", "What it means for RHT"], [
    ["3 V.S.A. § 3302(b)", "The ADS Secretary (State CIO) approves State IT contracts and procurement and supervises all IT employees and contractors in State government", "State-procured RHT systems go through ADS"],
    ["3 V.S.A. § 3301", "\"IT activities\" include collecting, storing or transmitting electronic data and buying software and services", "An e-Consult, referral or analytics contract is IT, whatever the form calls it"],
    ["3 V.S.A. § 3303(d)", "Independent expert review for new IT projects of $1M or more; CIO may waive in writing if duplicative", "Plan reviews into Tier A schedules; use waivers where another review covers it"],
    ["3 V.S.A. § 3303(e)", "Monthly public inventory of EPMO projects with on-time / on-budget indicators", "Free, public RHT progress reporting"],
  ], [1.6, 4.2, 3.2], { fontSize: 13.5 });
}

// 8. What is not working
{
  const s = slide("Where the partnership is not working",
    "Balanced on purpose: each side has a fair complaint. AHS's RHT staffing (JFC, July 2026): 23 positions, none IT, architecture or security. ADS has been experienced as slow and not fluent in program goals; State Auditor 2023 found cost increases and delays on selected ADS projects. Health data team now split across two One ADS portfolios. HIE platform migration contract signed 30 June 2026 with 100+ interfaces.");
  tbl(s, ["Issue", "What is happening", "Risk"], [
    ["Two delivery tracks", "AHS runs RHT with its own staff (23 positions, none IT/architecture/security), largely outside ADS project management", "Software and interfaces contracted without architecture or security review"],
    ["\"Not technical\"", "Some RHT solutions classed as outside ADS's purview", "Tools that miss FHIR/USCDI or security, or cannot connect to the UHDS"],
    ["ADS seen as slow", "Long-standing complaint; ADS not fluent in clinical and program goals", "Review gets routed around; the fix must make ADS faster, not add a gate"],
    ["Health data team split", "Former HIE team spread across two ADS portfolios", "Two ADS contacts for one program"],
    ["HIE platform migration", "New clinical data platform vendor; 100+ interfaces to move", "RHT tools depend on that same platform"],
  ], [1.7, 4.0, 3.3], { fontSize: 12.5 });
}

// 9. Resource ask
{
  const s = slide("The ADS resource ask: an embedded team of about 11",
    "Cost: 10.5–11.5 FTE at an assumed fully loaded $140K–$200K = about $1.5M–$2.3M a year. Planning assumption only; replace with ADS rates. Funding: Year 1 admin cost was $4.1M against a 10% cap of $19.5M ($15.4M headroom); the shared-EMR line already budgets $700K personnel for IT, cybersecurity and PM. Confirm allowability with the CMS project officer.");
  tbl(s, ["Role", "FTE", "For RHT"], [
    ["RHT IT Portfolio Lead (EPMO 4)", "1", "Single front door; co-chairs the delivery board; sits with Health Reform"],
    ["Project managers (health IT)", "3", "Shared EHR · transfer tool + e-Consult · referral, HRIS, GMCB data platform"],
    ["Business analysts", "2", "Requirements; standard grant conditions; Tier B checks; deliverable acceptance"],
    ["Health interoperability architect", "1", "RHT reference architecture to the UHDS (MPI, ADT, FHIR)"],
    ["Security architect / analyst", "1", "NIST 800-53-based vendor reviews; Part 2 and HIPAA controls"],
    ["Data / integration engineers", "1.5–2", "Land RHT tool data in MDWAS/UHDS; CMS outcome data"],
    ["IT procurement & contracts", "0.5–1", "Standard IT terms; fast CIO approvals; independent-review management"],
    ["Data & AI governance", "0.5", "Data-sharing agreements; AI-scribe and AI conditions"],
    [{ text: "Total · cost", options: { bold: true } }, { text: "10.5–11.5", options: { bold: true } }, { text: "≈ $1.5M–$2.3M a year (planning estimate) · about 1% of the Year 2 award", options: { bold: true } }],
  ], [3.0, 0.9, 5.1], { fontSize: 12.5 });
}

// 10. Operating model
{
  const s = slide("How the work flows: joint intake, three tiers",
    "Turnaround times are proposals for the charter. They are what makes review a service AHS can plan around. Standard conditions are written once by ADS with AHS and attached to every grant.");
  tbl(s, ["Tier", "ADS role", "Turnaround (proposed)"], [
    ["A · platforms & State contracts", "PM + analyst; architecture & security sign-off; UHDS integration plan before contract", "≤ 15 business days for a decision"],
    ["B · provider grants", "Standard technical conditions; analyst check of each award", "≤ 5 business days per award"],
    ["C · everything else", "Screen for embedded IT or data", "≤ 5 business days"],
  ], [2.4, 4.4, 2.2], { fontSize: 13 });
  s.addText("Standard conditions: FHIR R4 / USCDI · VHIE connection and ADT · matchable identifiers · NIST-based security or SOC 2 · 42 CFR Part 2 · data portability, no vendor lock on data · outcome data for CMS · AI bias testing (45 CFR § 92.210), patient notice, vendor accountability",
    { x: 0.5, y: 3.4, w: 9, h: 1.4, fontFace: BF, fontSize: 13, color: INK, margin: 6, fill: { color: LIGHT } });
}

// 11. Governance
{
  const s = slide("Governance: a charter, not a statute",
    "Board: AHS Health Reform director (chair), ADS RHT portfolio lead (co-chair), DVHA HIE lead, GMCB data representative, Tier A business owners. Escalation to both Secretaries within 10 business days. Anything touching UHDS data use goes to the HIE Steering Committee. One ADS health data owner: three options in the internal transition plan (consolidate under Administration & Operations around MDWAS; a UHDS integration office across portfolios; or a single reconstituted team).");
  bullets(s, [
    "RHT Digital Delivery Board every two weeks: intake decisions, integrated schedule, risks, scorecard",
    "Escalation to the AHS and ADS Secretaries together within 10 business days",
    "One ADS owner for health data across DVHA, GMCB, DMH and VDH",
  ], { h: 1.5, fontSize: 14 });
  tbl(s, ["Decision", "AHS Health Reform", "ADS", "DVHA"], [
    ["RHT funding and CMS reporting", "A/R", "C", "C"],
    ["Tier classification", "A (joint)", "A (joint)", "C"],
    ["Business requirements and acceptance", "A/R", "C", "C"],
    ["Architecture, security, interoperability sign-off", "C", "A/R", "C"],
    ["Tier A project management", "C", "A/R", "I"],
    ["RHT tool data into MDWAS/UHDS", "C", "R", "A"],
  ], [4.2, 1.8, 1.5, 1.5], { y: 2.65, fontSize: 12.5 });
}

// 12. Roadmap
{
  const s = slide("Roadmap",
    "Anchors: § 9353 integration may begin 1 Jan 2027 on a Steering Committee vote; FY2028 hospital budgets from Oct 2027; Statewide Strategic Plan due 15 Jan 2028; RHT funds must be spent by 30 Sept 2032 (CMS).");
  const phases = [
    ["0 · Agree", "Dec 2026 – Jan 2027", "Charter signed · ADS RHT lead and health data owner named · joint classification of all activities · standard conditions v1 · joint review of uncommitted EHR, analytics, HRIS money"],
    ["1 · Stand up", "Feb – Jun 2027", "Embedded team in place · RHT reference architecture · ADS PM on all Tier A · HIE migration go/no-go with ADS sign-off · Year 2 budget shows ADS costs"],
    ["2 · Deliver & connect", "Jul 2027 – Jun 2028", "Tiered delivery · RHT tool data flowing to MDWAS/UHDS · CMS evidence from systems · feeds FY2028 budgets and the Jan 2028 Strategic Plan"],
    ["3 · Sustain", "FY2029 +", "Contracted to permanent staff · agree who operates each tool after RHT ends (funds spent by Sept 2032)"],
  ];
  phases.forEach(([h, when, body], i) => {
    const x = 0.5 + i * 2.28;
    s.addShape(pres.ShapeType.rect, { x, y: 1.15, w: 2.18, h: 0.75, fill: { color: [NAVY, TEAL, GOLD, GREY][i] }, line: { color: "FFFFFF" } });
    s.addText([{ text: h, options: { bold: true, breakLine: true } }, { text: when, options: { fontSize: 11 } }], { x, y: 1.15, w: 2.18, h: 0.75, fontFace: BF, fontSize: 14, color: "FFFFFF", align: "center", valign: "middle", margin: 2 });
    s.addText(body, { x, y: 2.0, w: 2.18, h: 3.0, fontFace: BF, fontSize: 11.5, color: INK, valign: "top", margin: 4, fill: { color: LIGHT } });
  });
}

// 13. Scorecard
{
  const s = slide("How we will know it is working", "Reviewed at every board meeting. Targets are proposals for the charter.");
  tbl(s, ["Measure", "Target (proposed)"], [
    ["Median days to ADS architecture/security decision (Tier A)", "≤ 15 business days"],
    ["Tier A activities with an ADS project manager", "100% by April 2027"],
    ["New Tier B grants carrying standard conditions", "100% from February 2027"],
    ["RHT tools whose data reaches MDWAS/UHDS", "Rising quarterly; all Tier A by end of 2028"],
    ["Tier A on time and on budget (§ 3303(e) inventory)", "Reported monthly"],
    ["CMS annual-report data drawn from systems, not by hand", "From the Year 2 report"],
  ], [5.6, 3.4], { fontSize: 16 });
}

// 14. Decisions
{
  const s = slide("Decisions for the Health Reform team", "Close on these six. Everything else follows from them.");
  s.addText([
    "Endorse one joint RHT delivery program with ADS under a signed charter by January 2027",
    "Agree the three-tier classification; every Tier A activity gets an ADS PM plus architecture and security review",
    "Ask ADS to name one RHT portfolio lead and one owner for health data",
    "Fund the embedded ADS team for Years 2–3; show the costs in the Year 2 budget",
    "Put the uncommitted shared-EHR, analytics and HRIS money through joint review first",
    "Adopt the partnership scorecard and review it at every board",
  ].map((t, i) => ({ text: `${i + 1}.  ${t}`, options: { paraSpaceAfter: 10, breakLine: true } })),
  { x: 0.5, y: 1.1, w: 9, h: 3.9, fontFace: BF, fontSize: 18, color: INK, valign: "top", margin: 2 });
}

pres.writeFile({ fileName: out }).then(f => console.log("wrote", f));
