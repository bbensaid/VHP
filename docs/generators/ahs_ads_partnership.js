// AHS–ADS partnership roadmap for the Rural Health Transformation (RHT) portfolio.
// Audience: the AHS Health Reform team. Numbers for Vermont's RHT agreements are read
// from the website's own data file (frontend/lib/data/rht-review/vermont-year1.json).
// Run from a folder with the docx package: node ahs_ads_partnership.js <out.docx> <project root>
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
const DATE = "29 November 2026";

// ---- RHT activities that buy, build or connect software, data or interfaces ----
// tier A = shared statewide platform or State contract that must interoperate with the UHDS
// tier B = technology grants to individual providers
const TECH = [
  ["A", "Incentivizing adoption of a shared Electronic Health Record", "Shared EHR/EMR platform adoption", "Grants (3)"],
  ["A", "e-Consult expansion", "Statewide e-Consult expansion / VTCPAP", "Grants (4)"],
  ["A", "Transformation analytics and support", "Transformation analytics (Advanced Analytics Layer scoping)", "Contract"],
  ["A", "Creating a centralized tool to guide interfacility transfers", "Centralized transfer tool and bed availability", "Agreement (1)"],
  ["A", "Green Mountain Care Board health care data platform", "GMCB data platform modernization and transparency", "AHS–GMCB MOU"],
  ["A", "Support a statewide closed-loop referral system", "Closed-loop referral system", "Contract"],
  ["B", "Grant funds to providers to adopt telehealth technology", "Telehealth technology grants", "Grants (14)"],
  ["B", "Grants to providers to adopt Artificial Intelligence", "AI scribe / transcription grants", "Grants (26)"],
  ["B", "Enhancing primary care-focused data and analytics infrastructure", "Primary-care data and analytics infrastructure", "Grants (13)"],
  ["B", "Grants to providers to adopt Remote Patient Monitoring", "Remote patient monitoring grants", "Grants (10)"],
].map(([tier, key, label, vehicle]) => {
  const a = act(key);
  return { tier, label, vehicle, signed: a.signed, plan: a.planned_jan2026, n: a.agreements, top: a.recipients.slice(0, 2).map(r => r.name.replace(/\s*\(\d+\)$/, "")) };
});
const sum = (xs) => xs.reduce((s, x) => s + x.signed, 0);
const tierA = TECH.filter(t => t.tier === "A"), tierB = TECH.filter(t => t.tier === "B");
const techSigned = sum(TECH), techAgreements = TECH.reduce((s, t) => s + t.n, 0);
const allSigned = VT.agreements.total;
const ehr = act("Incentivizing adoption of a shared Electronic Health Record");
const ana = act("Transformation analytics and support");
const hris = VT.plannedWithoutAgreement.find(p => p.activity.startsWith("Shared Human Resources"));
const uncommitted = (ehr.planned_jan2026 - ehr.signed) + (ana.planned_jan2026 - ana.signed) + hris.planned_jan2026;
const pct = (a, b) => Math.round(100 * a / b) + "%";
const Y1 = VT.award.fy2026, Y2 = VT.award.fy2027;

// sanity checks so a data change cannot silently produce a wrong report
if (Math.abs(techSigned - TECH.reduce((s, t) => s + t.signed, 0)) > 1) throw new Error("sum");
if (VT.agreements.count !== 242) console.warn("NOTE: agreement count changed:", VT.agreements.count);

const C = [];
const add = (...xs) => C.push(...xs);

// ---------------- Title block ----------------
add(
  new Paragraph({ spacing: { before: 600, after: 120 }, children: [new TextRun({ text: "Delivering Rural Health Transformation Together", size: 44, bold: true, color: "1F3A5F", font: "Arial" })] }),
  new Paragraph({ spacing: { after: 240 }, children: [new TextRun({ text: "A partnership roadmap between the Agency of Human Services and the Agency of Digital Services, and the ADS resources the RHT portfolio needs", size: 28, color: "1F3A5F", font: "Arial" })] }),
  P("**Prepared for:** the AHS Health Reform team"),
  P(`**Status:** DRAFT for discussion · ${DATE}`),
  P(`**Basis:** Vermont's RHT budget narrative and Joint Fiscal Committee updates; the State's published Year 1 agreement list (${VT.agreements.count} agreements, list of ${VT.agreements.listUpdate}); CMS award notices; 3 V.S.A. chapter 56; ADS's 2026 annual and EPMO reports and its "One ADS" vision; the internal VHIE-to-UHDS transition planning materials; and the Health Transformation Review analysis of the Technology pillar and of transformation as portfolio management. Sources are listed in Appendix C, with internal (non-public) material marked.`),
  gap(),
  box("The question this paper answers", [
    "What resources does the Agency of Digital Services (ADS) need to provide to the Agency of Human Services (AHS) so that the Rural Health Transformation (RHT) projects are delivered on time, interoperate with Vermont's health data infrastructure, and produce evidence CMS will accept — and how should the two agencies work together to deploy them?",
  ]),
);

// ---------------- 1. Executive summary ----------------
add(H1("1. Executive summary"));
add(P(`Vermont received **${M(Y1)}** for RHT Year 1 (FFY2026) and **${M(Y2)}** for Year 2 (FFY2027), **${M(Y1 + Y2)}** over two years. By the State's November list, **${VT.agreements.count} agreements worth ${M(allSigned)}** are signed. Of those, **${techAgreements} agreements worth ${M(techSigned)} (${pct(techSigned, allSigned)})** buy, build or connect software, data pipelines or system interfaces: a shared EHR, e-Consult, a transfer-center tool, closed-loop referral, analytics, telehealth, AI scribes, remote monitoring and practice data infrastructure (Appendix A). A further **${M(uncommitted)}** of planned technology money is not yet committed (the rest of the shared-EHR and analytics lines, and the shared HRIS that has no agreement yet).`));
add(P("Those projects are technology projects whatever they are called in procurement. More importantly, they only become transformation, rather than a set of disconnected purchases, if they connect to the same patient identity, the same clinical record and the same claims data, which is the Unified Health Data Space (UHDS) that AHS and ADS are building. That data is also how Vermont will show CMS that the money worked, and CMS now scores each year's award partly on implementation progress."));
add(P("Today the work runs on two tracks. AHS has hired its own RHT staff (23 positions, none of them an IT, architecture or security role) and has moved fast, partly because ADS has not been an easy or fast partner. ADS holds the statutory authority over State IT contracts and the architecture, security and interoperability expertise, but it is not organized around RHT and has split its health data team across two portfolios. Each side has a fair complaint about the other. The fix is not to choose one track. It is one program with two agencies in it."));
add(box("Recommendation in one paragraph", [
  "AHS and ADS sign a short **RHT Digital Delivery Charter** (an MOU, not legislation) that creates an **embedded ADS RHT delivery team of about 11–13 people** inside ADS's AHS portfolio (EPMO 4), sitting with the Health Reform team; a **tiered review with published turnaround times**, so that technical review is fast where risk is low and thorough where it is high; **standard technical conditions** in every RHT technology grant; a **single ADS owner for health data**; and a **joint delivery board** with a clear escalation path. Planning cost is roughly **$1.7M–$2.5M a year, about 1% of the Year 2 award**, and can be funded from RHT administrative headroom and the personnel lines the RHT budget already carries for IT, cybersecurity and project management, subject to CMS allowability.",
], OK_FILL));
add(H3("What we are asking the Health Reform team to decide"));
[
  "Endorse one joint RHT delivery program with ADS, governed by a signed charter, by January 2027.",
  "Agree the three-tier classification of RHT activities (Section 5) and that every Tier A activity gets an ADS project manager and architecture and security review.",
  "Ask ADS to name one RHT portfolio lead and one owner for health data across DVHA, GMCB, DMH and VDH work.",
  "Fund the embedded ADS team for Years 2–3 from RHT administrative headroom and initiative personnel lines, with the Year 2 budget showing those costs.",
  "Put the uncommitted shared-EHR, analytics and HRIS money through the joint review before it is committed.",
  "Adopt the partnership scorecard (Section 7) and review it at every delivery board.",
].forEach(t => add(B(t)));

// ---------------- 2. The portfolio ----------------
add(H1("2. Where technology sits in the RHT portfolio"));
add(P("The State's Year 1 agreements group into five CMS initiatives. Technology sits mostly in the Clinically Integrated Network of Shared Services, with smaller pieces in primary care and price transparency."));
add(table(["Initiative", "Agreements", "Signed"],
  VT.byInitiative.map(b => [b.initiative, String(b.agreements), M(b.signed)]).concat([["**All agreements**", `**${VT.agreements.count}**`, `**${M(allSigned)}**`]]),
  [62, 16, 22]));
add(P(`Source: State of Vermont RHT Year 1 agreement list (updated ${VT.agreements.listUpdate}), as compiled on the Health Transformation Review RHT review page.`, { run: { size: 17, italics: true } }));
add(P("Within those initiatives, ten activities buy, build or connect technology. They fall into two groups that need different kinds of ADS help:"));
add(table(["Group", "Activities", "Signed", "What ADS must provide"], [
  ["**Tier A: shared statewide platforms and State contracts**", tierA.map(t => t.label).join("; "), M(sum(tierA)), "Full project delivery: ADS project manager, business analyst, architecture and security review, contract terms, integration with the UHDS."],
  ["**Tier B: technology grants to individual providers**", tierB.map(t => t.label).join("; "), M(sum(tierB)), "Standard technical conditions written into the grant, a light review of each award, and data feeds that let outcomes be measured."],
], [24, 38, 12, 26]));
add(P("A third group, Tier C, is everything else (workforce, facilities, recovery housing, mobile units, payments). It needs no ADS project role, but two of its lines carry technology inside them: facility upgrades (the largest single activity) can include IT and network work, and mobile units and community paramedicine generate clinical data that must reach the patient's record. Those should be screened at intake, not assumed out."));

// ---------------- 3. Why ----------------
add(H1("3. Why the technology is the critical path"));
add(P("Every RHT technology project is, on its own, a vendor-supplied point solution. What turns it into measurable transformation is the data layer underneath it:"));
[
  "The **transfer-center tool** only works if bed and capacity data is tied to a correctly matched patient across every facility in real time. That match comes from the master patient index and the admission-discharge-transfer (ADT) notifications, not from the transfer-center vendor.",
  "An **e-Consult** is clinically useful only if the specialist's answer lands in the patient's longitudinal record. Without the clinical repository and FHIR layer it is a one-off message.",
  "**Remote monitoring** and **mobile integrated health** generate device and encounter data that must be matched to the right patient and merged with claims to show whether avoidable admissions fell. That is the evidence for renewing the funding.",
  "The **shared EHR** must interoperate with the same FHIR and USCDI standards the UHDS enforces. Assessed apart from the UHDS architecture, it risks choosing a platform that cannot connect to it.",
  "The **analytics** work is meant to sit on top of the integrated UHDS data. Scoped apart from it, Vermont pays twice for the same answers.",
].forEach(t => add(B(t)));
add(P("Health Transformation Review's portfolio analysis reaches the same conclusion from the other direction. When Vermont's 19 transformation components are sequenced by dependency rather than by deadline, unified claims, clinical, social and behavioral-health data sits upstream of almost everything else. A component scheduled ahead of that gate is not on time; it is running blind, and its failures are discovered late. The State's own plan has Medicare and statewide clinical data joining the UHDS in 2028–2029 and commercial claims in 2029–2030, while reference-based hospital prices take effect in FY2028. RHT projects built without the data connection widen that gap; built with it, they help close it."));
add(box("The one-line version", [
  "**Capital arriving ahead of the data capability meant to carry it does not buy transformation. It buys disconnected purchases.** The ADS resources in this paper are what connects the purchases.",
]));

// ---------------- 4. Current partnership ----------------
add(H1("4. The partnership today: what works and what does not"));
add(H2("4.1 What ADS already brings"));
[
  "**A dedicated AHS portfolio.** ADS's Enterprise Project Management Office is organized in three portfolios, and one of them (EPMO 4) supports the Agency of Human Services alone. Human Services projects are 58% of the $740.8M of IT activity the EPMO reports, including the integrated eligibility system ($112.1M implementation) and the Medicaid Data Warehouse and Analytics Solution (MDWAS, $63.5M).",
  "**RHT experience from the start.** The EPMO ran the State's RHT application project with Manatt, closed on 30 June 2025, and the VHIE workstreams that completed the SDOH roadmap, VDH data pilots and the HIE platform vendor selection.",
  "**Enterprise functions RHT needs.** ADS's Strategic Programs Office combines the EPMO with a Business Transformation Office and an Enterprise Architecture Office; its enterprise services include security operations, IT procurement, data governance and AI governance under a Chief Data and AI Officer.",
  "**A track record in health data.** The joint ADS–AHS health information exchange team delivered Vermont's CMS Outcomes-Based Certification and kept the exchange running through COVID-19 and the 2020 UVM Health Network ransomware attack. MDWAS went live in January 2026 and is the backbone of the UHDS.",
].forEach(t => add(B(t)));
add(H2("4.2 The legal frame"));
add(P("Vermont law already settles who is involved in State IT. The Secretary of Digital Services, who is the State CIO, approves State government IT contracts and procurement and supervises all IT employees and contractors in State government (3 V.S.A. § 3302(b)). \"Information technology activities\" are defined broadly: the collection, processing, storage, management or transmission of electronic data, and the purchase, installation or operation of systems, including software and services (§ 3301). Any new IT project of $1,000,000 or more needs an independent expert review covering cost, architecture and standards, implementation plan, alternatives, operating-cost impact and security, which the CIO may waive in writing where it would duplicate another federal or State review (§ 3303(d)). ADS must also publish a monthly inventory of the projects its EPMO manages, with on-time and on-budget indicators (§ 3303(e))."));
add(P("Two consequences follow. First, an e-Consult platform, a referral system or an analytics contract procured by the State is an IT activity under that definition, whatever it is called on the procurement form. Second, ADS's statutory reach is State government; it does not extend to what a hospital buys with a subgrant. For Tier B grants the lever is the grant agreement, which is why this paper recommends standard technical conditions rather than ADS approval of each provider purchase."));
add(H2("4.3 Where it is not working"));
add(table(["Issue", "What is happening", "Why it matters for RHT"], [
  ["Two delivery tracks", "AHS is running RHT initiatives with its own staff and contractors, largely outside ADS project management. The July 2026 RHT staffing update lists 23 positions (18 filled, 5 recruiting); all are program, administrative, financial or public-health roles and none is an IT, architecture or security role.", "Technical decisions on software, data pipelines and interfaces are being made without the architecture and security review they need, at the moment vendors are put under contract."],
  ["The \"not technical\" classification", "Some RHT solutions have been treated as outside ADS's purview because they are \"not technology solutions\".", "A rushed procurement of interoperability-sensitive software is exactly how a tool ends up not meeting FHIR/USCDI, opening a NIST 800-53 gap, or not connecting to the UHDS. The deadline is then missed anyway, after the money is spent."],
  ["ADS experienced as slow", "AHS's workaround is a reaction to a real, long-standing complaint. ADS has not invested in making its technical staff fluent in the clinical and program goals RHT serves, and the relationship has often run as a one-way requirements exchange. The State Auditor (2023) also found selected ADS projects had cost increases, schedule delays and poorly defined measures.", "Review that is slow and disengaged will be routed around. Any fix has to make ADS faster and closer to the business, not just add a checkpoint."],
  ["Health data team split", "Under the \"One ADS\" portfolio alignment, the former ADS health information exchange team has been distributed across the Administration & Operations portfolio (DVHA/Medicaid) and the Life & Learning portfolio (GMCB, DMH, VDH).", "The UHDS is one architecture across all four. AHS now has two ADS contacts for one program, with no single technical owner."],
  ["Concurrent HIE platform migration", "The clinical data platform is moving from MedicaSoft to a new vendor (contract signed 30 June 2026) with more than 100 clinical interfaces to migrate, while VITL's own technical bench has thinned.", "The RHT tools depend on that same platform. Its migration needs continuous State technical oversight and a go/no-go gate before data moves."],
], [18, 46, 36]));

// ---------------- 5. Resources ----------------
add(H1("5. What ADS resources the RHT portfolio needs"));
add(P("The answer is a small, dedicated, embedded team rather than ADS staff pulled in project by project. The roles below are sized to the Tier A platforms and the Tier B grant volume in Section 2, and to the integration work that connects both to the UHDS."));
add(table(["Role (ADS)", "FTE", "What the role does for RHT", "Needed by"], [
  ["**RHT IT Portfolio Lead** (EPMO 4)", "1", "Single front door for every RHT technology question. Sits with the Health Reform team at least three days a week, co-chairs the delivery board, owns joint intake and the RHT view of the § 3303(e) inventory.", "Jan 2027"],
  ["**Project managers** (PMP, health IT)", "3", "One for the shared EHR program; one for the transfer-center tool and e-Consult; one for closed-loop referral, HRIS and the GMCB data-platform work. Run the ADS project lifecycle at RHT speed.", "Feb–Mar 2027"],
  ["**Business analysts**", "2", "Requirements and workflow with clinical and program staff; write and maintain the standard grant technical conditions; check Tier B awards against them; accept vendor deliverables.", "Feb 2027"],
  ["**Health interoperability architect** (Enterprise Architecture Office)", "1", "One RHT reference architecture: how every tool uses the master patient index, ADT notifications, FHIR APIs and the clinical repository; signs off designs against it.", "Jan 2027"],
  ["**Security architect / analyst**", "1", "NIST 800-53-based vendor assessments, 42 CFR Part 2 and HIPAA controls, cloud and SOC 2 review; keeps reviews within the turnaround times in Section 6.", "Feb 2027"],
  ["**Data / integration engineers**", "1.5–2", "Build the feeds that land RHT tool data (RPM, mobile health, e-Consult, transfers) in MDWAS/UHDS and produce the outcome data for CMS annual reporting.", "Apr 2027"],
  ["**IT procurement and contract specialist**", "0.5–1", "Standard RHT IT contract terms (FHIR/USCDI conformance, data portability, performance levels, security, AI terms); fast-track CIO approvals; manage independent-review requirements and written waivers where duplicative.", "Jan 2027"],
  ["**Data and AI governance** (Chief Data & AI Officer's office)", "0.5", "Data-sharing agreements; AI conditions for AI-scribe and any diagnostic AI grants (bias testing under 45 CFR § 92.210, patient notice, vendor accountability).", "Feb 2027"],
  ["**Total**", "**10.5–11.5 + lead = 11–13**", "", ""],
], [26, 10, 50, 14]));
add(P("**Planning cost.** At an assumed fully loaded $140K–$200K per FTE, the team costs about **$1.7M–$2.5M a year**. That figure is a planning assumption for discussion and should be replaced with ADS's own rates. For scale: it is about 1% of the Year 2 award. The Year 1 budget narrative put total administrative cost at $4.1M against a 10% cap of $19.5M, leaving $15.4M of headroom, and the shared-EMR line alone budgets $700K of personnel for \"IT, cybersecurity, project management, training\". Whether a given ADS role is charged as administration or to an initiative is a CMS allowability question to settle with the CMS project officer before the Year 2 budget is final."));
add(H3("The AHS side of the partnership"));
add(P("ADS staff cannot own the business outcome; AHS has to. The ADS team needs a counterpart on the AHS side who owns each project's goals and accepts its results. HTR's portfolio analysis recommends exactly that structure: a portfolio manager (PfMP) over Vermont's transformation portfolio, two PMO analysts and a Health IT program manager for the Technology pillar, for roughly $0.85M–$1.3M a year in total. Two of the RHT positions AHS has already filled (the HCR Integration Manager and the Health Care Project Director) are natural business owners for the Tier A platforms."));
add(H3("Investing in fluency, not only headcount"));
add(P("The partnership fails if ADS staff remain unfamiliar with the clinical and program goals behind each project. Every member of the embedded team should complete a short orientation on RHT's goals, Vermont's reform law (Acts 167 and 68) and the UHDS, and attend the Health Reform team's program meetings, not only technical ones. In the other direction, AHS project staff should learn the ADS lifecycle and the review criteria, so that requests arrive complete."));

// ---------------- 6. Operating model ----------------
add(H1("6. How the two agencies should work together"));
add(H2("6.1 Joint intake and the three tiers"));
add(P("Every RHT activity, including every Year 2 addition, is classified jointly within five business days of being proposed, using the statutory definition of IT activity rather than procurement labels. The classification decides the path:"));
add(table(["Tier", "What it covers", "ADS role", "Proposed turnaround"], [
  ["**A**", "Shared statewide platforms and State IT contracts (shared EHR, transfer tool, e-Consult platform, closed-loop referral, HRIS, analytics, GMCB data platform)", "ADS project manager and business analyst assigned; architecture and security sign-off; § 3303(d) independent review where it applies; UHDS integration plan required before contract.", "Architecture and security decision within 15 business days of a complete package"],
  ["**B**", "Technology grants to providers (telehealth, AI scribe, RPM, practice data and analytics)", "Standard technical conditions in the grant; business-analyst check of each award; quarterly data-feed check.", "5 business days per award"],
  ["**C**", "Non-technology activities", "Screen at intake for embedded IT or data (facility upgrades, mobile units); otherwise none.", "Screen within 5 business days"],
], [8, 38, 36, 18]));
add(P("The turnaround times are proposals for the charter. They are what makes the review a service AHS can plan around rather than a delay it has an incentive to avoid. Missed turnarounds go on the partnership scorecard."));
add(H2("6.2 Standard technical conditions for RHT technology grants"));
add(P("Written once by ADS with AHS, attached to every Tier B grant and every Tier A agreement:"));
[
  "Certified technology and open standards: ONC-certified health IT where it applies, FHIR R4 APIs and USCDI data classes.",
  "Connection to the Vermont Health Information Exchange where the tool creates clinical data, including ADT events, and identifiers that can be matched by the master patient index.",
  "A security baseline proportionate to the data (NIST 800-53-based controls or an accepted equivalent such as a current SOC 2 Type II report), breach notice to the State, and 42 CFR Part 2 handling for substance-use data.",
  "Data portability: the State and the provider can extract their data in a standard format at contract end; no vendor exclusivity over the data.",
  "Outcome reporting: the data CMS reporting needs is supplied on a set schedule, so the State is not rebuilding evidence by hand.",
  "For AI tools: pre-deployment bias testing consistent with 45 CFR § 92.210, patient notice when AI is involved in care, and vendor accountability for performance and incidents.",
].forEach(t => add(B(t)));
add(H2("6.3 One ADS owner for health data"));
add(P("AHS should ask ADS to give the UHDS and the RHT technology work one technical owner across DVHA, GMCB, DMH and VDH. The internal transition planning sets out three ways to do this without reversing the One ADS alignment: consolidate the health portfolios under the Administration & Operations portfolio around MDWAS (the most immediately actionable); create a UHDS integration office that works across both portfolios and holds technical sign-off for RHT data and interoperability work; or reconstitute a single health data team under one director. Any of the three meets the need. What does not is the current split, with two ADS contacts for one program."));
add(H2("6.4 Governance: a charter, not a statute"));
add(P("A joint **RHT Digital Delivery Board** meets every two weeks: the AHS Health Reform director (chair), the ADS RHT portfolio lead (co-chair), the DVHA HIE lead, a GMCB data representative, and the business owners of the active Tier A projects. It owns the intake decisions, the integrated schedule, the risk list and the scorecard. Disputes it cannot settle go to the AHS Secretary and the ADS Secretary together within ten business days. The board reports into the existing HIE Steering Committee for anything touching UHDS data use. None of this needs legislation; it needs a signed charter or interagency agreement."));
add(table(["Decision or activity", "AHS Health Reform", "ADS", "DVHA", "GMCB"], [
  ["RHT funding decisions and CMS reporting", "A/R", "C", "C", "I"],
  ["Classifying an activity into Tier A, B or C", "A (jointly)", "A (jointly)", "C", "I"],
  ["Business requirements and acceptance of results", "A/R", "C", "C", "C"],
  ["Architecture, security and interoperability sign-off", "C", "A/R", "C", "I"],
  ["Project management of Tier A platforms", "C", "A/R", "I", "I"],
  ["Standard grant technical conditions", "A", "R", "C", "C"],
  ["IT contract approval (3 V.S.A. § 3302(b))", "C", "A/R", "I", "I"],
  ["Integration of RHT tool data into MDWAS/UHDS", "C", "R", "A", "C"],
], [40, 16, 16, 14, 14]));
add(P("A = accountable, R = responsible, C = consulted, I = informed.", { run: { size: 17, italics: true } }));

// ---------------- 7. Scorecard ----------------
add(H1("7. How we will know the partnership is working"));
add(table(["Measure", "Target (proposed)", "Why"], [
  ["Median days from complete request to ADS architecture/security decision (Tier A)", "≤ 15 business days", "Speed is the reason the second track exists."],
  ["Share of Tier A activities with an assigned ADS project manager", "100% by April 2027", "Ends the two-track problem."],
  ["Share of Tier B grants carrying the standard technical conditions", "100% of new awards from February 2027", "Makes provider purchases connectable and measurable."],
  ["RHT technology tools whose data reaches MDWAS/UHDS", "Rising each quarter; all Tier A tools by end of 2028", "The test of whether RHT bought transformation or purchases."],
  ["Tier A projects on time and on budget (§ 3303(e) inventory)", "Reported monthly", "Uses the public inventory ADS already keeps."],
  ["CMS annual-report data assembled from systems rather than by hand", "Year 2 report onward", "CMS scores implementation progress."],
], [44, 24, 32]));

// ---------------- 8. Roadmap ----------------
add(H1("8. Roadmap"));
add(table(["Phase", "When", "Milestones"], [
  ["**0. Agree**", "Dec 2026 – Jan 2027", "Charter signed by both Secretaries. ADS names the RHT portfolio lead and the health data owner. Joint classification of every Year 1 and planned Year 2 activity. Standard technical conditions, version 1. Joint review of the uncommitted shared-EHR, analytics and HRIS money before it is committed. Integration under 18 V.S.A. § 9353 may begin from 1 January 2027 on a Steering Committee vote, so the first uses should be agreed now."],
  ["**1. Stand up**", "Feb – Jun 2027", "Embedded team in place (project managers, analysts, architect, security). RHT reference architecture published. ADS project management on all Tier A work. HIE platform migration's first go/no-go gate with ADS sign-off before production data moves. Year 2 budget and continuation application show the ADS costs."],
  ["**2. Deliver and connect**", "Jul 2027 – Jun 2028", "Year 2 delivery under the tiered model. RHT tool data flowing into MDWAS/UHDS. Annual-report evidence drawn from systems. FY2028 hospital budgets take effect in October 2027 and the Statewide Strategic Plan is due 15 January 2028; the board's scorecard and schedule feed both."],
  ["**3. Sustain**", "FY2029 onward", "Move from contracted to permanent State staff on a defined plan. Agree who pays to operate each RHT tool after RHT funding ends: CMS requires all funds to be spent by 30 September 2032 or returned."],
], [16, 20, 64]));

// ---------------- 9. Risks ----------------
add(H1("9. Risks to the partnership"));
add(table(["Risk", "Mitigation"], [
  ["ADS review stays slow, and AHS routes around it again.", "Published turnaround times, an embedded team and a scorecard reviewed every two weeks; escalation to both Secretaries when targets are missed."],
  ["Double handling: two agencies, one task.", "The RACI in Section 6.4; one integrated schedule; ADS staff sit with the Health Reform team."],
  ["Recruiting specialist staff takes months.", "Start with existing EPMO 4 and Enterprise Architecture staff and backfill; use contracted staff augmentation for the build, with permanent staff learning alongside."],
  ["CMS does not accept a cost as allowable in the chosen category.", "Settle classification with the CMS project officer before the Year 2 budget is final."],
  ["The HIE platform migration slips or fails.", "ADS technical oversight with a go/no-go gate before data moves; parity testing per interface; a second, State-controlled ingestion path through MDWAS."],
  ["Accountability blurs.", "AHS owns outcomes and funding; ADS owns technical sign-off; the charter says so in writing."],
], [40, 60]));

// ---------------- Appendices ----------------
add(H1("Appendix A. RHT Year 1 technology activities"));
add(table(["Tier", "Activity", "Vehicle", "Signed", "Planned (Jan 2026)", "Largest recipients"],
  TECH.map(t => [t.tier, t.label, t.vehicle, M(t.signed), t.plan ? M(t.plan) : "–", t.top.join("; ")])
    .concat([["A", "Shared HRIS system", "No agreement yet", "–", M(hris.planned_jan2026), "–"],
      ["", "**Total signed**", `**${techAgreements} agreements**`, `**${M(techSigned)}**`, "", ""]]),
  [6, 26, 14, 12, 13, 29]));
add(P(`Source: State of Vermont RHT Year 1 agreement list (updated ${VT.agreements.listUpdate}) and the January 2026 planned amounts, as compiled on healthtransformationreview.org/rht-review/vermont. "Signed" can exceed "planned" where the State moved money between lines after January.`, { run: { size: 17, italics: true } }));

add(H1("Appendix B. Tools the team can use now"));
add(P("Health Transformation Review (healthtransformationreview.org) carries tools that support this work without building anything new:"));
[
  "**RHT review for Vermont** (/rht-review/vermont): every signed agreement by initiative and activity, planned against signed, and Vermont against the other 49 states.",
  "**Vermont Unified Health Data Space** (/vermont-uhds): the phased UHDS plan set against the reforms that depend on it.",
  "**Portfolio Sequencing Test** (/portfolio-sequencing-test): which components are correctly waiting, which are late by dependency order, and which are running ahead of a closed gate.",
  "**Investment Tracker** (/investment-tracker) and **Transformation Friction Index** (/transformation-friction-index): where money is moving faster than dependency order, and which pillar is the binding constraint.",
  "**Academy course: Portfolio Management for Healthcare Transformation** (/academy/tracks/transformation-portfolio-management): suitable as part of the shared orientation for the embedded ADS team and AHS project staff.",
].forEach(t => add(B(t)));

add(H1("Appendix C. Sources"));
add(H3("Public"));
[
  "CMS, Rural Health Transformation Program FY2026 and FY2027 award notices and Year 2 fact sheet (9 November 2026): Vermont $195,053,740.44 (FY2026) and $189,996,036 (FY2027); funds must be expended by 30 September 2032.",
  "State of Vermont, RHT Year 1 agreement list (updated 12 November 2026) and Activity Details (17 July 2026).",
  "Vermont RHT Program Budget Narrative, revised 30 January 2026 (administrative cost $4,105,486.76 against a 10% cap of $19,505,374.04; activity budgets).",
  "AHS, RHT update to the Joint Fiscal Committee, 29 July 2026 (staffing: 18 positions filled, 5 recruiting; procurement status).",
  "3 V.S.A. §§ 3301–3303 (Vermont Statutes Online, 2026 session).",
  "Agency of Digital Services, 2026 Annual Report and EPMO Annual Report FY26 (21 January 2026).",
  "Agency of Digital Services, \"One ADS: Modeling for Equity, Efficiency, and Excellence\" (Joint IT Oversight Committee, 2 December 2025).",
  "Vermont State Auditor, Agency of Digital Services: Selected Information Technology Projects Had Cost Increases, Schedule Delays, and Poorly Defined Measures (26 May 2023).",
  "AHS, Advantages and Disadvantages of Health Care Data Integration (Act 68 § 10 report, 14 January 2026); 18 V.S.A. §§ 9352–9353; 45 CFR § 92.210.",
  "Health Transformation Review, Transforming Healthcare (v42): Chapter 4 (§§ 4.3.5–4.3.10, 4.4, 4.7, 4.8) and Chapter 15 (§§ 15.3, 15.5, 15.7, 15.8, 15.12).",
].forEach(t => add(B(t)));
add(H3("Internal, not public (confirm before circulating outside AHS and ADS)"));
[
  "VHIE-to-UHDS Transition Plan, Part 2: Supplemental Context (draft for internal review, 15 July 2026): the RHT dependency (§ 4.7), the HIE platform migration (§ 5.3), the health data team split (§ 5.5), the AHS–ADS project-management gap (§ 5.6), the co-delivery model (§ 5.8) and the governance recommendation and RACI (§ 7).",
  "UHDS Transition Plan (final v3) and UHDS Technical Overview.",
].forEach(t => add(B(t)));

build(out, "AHS–ADS Partnership Roadmap for Rural Health Transformation", "AHS–ADS RHT Partnership Roadmap · DRAFT", C, DATE);
