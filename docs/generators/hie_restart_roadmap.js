// HIE program restart roadmap: HIE + UHDS + MDWAS + support for the RHT portfolio,
// after months of inactivity, with a prioritization process for which dispersed HIE
// project managers return. RHT figures are read from the website's own data file.
// Run from docs/generators: node hie_restart_roadmap.js <out.docx> <project root>
const fs = require("fs");
const path = require("path");
const { P, H1, H2, H3, B, table, box, gap, build, OK_FILL, WARN_FILL, NOTE_FILL } = require("./docstyle.js");
const { Paragraph, TextRun } = require("./node_modules/docx");

const [out, root] = process.argv.slice(2);
const VT = JSON.parse(fs.readFileSync(path.join(root, "frontend/lib/data/rht-review/vermont-year1.json"), "utf8"));
const act = name => {
  const a = VT.activities.find(x => x.activity.startsWith(name));
  if (!a) throw new Error("activity not found: " + name);
  return a;
};
const M = v => "$" + (v / 1e6).toFixed(2) + "M";
const DATE = "30 November 2026";

const ehr = act("Incentivizing adoption of a shared Electronic Health Record");
const ana = act("Transformation analytics and support");
const xfer = act("Creating a centralized tool to guide interfacility transfers");
const econ = act("e-Consult expansion");
const clr = act("Support a statewide closed-loop referral system");
const gmcb = act("Green Mountain Care Board health care data platform");
const tierB = ["Grant funds to providers to adopt telehealth technology", "Grants to providers to adopt Artificial Intelligence",
  "Enhancing primary care-focused data and analytics infrastructure", "Grants to providers to adopt Remote Patient Monitoring"].map(act);
const tierBsigned = tierB.reduce((s, a) => s + a.signed, 0), tierBn = tierB.reduce((s, a) => s + a.agreements, 0);
const hris = VT.plannedWithoutAgreement.find(p => p.activity.startsWith("Shared Human Resources"));
const uncommitted = (ehr.planned_jan2026 - ehr.signed) + (ana.planned_jan2026 - ana.signed) + hris.planned_jan2026;

// ---------------- Workstreams and the prioritization rubric ----------------
// criteria: deadline exposure, federal funding at risk, dependency position (gate for others),
// AHS stated priority, window still open. Weights are a proposal for AHS to confirm.
const WEIGHTS = [0.25, 0.25, 0.25, 0.15, 0.10];
const WS = [
  ["W1", "HIE platform migration oversight (MedicaSoft to Outcome Healthcare)", [5, 5, 5, 4, 5], "PM-A"],
  ["W2", "Federal compliance: Outcomes-Based Certification, IAPD/OAPD updates, CMS reporting", [4, 5, 4, 3, 3], "PM-B"],
  ["W3", "VITL contract technical oversight and the SFY28 contract", [3, 4, 3, 3, 4], "PM-A"],
  ["W4", "MDWAS operations and the second, State-controlled ingestion path", [3, 4, 5, 4, 3], "PM-B"],
  ["W5", "UHDS integration under 18 V.S.A. § 9353: first approved uses, Steering Committee vote, data governance", [5, 3, 5, 5, 5], "PM-C"],
  ["W6", "RHT shared EHR program (technical lead and UHDS fit)", [4, 4, 4, 4, 5], "PM-D"],
  ["W7", "RHT transfer tool, e-Consult and closed-loop referral: connection to the patient index, ADT and the record", [4, 4, 4, 4, 4], "PM-D"],
  ["W8", "RHT analytics and the GMCB data platform: one claims answer, built on MDWAS", [4, 3, 4, 5, 5], "PM-E"],
  ["W9", "Standard technical conditions for RHT technology grants (Year 2 agreements)", [4, 4, 2, 3, 5], "PM-E"],
  ["W10", "Behavioral-health connectivity (designated and specialized service agencies), MDAAP successor, 42 CFR Part 2", [3, 3, 4, 4, 3], "PM-F"],
  ["W11", "VDH registries: native UHDS integration (VDH–VHIE Phase 2)", [2, 2, 3, 3, 2], "PM-F"],
  ["W12", "Social-needs (SDOH/HRSN) data integration", [2, 2, 4, 4, 2], "PM-C"],
  ["W13", "Medicare and statewide clinical data phase (2028–2029): data use agreements, design", [2, 2, 4, 4, 2], "PM-C"],
  ["W14", "Security, disaster recovery and concentration risk before cutover", [4, 4, 4, 3, 4], "PM-A"],
  ["W15", "Technical input to the annual HIE Plan update and legislative reports", [3, 2, 2, 3, 2], "Program Manager"],
].map(([id, name, s, lead]) => ({ id, name, s, lead, score: s.reduce((t, v, i) => t + v * WEIGHTS[i], 0) }));
WS.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id, undefined, { numeric: true }));
const tierOf = w => w.score >= 3.85 ? 1 : w.score >= 3.0 ? 2 : 3;
const T1 = WS.filter(w => tierOf(w) === 1), T2 = WS.filter(w => tierOf(w) === 2), T3 = WS.filter(w => tierOf(w) === 3);
const ids = xs => xs.map(w => w.id).join(", ");
if (T1.length !== 8) console.warn("NOTE: tier 1 count changed:", T1.length);

const C = [];
const add = (...xs) => C.push(...xs);

// ---------------- Title block ----------------
add(
  new Paragraph({ spacing: { before: 600, after: 120 }, children: [new TextRun({ text: "Restarting the HIE Program", size: 44, bold: true, color: "1F3A5F", font: "Arial" })] }),
  new Paragraph({ spacing: { after: 240 }, children: [new TextRun({ text: "A practical roadmap for the HIE, the Unified Health Data Space, MDWAS and technical support to the Rural Health Transformation portfolio, including how to decide which project managers return", size: 28, color: "1F3A5F", font: "Arial" })] }),
  P("**Prepared for:** ADS leadership, the AHS Health Reform team and DVHA, from the HIE Program Manager"),
  P(`**Status:** DRAFT for discussion · ${DATE}`),
  P("**Basis:** the VHIE-to-UHDS Transition Plan (final v3, July 2026) and the UHDS program plan; the AHS–ADS RHT Partnership Roadmap (29 November 2026); the Health IT-Fund annual report (1 September 2026); VITL's migration announcement (21 July 2026); AHS's Year 2 RHT release (9 November 2026); the State's RHT Year 1 agreement list; and the Health Transformation Review analysis of the Technology pillar (Chapter 4) and of transformation as portfolio management (Chapter 15). Sources are in Appendix D; internal material is marked."),
  gap(),
  box("The question this paper answers", [
    "The HIE team is back in one ADS portfolio under its original Program Manager, with a wider remit: the HIE, the UHDS, MDWAS, and technical support to the RHT projects. Its project managers were dispersed to other work. How does the program restart in practice, recover the ground lost during the months without a team, and decide fairly which project managers come back and which stay where they are?",
  ]),
);

// ---------------- 1. Executive summary ----------------
add(H1("1. Executive summary"));
add(P("While the team was dispersed, the work did not stop. It went on without a technical owner. Since the summer, four things have moved without one:"));
[
  "**The HIE platform migration.** VITL signed with Outcome Healthcare on 30 June 2026 and plans to finish the move \"during Spring 2027\". The transition plan called for a four-month orientation phase with an ADS-led go/no-go gate before any production data moved. That gate fell inside the months the team was dispersed.",
  `**RHT money.** The State has signed ${VT.agreements.count} Year 1 agreements worth ${M(VT.agreements.total)}, including ${M(ehr.signed + econ.signed + xfer.signed + clr.signed + ana.signed + gmcb.signed)} for shared platforms (shared EHR, e-Consult, transfer tool, closed-loop referral, analytics, the GMCB data platform) and ${M(tierBsigned)} in ${tierBn} provider technology grants, mostly without ADS technical review. Year 2 (${M(VT.award.fy2027)}) was awarded on 9 November and its agreements are being written now.`,
  "**The integration clock.** Under 18 V.S.A. § 9353, integration of clinical, claims and social data may begin on 1 January 2027, on a majority vote of all HIE Steering Committee members. No approved first uses have been prepared for that vote.",
  "**Connectivity.** MDAAP, the program that paid behavioral-health and home-based providers to connect, ended in late 2025 with no funded successor.",
].forEach(t => add(B(t)));
add(P("The constraint is delivery capacity, not money. The HIT Fund sunset has been extended to 1 July 2031 (Act 164 of 2026), its balance is about $10.3M after a correction DVHA is posting, and federal match for HIE work is 83.8% for design and build and 75% for operations. RHT carries a further " + M(uncommitted) + " of planned technology money not yet committed. What is missing is the team to direct it."));
add(box("Recommendation in one paragraph", [
  "Restart in four phases: **Reset** (December 2026), **Stabilize** (January–March 2027), **Recover and connect** (April–December 2027) and **Scale** (2028 onward). In the first 30 days, re-baseline every workstream from facts rather than from the July plan, and get ADS into the two decisions that are closing now: the migration cutover gate and the Year 2 RHT agreements. Rank the program's 15 workstreams with a published, weighted rubric that follows AHS's priorities. Eight rank as Tier 1 and need a named lead by January 2027. Group them into **five project-manager roles now and a sixth by mid-2027**. Then decide which dispersed project managers return with the **same rubric applied to their current projects**, so that \"return\" and \"stay\" are compared on one scale. Returning HIE project managers go first to the roles where their institutional knowledge cannot be replaced (the migration, federal compliance, integration governance, behavioral health). New hires or contracted staff take the RHT-facing roles, which need UHDS architecture more than HIE history.",
], OK_FILL));
add(H3("Decisions requested"));
[
  "Confirm the program's scope (Section 2) and the Program Manager as single ADS owner for HIE, UHDS, MDWAS and RHT technical support.",
  "Confirm the prioritization weights (Section 4) by 18 December 2026; the Program Manager applies them.",
  "Approve the project-manager decision process (Section 5), with final allocation agreed by 15 January 2027 and transitions starting in January.",
  "Direct that no further HIE interfaces move to the new platform in production until the compressed readiness review (Section 6, Phase 1) has passed.",
  "Direct that Year 2 RHT technology agreements carry the standard technical conditions, and that the uncommitted shared-EHR, analytics and HRIS money goes through joint AHS–ADS review before it is committed.",
].forEach(t => add(B(t)));

// ---------------- 2. Scope ----------------
add(H1("2. What the restarted program owns"));
add(P("The remit is wider than the original HIE team's. It is one architecture with four parts, and the program should be run that way: one backlog, one schedule, one risk register."));
add(table(["Part", "What the program is accountable for", "Who else holds authority"], [
  ["**HIE (VHIE)**", "Technical oversight of VITL's operation and of the platform migration; interface inventory and parity certification; security and disaster recovery; technical input to the VITL contracts (SFY27: $6.99M operations and $4.99M design and build).", "DVHA administers the VITL contract and the HIT Plan (Act 62 of 2025); VITL operates the exchange (18 V.S.A. § 9352)."],
  ["**UHDS**", "Architecture and delivery of integrated clinical, claims, social and behavioral-health data; preparation of uses for HIE Steering Committee approval under § 9353; data governance support.", "AHS develops the UHDS (Act 68 § 10); the Steering Committee approves uses; the Data Governance Council and its domain teams set rules."],
  ["**MDWAS**", "ADS-side operations and enhancements of the Medicaid data warehouse (live January 2026), its FHIR repository, and its growth into a second, State-controlled ingestion path for clinical data.", "DVHA owns the Medicaid business; Deloitte is the vendor."],
  ["**RHT technical support**", "Technical lead for the shared platforms (Tier A in the partnership roadmap) and standard conditions for provider technology grants (Tier B); getting RHT tool data into MDWAS/UHDS for CMS reporting.", "AHS Health Reform owns RHT funding and outcomes; the Secretary of Digital Services approves State IT contracts (3 V.S.A. § 3302(b))."],
], [16, 50, 34]));
add(P("Two neighbors are in scope as integration partners: **VDH**'s registries and **DMH**'s designated agency network. GMCB's claims work (VHCURES and its RHT-funded data platform) is a coordination item. The program's job there is to keep Vermont from building a second claims answer beside MDWAS, not to run GMCB's project."));
add(P("**Relationship to the AHS–ADS partnership roadmap.** That paper proposes an embedded ADS team for RHT. The RHT-facing roles in this roadmap (PM-D and PM-E in Section 5) are that team's project managers. The two documents describe one team, not two, and its cost should be counted once."));

// ---------------- 3. Lost ground ----------------
add(H1("3. Where the program stands: the lost-ground ledger"));
add(P("The July plans set dates that assumed a working team. The table compares each with what is known today. Items marked **verify** could not be confirmed from outside. The first job of the restart is to replace every one of them with a fact."));
add(table(["Item", "Planned", "Where it stands (30 Nov 2026)", "Ground lost"], [
  ["Platform migration orientation and go/no-go gate (NIST 800-53 accreditation, interface crosswalk, parity test suite)", "Months 1–4 after the 30 June 2026 contract, led by ADS-HIE", "VITL targets completion in Spring 2027. Whether the gate was held, and by whom: **verify**", "High: the one control that protects Outcomes-Based Certification during cutover"],
  ["FHIR R4 APIs", "Q3 2026 (program plan); stalled at VITL in 2025", "Folded into the new platform; arrives with the migration in Spring 2027 at the earliest", "About 9 months"],
  ["2026 HIE Plan update", "By October 2026 (DVHA with the Steering Committee)", "Delivery and technical content: **verify**", "Unknown"],
  ["First approved uses for UHDS integration", "Ready for a vote once integration is permitted on 1 January 2027", "None prepared", "On the critical path now"],
  [`RHT technology agreements (${M(ehr.signed + econ.signed + xfer.signed + clr.signed + ana.signed + gmcb.signed + tierBsigned)} signed)`, "ADS technical sign-off on data and interoperability procurements", "Signed largely without ADS review; Year 2 agreements in drafting", "Recoverable through Year 2 terms and amendments"],
  ["Behavioral-health connectivity", "Permanent successor to MDAAP; all designated agencies contributing data", "MDAAP ended late 2025; in February 2025 the designated agencies contributed no data to the exchange", "About 12 months"],
  ["Medicare and statewide clinical data", "2026–2028 in the July plan, driven by AHEAD", "AHS's January 2026 plan puts it at 2028–2029; Vermont withdrew from AHEAD in July 2026, so the reason is now global-budget and price monitoring", "Re-based, not lost: needs a new rationale and funding"],
  ["Advanced analytics layer", "Scoped on top of the UHDS", `McKinsey contract ${M(ana.signed)} of ${M(ana.planned_jan2026)} planned; GMCB data platform MOU ${M(gmcb.signed)}; alignment with MDWAS: **verify**`, "Risk of paying twice for the same answers"],
  ["Disaster recovery for a statewide data asset", "Tested failover drill and statewide-scale cyber cover before cutover", "**Verify**", "Must close before Spring 2027 cutover"],
], [26, 22, 32, 20]));
add(P("Two things follow. First, the ground that matters most is not lost yet: the migration has not finished cutover, Year 2 agreements are not signed, and the § 9353 vote has not happened. The restart is timed to catch all three. Second, some \"lost ground\" is really a re-baseline. With AHEAD withdrawn and the Statewide Strategic Plan due **15 January 2028**, several dates in the July plan should be reset, not chased."));

// ---------------- 4. Prioritization ----------------
add(H1("4. Prioritizing the work by AHS's priorities"));
add(P("The program has more workstreams than people, and it will for at least a year. The order should come from AHS's priorities, stated so anyone can check the result. Five criteria do that, each scored 1 to 5:"));
add(table(["Criterion", "Weight", "What scores 5", "Grounding in AHS priorities"], [
  ["**Deadline exposure**", "25%", "A fixed statutory, federal or contract date inside 6 months", "Act 68 timetable; Strategic Plan 15 Jan 2028; FY2028 hospital budgets from Oct 2027"],
  ["**Federal funding at risk**", "25%", "Failure puts enhanced Medicaid match or RHT scoring at risk", "Outcomes-Based Certification; CMS scores each RHT year partly on implementation progress"],
  ["**Dependency position**", "25%", "Other components cannot be measured or delivered until it is done", "Book Ch. 15 sequencing test: unified data is the gate for payment reform"],
  ["**AHS stated priority**", "15%", "Named in AHS's reform plans and RHT initiatives", "Act 167/68 transformation; RHT's five initiatives"],
  ["**Window still open**", "10%", "A decision can still be shaped now and will not be later", "Uncommitted RHT money; Year 2 agreements; pre-cutover"],
], [20, 10, 34, 36]));
add(P("The weights are a proposal. AHS should confirm or change them before they are applied. The scoring below is the Program Manager's provisional one, for challenge."));
add(table(["#", "Workstream", "Date", "Fund", "Gate", "AHS", "Window", "Score", "Tier"],
  WS.map(w => [w.id, w.name, ...w.s.map(String), w.score.toFixed(2), String(tierOf(w))]),
  [8, 35, 8, 8, 8, 8, 10, 9, 6]));
add(P("Date = deadline exposure; Fund = federal funding at risk; Gate = dependency position; AHS = AHS stated priority; Window = window still open. Score = weighted sum of the five criteria. Tier 1 ≥ 3.85: needs a named lead by January 2027. Tier 2, 3.00–3.84: staffed by mid-2027 or bundled with a Tier 1 lead. Tier 3, below 3.00: held by the Program Manager as planning only, and re-scored quarterly.", { run: { size: 17, italics: true } }));
add(box("How to read the result", [
  `**Tier 1 (${ids(T1)}):** the migration, integration governance, federal compliance and MDWAS, the RHT shared platforms and analytics, and disaster recovery. Each is either on a near-term gate or is the gate for something else.`,
  `**Tier 2 (${ids(T2)}):** grant conditions score high on window but low on dependency, so they are bundled with the RHT analytics lead rather than given their own manager. VITL contract oversight rides with the migration lead. Behavioral-health connectivity gets its own lead by mid-2027.`,
  `**Tier 3 (${ids(T3)}):** important, but either correctly waiting behind a gate (Medicare, social-needs data) or periodic (plan input). Correctly waiting is not the same as late.`,
]));

// ---------------- 5. PM decision ----------------
add(H1("5. Deciding which project managers return"));
add(H2("5.1 The roles to fill"));
add(P("The Tier 1 and Tier 2 workstreams group into six project-manager roles. Each role also has a **knowledge criticality**: how much the work depends on HIE history that cannot be learned quickly, such as interfaces, the VITL relationship, CMS filings and consent history."));
add(table(["Role", "Workstreams", "Knowledge criticality", "Needed", "Best filled by"], [
  ["**PM-A Platform migration and VITL**", "W1, W14, W3", "Very high: 100+ interfaces, parity, VITL relationship", "Jan 2027", "Returning HIE PM"],
  ["**PM-B MDWAS and federal compliance**", "W2, W4", "High: APD history, certification criteria, Deloitte", "Jan 2027", "Returning HIE PM"],
  ["**PM-C UHDS integration and data governance**", "W5, then W12, W13", "High: Steering Committee, consent, Part 2 framework", "Jan 2027", "Returning HIE PM"],
  ["**PM-D RHT shared platforms**", "W6, W7", "Medium: needs UHDS architecture more than HIE history", "Feb 2027", "New hire or contract PM, paired with the architect"],
  ["**PM-E RHT analytics, claims alignment, grant conditions**", "W8, W9", "Low to medium", "Feb 2027", "New hire, contract PM or business analyst lead"],
  ["**PM-F Behavioral and public health connectivity**", "W10, W11", "Medium to high: MDAAP, designated agencies, VDH feeds", "By Jun 2027", "Returning HIE PM if available"],
], [24, 17, 25, 10, 24]));
add(P("If fewer HIE project managers return than there are roles, fill PM-D and PM-E first from outside, because their work depends least on history. Never fill PM-A from outside while a returning HIE project manager is available."));

add(H2("5.2 The decision process"));
add(P("The aim is to compare \"return\" and \"stay\" on one scale, so the decision serves AHS's priorities rather than whichever manager asks first. Each project manager's current project is scored with the same five-criterion rubric as the HIE workstreams, with that project's sponsor."));
add(table(["Step", "When", "What happens", "Who"], [
  ["**1. Inventory**", "1–12 Dec 2026", "For each dispersed HIE project manager: current project and its phase, HIE workstreams they know, certifications, a backfill option for their current role, and their own preference, from a one-to-one conversation.", "Program Manager"],
  ["**2. Score both sides**", "8–18 Dec", "Score each current project on the rubric with its sponsor. Score each person's fit to each open role (1–5) and multiply by that role's knowledge criticality to get a need score out of 25.", "Program Manager with each ADS portfolio director"],
  ["**3. Apply the rules**", "By 22 Dec", "Apply the decision rules below and draft an allocation with a one-line rationale per person.", "Program Manager"],
  ["**4. Decide**", "By 15 Jan 2027", "Joint decision meeting. Disagreements are settled on the published scores, not on rank.", "ADS Secretary or designee, AHS Health Reform director, DVHA"],
  ["**5. Transition**", "From mid-Jan 2027", "Notify individuals first, then sponsors. Each person leaving a project gets a written handover plan and agreed end date. HR and labor-agreement steps are confirmed with ADS HR before notice.", "Program Manager and receiving and releasing directors"],
], [16, 13, 49, 22]));
add(H3("Decision rules"));
add(table(["Outcome", "When it applies", "Terms"], [
  ["**Return full-time**", "Need score ≥ 16, the HIE role's workstream outranks the current project, and the current role can be backfilled within 60 days", "Starts within 30 days of decision"],
  ["**Phased return**", "Need score ≥ 16, but the current project is in a critical phase (go-live, audit, award) within 90 days", "50% from January, 100% within 90 days; no more than two people on this path at once"],
  ["**Stay, named knowledge custodian**", "Need score 9–15, or the current project outranks the HIE role", "Up to 10% time for 6 months, named workstreams, defined handover outputs (interface notes, decision logs, contacts), then released"],
  ["**Stay**", "Need score below 9", "No HIE role; included in program communications"],
], [22, 48, 30]));
add(P("**Tie-breaks**, in order: the higher-tier workstream wins; then the person's preference; then continuity with a vendor or partner relationship. **Two guardrails:** no project manager is pulled from a project within 60 days of its go-live unless the receiving workstream is Tier 1 and no one else can do it; and the program does not stretch one project manager across two Tier 1 roles to avoid hiring."));
add(H3("Inventory sheet (one row per person)"));
add(table(["Person", "Current project and phase", "Project score", "Best-fit role", "Fit (1–5)", "Need (/25)", "Backfill in 60 days?", "Preference", "Proposed outcome"], [
  ["", "", "", "", "", "", "", "", ""], ["", "", "", "", "", "", "", "", ""], ["", "", "", "", "", "", "", "", ""],
], [11, 16, 9, 11, 8, 9, 12, 11, 13]));

add(H2("5.3 The rest of the team"));
add(P("Project managers alone will not deliver the program. The partnership roadmap sizes the technical roles the RHT work needs: an interoperability architect, a security architect, business analysts, data and integration engineers, and a procurement specialist. HIE-specific work adds a data steward for each source (claims, clinical, social, behavioral) and privacy and legal support to take each proposed use to the Steering Committee in writing (book Ch. 15, § 15.8.5). Build work can be contracted through staff augmentation, with permanent staff learning alongside. Ownership cannot be contracted."));

// ---------------- 6. Roadmap ----------------
add(H1("6. The restart roadmap"));
add(H2("Phase 0 — Reset (December 2026)"));
[
  "**Announce the restart and a single front door.** One message from ADS and AHS to VITL, Outcome Healthcare, Deloitte, DVHA, AHS Health Reform, GMCB, VDH and DMH: who owns what, from when, and where requests go.",
  "**Thirty-day fact base.** One page per workstream: last decision, current de facto owner, contract dates, open decisions, risks. Collected from VITL, Outcome Healthcare, Deloitte, DVHA and Health Reform. Every **verify** in Section 3 is answered here.",
  "**Migration stop-check.** Ask VITL and Outcome Healthcare for the interface inventory, parity results to date, security accreditation status and the cutover calendar. Ask for a pause on further production cutovers until the readiness review in Phase 1.",
  "**Year 2 RHT window.** With AHS Health Reform, put the standard technical conditions into Year 2 technology agreements before they are signed, and list the Year 1 Tier A agreements to amend at renewal.",
  "**Prioritization and staffing.** Run Sections 4 and 5: weights confirmed, workstreams scored, inventory done, allocation drafted.",
].forEach(t => add(B(t)));
add(H2("Phase 1 — Stabilize (January–March 2027)"));
[
  "**Compressed migration readiness review (3 weeks).** The go/no-go the orientation phase should have ended with: NIST 800-53 accreditation, a representative interface sample tested against the parity suite, MPI and terminology integration confirmed, rollback plan, and a disaster-recovery test. ADS holds standing authority to halt. Interfaces then cut over in stages, each certified for 100% parity before its legacy side is turned off.",
  "**Federal compliance.** Bring the IAPD/OAPD filings and certification reporting current. Confirm with DVHA that CMS has been told of the platform change and what re-certification it requires.",
  "**§ 9353 first uses.** Prepare written packages, each with a privacy assessment, for the first Steering Committee vote. Order them by reform priority: hospital price and global-budget monitoring, quality measurement (the hybrid measures that today need chart abstraction), behavioral-health integration, and outcome measurement for RHT.",
  "**RHT intake.** Classify every Year 1 and Year 2 activity jointly into Tiers A, B and C. Assign PM-D to the shared EHR and the transfer, e-Consult and referral tools. Run the uncommitted " + M(uncommitted) + " through joint review before commitment.",
  "**Team in place.** Allocation decided by 15 January; PM-A, B and C in seat in January; PM-D and E by February.",
].forEach(t => add(B(t)));
add(H2("Phase 2 — Recover and connect (April–December 2027)"));
[
  "**Finish the migration and re-certify.** All interfaces at certified parity; legacy platform decommissioned; CMS re-certification evidence filed.",
  "**Second ingestion path.** With DVHA and Deloitte, scale the MDWAS FHIR repository to take clinical data directly from willing providers alongside the VITL feed (transition plan § 5.4; book § 4.3.3).",
  "**RHT tools connected.** Transfer tool, e-Consult and referral data tied to the patient index and landing in MDWAS/UHDS. RHT annual-report evidence drawn from systems rather than assembled by hand.",
  "**Behavioral health.** PM-F in seat. A funded MDAAP successor with a permanent connectivity requirement for the ten designated agencies and two specialized service agencies, tracked as a standing measure. RHT one-time funds for connection work, as the book recommends (§ 15.8.6).",
  "**One claims answer.** Agree with GMCB how its RHT-funded data platform and the analytics contract draw on MDWAS rather than building a parallel claims platform, before FY2028 hospital budgets take effect in October 2027.",
  "**SFY28 VITL contract.** Performance targets for completeness, timeliness and matching by provider type, with consequences, and data portability to any successor.",
].forEach(t => add(B(t)));
add(H2("Phase 3 — Scale (2028 onward)"));
[
  "**Strategic Plan, 15 January 2028.** The program supplies the data-infrastructure section: what is integrated, what is funded, and the dates for Medicare and commercial data.",
  "**Medicare and statewide clinical data (2028–2029)** with a rationale that no longer depends on AHEAD, and a named non-Medicaid funding source, since federal match covers only the Medicaid work.",
  "**Commercial claims (2029–2030)**, VDH registries brought natively into the UHDS, and social-needs data under the governance the domain team sets.",
  "**Staffing flip.** Move from contracted to permanent State staff on a defined plan. Agree who pays to operate each RHT tool after RHT funds end; CMS requires them spent by 30 September 2032.",
].forEach(t => add(B(t)));

add(H2("First 90 days at a glance"));
add(table(["By", "Done means"], [
  ["**31 Dec 2026**", "Restart announced; fact base complete with every verify resolved; migration stop-check answered; weights confirmed; staffing inventory done; Year 2 technical conditions agreed with Health Reform"],
  ["**31 Jan 2027**", "Allocation decided and announced; PM-A, B, C in seat; readiness review under way; § 9353 first-use packages drafted; joint RHT classification complete"],
  ["**31 Mar 2027**", "Go/no-go decided with ADS sign-off; staged cutover running against the parity suite; APD and certification reporting current; PM-D and E in seat; first § 9353 uses before the Steering Committee"],
], [18, 82]));

// ---------------- 7. Governance ----------------
add(H1("7. Governance and cadence"));
add(table(["Forum", "Cadence", "Purpose"], [
  ["Program core team (Program Manager and PM leads)", "Weekly", "One backlog, one schedule, one risk register across the four parts"],
  ["Migration control board (ADS, VITL, Outcome Healthcare, DVHA)", "Weekly to cutover, then monthly", "Interface status, parity certification, go/no-go decisions"],
  ["RHT Digital Delivery Board (from the partnership roadmap)", "Every two weeks", "Intake and tiering, Tier A delivery, grant conditions, scorecard"],
  ["HIE Steering Committee", "As scheduled", "§ 9353 uses, HIE Plan, cross-agency escalation (charter, not statute)"],
  ["ADS Secretary and AHS leadership", "Monthly one-page report", "Scorecard, decisions needed, escalations not resolved within 10 business days"],
], [40, 22, 38]));
add(table(["Decision or activity", "ADS HIE program", "AHS Health Reform", "DVHA", "VITL / vendors"], [
  ["Prioritization weights", "R", "A", "C", "I"],
  ["Project-manager allocation", "R", "C", "C", "I"],
  ["Migration go/no-go and parity certification", "A/R", "I", "C", "R"],
  ["IAPD/OAPD filings and certification reporting", "R", "C", "A", "C"],
  ["§ 9353 use packages", "R", "A", "C", "C"],
  ["RHT technical sign-off (Tier A) and grant conditions", "A/R", "C", "I", "I"],
  ["RHT funding decisions and CMS reporting", "C", "A/R", "C", "I"],
], [40, 16, 16, 12, 16]));
add(P("A = accountable, R = responsible, C = consulted, I = informed.", { run: { size: 17, italics: true } }));

// ---------------- 8. Scorecard ----------------
add(H1("8. How we will know the restart is working"));
add(table(["Measure", "Target", "Why"], [
  ["Workstreams with a fact-based status and a named owner", "15 of 15 by 31 Dec 2026", "Ends the months of drift"],
  ["Tier 1 workstreams with a project manager in seat", "8 of 8 by 28 Feb 2027", "The prioritization turned into staffing"],
  ["HIE interfaces certified at 100% parity before legacy decommission", "100%", "Protects the record and certification"],
  ["Exchange uptime and Medicaid match rate during migration", "≥ 99% and ≥ 95%", "The certification measures the July plan names"],
  ["Year 2 RHT technology agreements carrying technical conditions", "100%", "Makes RHT purchases connectable"],
  ["§ 9353 uses approved", "First uses approved by Q2 2027", "Integration permitted is not integration delivered"],
  ["Designated and specialized service agencies contributing production data", "Rising each quarter; all 12 by end of 2028", "Whole-person data, the point of Act 68"],
  ["RHT tools whose data reaches MDWAS/UHDS", "All Tier A tools by end of 2028", "Whether RHT bought transformation or purchases"],
], [44, 26, 30]));

// ---------------- 9. Risks ----------------
add(H1("9. Risks to the restart"));
add(table(["Risk", "Mitigation"], [
  ["The migration has already cut over parts of production without a parity gate.", "The readiness review covers migrated interfaces retrospectively; parity is tested now and rollback options are kept."],
  ["Sponsors of current projects refuse to release people.", "One published rubric for both sides; decisions taken by the joint meeting, not bilaterally; the phased-return and custodian options lower the cost of release."],
  ["Fewer HIE project managers return than roles need.", "Fill the low-criticality roles (PM-D, PM-E) from outside first; use knowledge custodians for the history."],
  ["VITL resists State technical direction.", "The State files and answers for the APDs that fund the work (transition plan § 5.3); oversight terms go into the SFY28 contract; the second ingestion path reduces dependence."],
  ["Year 1 RHT tools cannot connect to the UHDS.", "Amend at renewal or Year 2; fund the integration work as part of the RHT data-for-reporting requirement."],
  ["The same people are counted in two plans.", "This roadmap and the partnership roadmap share one team and one budget line (Section 2)."],
  ["Overload of the Program Manager.", "Tier 3 is explicitly parked; W15 is the only workstream the Program Manager leads directly."],
], [42, 58]));

// ---------------- Appendices ----------------
add(H1("Appendix A. RHT technology lines the program supports"));
add(table(["Activity", "Signed", "Planned (Jan 2026)", "Main recipients", "Program role"], [
  ["Shared EHR adoption", M(ehr.signed), M(ehr.planned_jan2026), ehr.recipients.slice(0, 2).map(r => r.name).join("; "), "PM-D: UHDS fit, FHIR/USCDI conditions"],
  ["e-Consult / VTCPAP", M(econ.signed), M(econ.planned_jan2026), econ.recipients.slice(0, 2).map(r => r.name).join("; "), "PM-D: result lands in the record"],
  ["Interfacility transfer tool", M(xfer.signed), M(xfer.planned_jan2026), xfer.recipients[0].name, "PM-D: patient index and ADT"],
  ["Closed-loop referral", M(clr.signed), M(clr.planned_jan2026), "Unite USA (Unite Us)", "PM-D: social-needs data path"],
  ["Transformation analytics", M(ana.signed), M(ana.planned_jan2026), ana.recipients[0].name, "PM-E: built on MDWAS/UHDS"],
  ["GMCB data platform", M(gmcb.signed), M(gmcb.planned_jan2026), "AHS–GMCB MOU", "PM-E: one claims answer"],
  [`Provider technology grants (telehealth, AI scribe, practice data, RPM)`, M(tierBsigned), "", `${tierBn} agreements`, "PM-E: standard conditions"],
  ["Shared HRIS", "–", M(hris.planned_jan2026), "No agreement yet", "Joint review before commitment"],
], [22, 11, 13, 30, 24]));
add(P(`Source: State of Vermont RHT Year 1 agreement list (updated ${VT.agreements.listUpdate}) and January 2026 planned amounts, as compiled on healthtransformationreview.org/rht-review/vermont.`, { run: { size: 17, italics: true } }));

add(H1("Appendix B. Funding the program"));
[
  "**HIE design and build:** 83.8% federal / 16.2% State as of June 2026; **operations:** 75% / 25%. The State share comes from the HIT Fund (Health IT-Fund report, 1 September 2026). The July plan's 84.6–90% range is out of date.",
  "**HIT Fund:** sunset extended to 1 July 2031 by Act 164 of 2026; SFY26 closing balance $13.02M, about $10.3M after DVHA's correction of roughly $2.7M; SFY27 projected spending $8.29M against receipts of $7.34M.",
  "**RHT:** RHT-support roles can be charged to administration (10% cap; the Year 1 budget used $4.1M of $19.5M) or to the initiative personnel lines that budget IT, cybersecurity and project management, subject to CMS allowability, as set out in the partnership roadmap.",
  "**Not yet funded:** the Medicare, commercial and behavioral-health phases. Federal match covers the Medicaid work only, and § 9353 names no State source.",
].forEach(t => add(B(t)));

add(H1("Appendix C. What this paper could not verify"));
add(P("Written from outside the team's working files. Each item below should be settled in the Phase 0 fact base before the roadmap is presented as final:"));
[
  "Whether the migration's orientation-phase gate was held, by whom, and how many interfaces have moved to the new platform in production.",
  "Whether the 2026 HIE Plan update was delivered in October 2026, and what it commits to.",
  "The current state of IAPD/OAPD filings and of CMS's view of the platform change.",
  "How many HIE project managers were dispersed, to which projects, and those projects' phases.",
  "Whether the analytics contract and the GMCB data platform are scoped to use MDWAS.",
  "Two source conflicts, resolved here in favor of the newer source: certification was secured on 11 May 2022 (HIT Fund report; the July plan says September 2022), and the Statewide Strategic Plan is due 15 January 2028 (AHS and the book; older plans say December 2028).",
].forEach(t => add(B(t)));

add(H1("Appendix D. Sources"));
add(H3("Public"));
[
  "Agency of Administration / AHS, Annual Report on the Health IT-Fund (32 V.S.A. § 10301(g)), 1 September 2026.",
  "VITL, \"VITL Partners with Outcome Healthcare to Strengthen Vermont's Health Data Network\", 21 July 2026 (migration to finish during Spring 2027; 1.3M people; 61M messages a year).",
  "AHS, \"Vermont Receives Year Two Rural Health Transformation Funding\", 9 November 2026 ($189,996,036.02).",
  `State of Vermont, RHT Year 1 agreement list (updated ${VT.agreements.listUpdate}); AHS RHT update to the Joint Fiscal Committee, 29 July 2026.`,
  "AHS, Advantages and Disadvantages of Health Care Data Integration (Act 68 § 10 report, January 2026); 18 V.S.A. §§ 9351–9353; 3 V.S.A. §§ 3301–3303.",
  "Health Transformation Review, Transforming Healthcare (v42): Chapter 4 (§§ 4.3.3–4.3.11, 4.4, 4.5.2) and Chapter 15 (§§ 15.3–15.8, 15.10, 15.12–15.13).",
  "AHS–ADS Partnership Roadmap for Rural Health Transformation (draft, 29 November 2026).",
].forEach(t => add(B(t)));
add(H3("Internal, not public (confirm before circulating outside AHS and ADS)"));
[
  "VHIE-to-UHDS Transition Plan, Part 2 (final v3, draft for internal review, 15 July 2026): §§ 4.7, 5.3–5.11 and 7.",
  "Vermont UHDS/HIE Program and Project Plan: Phase 2 workstreams, team profiles, dual stewardship and ADS-HIE retention (§§ 6–10).",
].forEach(t => add(B(t)));

build(out, "HIE Program Restart Roadmap", "HIE Program Restart Roadmap · DRAFT", C, DATE);
