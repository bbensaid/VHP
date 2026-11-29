/**
 * How to read every chart, diagram and metric on the platform — ONE source.
 *
 * Rendered on the page by components/ui/HowToRead.tsx (<HowToRead id="…" />) and
 * exported to the author guide by docs/generators/reading_guide.js, so the page and
 * the guide cannot disagree. Rule (author, 2026-11-28): every mark a chart draws is
 * explained here in plain words — bar length, reference lines, colours, dashes,
 * empty or omitted rows, and exactly how each figure is computed (as the code
 * computes it, not as it "probably" works).
 *
 * Text: **bold**, {tick} = the black reference line, {name} etc. = per-page values.
 */
export type ChartKey = {
  title?: string;
  /** Where the chart appears (route), for the guide. */
  where: string;
  /** The chart as a reader would name it, for the guide. */
  chart: string;
  items: string[];
};

export const CHART_KEYS = {
  // ── The five-pillar framework ────────────────────────────────────────────────
  "framework.map": {
    title: "How to read the Five-Pillar Map",
    where: "/about/framework (interactive), the homepage “Start here” strip (follows the briefing on screen; click a pillar to open its briefing), briefings (static)",
    chart: "The Five-Pillar Map (the book's Figure 1.3 as a diagram)",
    items: [
      "Each card is one pillar, with the question it answers. The **number** on a card is its place in the build order, Policy 1 to Operations 5: the only sequence that satisfies every build-order arrow (book §1.8).",
      "Read each arrow from the pillar it leaves to the pillar it points at, with the word on it in between: “Policy **enables** Economics”, “Clinical **requires** Operations”. The arrow takes the colour of the pillar it leaves.",
      "The words are the book's three kinds of dependency (§1.4): **ENABLES** = makes possible; **REQUIRES** = cannot function without; **DRIVES** = actively forces change in.",
      "**Dashed arrows** are the two feedback loops, which run once the system is live rather than gating the build: Operations **informs** Policy (implementation data refines the mandate) and **runs** Technology (the workforce runs the infrastructure).",
      "The **purple ring** is the Equity Imperative, “Is it just?”: a test applied to every pillar, not a sixth pillar.",
      "On /about/framework, click a pillar to light its arrows and fade the rest; the panel beside the map explains each of its dependencies.",
    ],
  },
  "framework.sequence": {
    title: "How to read the simulator",
    where: "/htr-simulator (Dependency-gate engine)",
    chart: "Pillar readiness sliders, delivered bars, composite and gates",
    items: [
      "Each slider is what a pillar has **on paper**, 0–100 (investment or ambition). Under it, the **faint bar** is that setting and the **solid bar** is what the pillar can actually **deliver**; the gap is capability paid for but lost behind an upstream pillar (“−n lost behind …”).",
      "**Delivered** = the setting × the factor of the pillar's weakest incoming gate. An ordinary gate passes 60% plus 40% × (upstream pillar's delivered score ÷ 100). A **critical-path** gate (Policy → Economics, Technology → Economics, Economics → Clinical) passes 20% plus 80% × that ratio, so a weak upstream can collapse it. Each pillar is gated on its upstream's *delivered* score, so a shortfall cascades down the sequence.",
      "**The gates** list every dependency with its state, from the upstream pillar's delivered score: **OPEN** at 70 or more, **PARTIAL** 40–69, **CLOSED** below 40. The two feedback loops (Operations → Policy, Operations → Technology) run after the build and impose no gate.",
      "**Composite readiness**: **On paper** is the average of the five settings; **Delivered** is the average of the five delivered scores. The difference is the points lost to building out of order.",
      "**Binding constraint**: the pillar that, raised by 10 points, would lift the delivered composite most. It is not always the lowest score: a weak pillar at the end of the sequence has nothing waiting behind it.",
      "The 70/40 thresholds and the 60%/20% gate floors are the model's assumptions; the book gives the dependencies and the critical path, not these numbers. The Equity checklist is never averaged into the score.",
    ],
  },
  "framework.shortfall": {
    title: "How to read the propagation chart",
    where: "/htr-simulator (Shortfall propagation over time)",
    chart: "Delivered pillar scores over 36 months after one pillar falls short",
    items: [
      "Every pillar starts at 85. Pick the pillar that falls short and the score it drops to. Each **line** is one pillar's delivered score (up, 0–100) over the next 36 months (across, in 3-month steps); the thicker line is the pillar you dropped. Colours follow the pillar key under the chart.",
      "The dropped pillar falls at once. Each pillar downstream holds steady, then **steps down** on the month the shortfall reaches it: the **dashed vertical line and dot** in that pillar's colour mark that month. The drop's size uses the same gate rules as the simulator above.",
      "Arrival month = the shortest chain of delays from the dropped pillar along the build-order arrows. Only the Technology → Economics delay (12 months) is the book's (§1.15); the other delays are the model's assumptions.",
      "**When it shows up** lists each downstream pillar's month, its drop in points and the dependency it arrived through. **Which components have no slack** drops every pillar in turn to the same score: “No slack” means its slip moves at least one other pillar (total points lost, and the first month); “Has slack” means it costs only its own capability.",
    ],
  },
  // ── Five-Pillar Dashboard ────────────────────────────────────────────────────
  "hti.pillars": {
    title: "How to read the pillar table",
    where: "/hti-dashboard (Five-Pillar View)",
    chart: "Five-Pillar Status: readiness score and trend per pillar",
    items: [
      "**Readiness** (bar and score, 0–100) is the pillar's sourced ability to deliver what the pillars downstream of it need: the same Vermont scores the HTR Simulator runs. Only Vermont is scored; other states show a dash rather than an estimate.",
      "Bar colour is the pillar's gate state, using the simulator's thresholds: **red** below 40 (closed), **amber** 40–69 (partial), **indigo** 70 or more (open).",
      "**Trend since Jan 2026** counts the dated, sourced milestones logged for the pillar since January 1, 2026: ▲ advances and ▼ setbacks. More advances than setbacks reads “improving”, fewer reads “decaying”, equal reads “flat”. Each milestone and its source is listed under the table.",
      "Readiness and trend are different measurements and can disagree: a pillar can log steady advances while its gate stays closed. A rising trend is not an open gate. Equity is a test every pillar must pass, never a score.",
    ],
  },
  "hti.pace": {
    title: "How to read the pace check",
    where: "/hti-dashboard (under the pillar table)",
    chart: "Operations vs. the January 15, 2028 Strategic Plan (Act 68), and the Chapter 16 deadlines",
    items: [
      "The gap is 70 (the score at which a gate opens) minus Operations' current readiness. Points per quarter = that gap divided by the whole quarters left until January 15, 2028: the pace Operations would need to be open when AHS delivers the plan.",
      "In the deadline list, each date shows the months left: **red** when six months or fewer remain, grey “passed” once it has gone by. The source of each deadline is under it.",
    ],
  },
  // ── Bed capacity & transfer ──────────────────────────────────────────────────
  "beds.grid": {
    where: "/bed-capacity → Capacity grid",
    chart: "Hospital cards: available beds by unit",
    items: [
      "**Demonstration data**: Vermont publishes no real-time bed feed, so counts are illustrative unless a card shows the green “live” dot.",
      "Each card is a hospital. Each row is a unit (ICU, med/surg, behavioral, SNF): the bar's length is **available beds as a share of that unit's beds**, and the figure is available / total.",
      "Bar colour, the card's status badge and the chips across the top all use one scale, the same as the site-wide ticker: **green** 25% or more available, **amber** 10–24%, **red** under 10%. The badge goes by the hospital's tightest unit; the chips count the whole hospital.",
    ],
  },
  "beds.transfer": {
    where: "/bed-capacity → Transfer routing",
    chart: "Ranked receiving hospitals (top four) and their match scores",
    items: [
      "The score ranks candidate hospitals for the chosen unit and specialty; higher is a better match under the selected rule. Scores compare hospitals within one search, not across searches or rules.",
      "**Best overall match**: open-bed share × 40, +35 if the specialty is offered, +15 tertiary / +10 regional, +10 with a transfer center. **Specialty first**: +60 specialty, open-bed share × 25, +10 tertiary / +5 regional, +5 transfer center.",
      "**Closest available bed**: up to 70 for drive time (0 at 3 hours or more), +20 if a bed is open, +10 specialty. **Most available capacity**: open-bed share × 70, +20 specialty, +10 transfer center. **Conserve tertiary**: +30 critical-access / +20 regional, open-bed share × 40, +20 specialty, +10 transfer center.",
      "Drive times are estimates between hospitals; bed figures are the demonstration data above.",
    ],
  },
  "beds.repat": {
    where: "/bed-capacity → Repatriation queue",
    chart: "Patients waiting to return to their home hospital, in priority order",
    items: [
      "The order of the list is the priority under the selected rule (top = first). **Most overdue first**: days past the target length of stay. **Bed-confirmed first**: patients whose home hospital has an open bed in the needed unit come first, then by days overdue. **Shortest transfer distance**: shortest drive home first.",
      "**Combined priority**: days overdue × 20, +40 if a home bed is open, plus up to 40 more the shorter the drive home.",
      "Patients and beds are demonstration data.",
    ],
  },
  // ── Act 167 simulator ────────────────────────────────────────────────────────
  "act167.scenario": {
    where: "/vermont-act-167/simulator → Scenario builder",
    chart: "Scenario impact gauges",
    items: [
      "Tick the Oliver Wyman / Act 167 recommendations to include. Each recommendation carries an **HTR-assigned impact score, 0–100,** for each of the book's five pillars (Policy, Technology, Economics, Clinical, Operations) and for the Equity Imperative: a judgement of how strongly it moves that pillar, not a measurement. (Operations scores were added on 2026-11-29 from each recommendation's own description, when the simulator was aligned with the book.)",
      "Each of the five **rings** shows the average of that pillar's scores across the recommendations you selected; the number in the middle is the average and the ring fills to it. Ring colour: **green** 70 or more, **amber** 45–69, **red** under 45. The **Equity** ring sits in its own row: it tests the same selection and is never averaged into the five.",
      "No dollar impact is shown: no published source estimates costs or savings per recommendation.",
    ],
  },
  "act167.hospital": {
    where: "/vermont-act-167/simulator → Hospital deep-dive",
    chart: "Simulation outputs (five-dimension analysis) for one hospital",
    items: [
      "Pick a hospital, a restructuring option and three sliders (transport investment, telehealth scope, timeline speed). The hospital's admissions, beds, losses, 65+ share and distance to the next hospital are sourced; **every coefficient that turns sliders into outputs is the model's assumption**, there to show direction and trade-offs, not to forecast.",
      "Cards follow the book's pillars, with the Equity Imperative in its own row below. **Policy — regulatory complexity** = 5 + timeline speed × 0.05, out of 10. **Technology — telehealth coverage** is the slider itself. **Operations — timeline** = 18 months, shortened by up to 40% at full speed; it also shows beds converted and the discharges the receiving hospitals must absorb.",
      "**Loss reduction** starts from an assumed figure per option (REH 58%, critical-access 50%, critical-access + mental health 56%, close inpatient 75%), plus up to 8% for speed (less above 70% speed), capped at 95%. The new loss is the hospital's annual loss × (1 − that share); the 2028 line applies it to the projected 2028 loss.",
      "**Equity risk score** = 2 points per percentage point of residents 65+ above 18%, plus 40 × (km to the next hospital ÷ 60), reduced by transport (up to 65%) and telehealth (up to 20%), raised or lowered 7.5% by timeline speed. Colour: green 30 or less, amber 31–50, red above 50.",
      "**Transfer safety score** = 100 − transfer risk, where transfer risk = (km to next hospital ÷ 45) × 100, cut by up to 70% with transport investment and moved ±6% by speed. **Psych beds**: the mental-health option converts 72% of beds; REH 15%.",
    ],
  },
  "act167.financial": {
    where: "/vermont-act-167/simulator → Financial impact (system view)",
    chart: "Hospital System Financial Trajectory (operating margin per hospital)",
    items: [
      "One row per Vermont hospital, worst margin first. The **grey centre line** is a 0% operating margin. A **red bar to the left** is a loss, a **green bar to the right** a surplus; the bar's length is twice the margin, so a ±25% margin reaches the edge. The figure on the right is the margin.",
      "The badge is HTR's urgency rule: hospitals on Oliver Wyman's at-risk list are **Urgent**; otherwise a 2023 margin below −3% is **Major**, below 0 **Significant**, 0 or above **Modest**.",
    ],
  },
  "act167.financialHospitals": {
    title: "How to read these hospital cards",
    where: "/vermont-act-167/simulator → Financial impact (hospital view)",
    chart: "Hospital-by-hospital losses",
    items: [
      "**Current margin** and **current loss/yr** are the hospital's reported figures; **Projected 2028** is Oliver Wyman's FY2028 loss under its 5% expense-growth scenario.",
      "**Savings potential** and **Improved 2028 loss** read “not estimated”: no published source estimates savings per recommendation, so the model does not invent one.",
    ],
  },
  "act167.equityAccess": {
    where: "/vermont-act-167/simulator → Equity & access (by hospital service area)",
    chart: "Access equity score per hospital service area",
    items: [
      "One card per hospital service area (HSA). The **access score** (0–100, bar and number) is HTR's model on two sourced inputs: the HSA's share of residents 65+ (Vermont Department of Health, 2025) and the straight-line distance to the nearest other hospital.",
      "Score = 100 − 2.5 points per percentage point of residents 65+ above 18% − 0.6 points per km, with the km term multiplied by the transport scenario (baseline × 1, enhanced × 0.65, full × 0.35). If you selected a recommendation that restructures an **urgent** hospital in that area, its distance counts 1.6 times (care moves further away); the card then shows **Reform Impact**.",
      "Colour: **red** below 50 (high risk), **amber** 50–69, **green** 70 or more. In the figures, a 65+ share above 28% and a distance above 40 km are highlighted.",
    ],
  },
  "act167.equityRecs": {
    where: "/vermont-act-167/simulator → Equity & access (by recommendation)",
    chart: "Equity impact ring per recommendation",
    items: [
      "Each ring is HTR's 0–100 Equity & Access impact score for that recommendation (a judgement, not a measurement). Ring colour is the direction HTR assigns: **green** positive, **amber** mixed, **red** negative.",
    ],
  },
  "act167.transport": {
    where: "/vermont-act-167/simulator → Equity & access (transportation)",
    chart: "Transportation coverage by at-risk hospital service area",
    items: [
      "One row per hospital rated Urgent or Major. The bar is the straight-line distance to the nearest other hospital, full at 60 km: **red** over 40 km, **amber** 26–40 km, **green** 25 km or less.",
      "The percentage on the right is the area's share of residents 65+ (red above 28%, amber above 26%). No sourced household-vehicle data is used.",
    ],
  },
  "act167.recGauges": {
    where: "/vermont-act-167/simulator → Hospital deep-dive (recommendations for this hospital)",
    chart: "Small rings beside each recommendation",
    items: [
      "One ring per pillar in the book's order (Policy, Technology, Economics, Clinical, Operations), then, set apart, the Equity Imperative. The number is HTR's 0–100 impact score.",
      "Ring colour is the **direction** HTR assigns the impact: **green** positive, **amber** mixed, **red** negative. A high number in red means a large negative effect.",
    ],
  },
  // ── Other tools and pages ────────────────────────────────────────────────────
  "digital.funding": {
    where: "/technology/digital",
    chart: "Annual US digital health venture investment ($B)",
    items: [
      "Each bar is one year's US venture funding for digital health (Rock Health). Bar length is relative to the 2021 peak ($29.1B = full bar); the dollar figure is printed beside each year.",
    ],
  },
  "medicaid.fpl": {
    where: "/medicaid-eligibility-simulator (result)",
    chart: "Your income as a percentage of the Federal Poverty Level",
    items: [
      "Your household income divided by the 2026 Federal Poverty Level for your household size (shown under the bar). The bar runs from 0 to 320% FPL; incomes above that fill it.",
      "The **thin white lines** are Vermont's income limits, listed under the bar: Aged, Blind & Disabled 100%, adult Medicaid 138%, pregnancy 213%, Dr. Dynasaur (children) 317%. If your bar stops short of a line, your income is under that program's limit; other rules (age, pregnancy, disability, citizenship) still apply.",
      "The figure turns **green** at 138% or below, **amber** up to 317%.",
    ],
  },
  "impact.pillars": {
    where: "/impact-simulation (Cross-pillar impact)",
    chart: "Pillar impact cards for a scenario",
    items: [
      "Each card scores the scenario's effect on one pillar from −100 to +100. The score is this simulator's rule for the scenario: a starting value plus or minus points for your settings (hospitals included, timeline, transport and so on). The starting values and increments are HTR's assumptions, set to show direction and trade-offs, not measured or forecast.",
      "The badge names the band: **Strong positive** 60+, **Positive** 20–59, **Neutral / mixed** −20 to 19, **Negative** −60 to −21, **Critical risk** below −60; its colour follows the same bands. The bar's length is the size of the score; it turns red when the score is negative.",
      "**Binding constraint** marks the pillar the scenario cannot get past. Equity is judged separately below the cards, never as a sixth score.",
    ],
  },
  "m4a.table": {
    title: "How to read this table",
    where: "/policy/medicare-for-all/modeler (Hospital by hospital)",
    chart: "Revenue change and operating margin per Vermont hospital",
    items: [
      "**Revenue change** is what the hospital would gain (blue) or lose (red) per year under the settings above. In the **rate** lens, its patient revenue is re-priced to the chosen % of Medicare: commercial revenue is scaled from the price level it is paid today to the new rate; the rest is split between Medicare and Medicaid by inpatient days and scaled the same way (Medicaid from what it pays today, as a % of Medicare); uncompensated care is added if you tick it, and critical access hospitals are paid at cost if you tick that. In the **global budget** lens, revenue is set equal to operating expense (an upper bound).",
      "The **bar** shows the same change: the grey centre line is zero, blue to the right is a gain, red to the left a loss; it is scaled to the largest change in the table.",
      "**Margin FY27** is each hospital's submitted FY2027 operating income divided by its operating revenue (Green Mountain Care Board budget filings). **Margin after** = (revenue + change − operating expense) ÷ (revenue + change). A dagger (†) carries a note on that hospital's data; hover it.",
    ],
  },
  "calaim.scores": {
    where: "/california-calaim/simulator and /oregon-cco/simulator (Pillar Scores and timeline)",
    chart: "Pillar score rings, cost/savings/complexity and the implementation timeline",
    items: [
      "Each initiative carries HTR-assigned scores, 0–100, for the book's five pillars (Policy, Technology, Economics, Clinical, Operations) and for the Equity Imperative. Each **ring** is the average across the initiatives you selected; the number is that average. Ring colour: **green** 70 or more, **amber** 50–69, **red** under 50. The **Equity** ring sits in its own row: a test of the selection, never averaged into the five. Technology and Operations scores were added on 2026-11-29 when the simulators were aligned with the book. These scores, and every cost, savings, complexity and plan figure, are illustrative model assumptions, not DHCS or OHA estimates.",
      "**Net** = the selected initiatives' assumed annual savings minus their assumed annual cost. **Complexity** is the average of their assumed implementation complexity (0–100).",
      "In the timeline, each bar is one selected initiative's assumed months to implement, relative to the longest one selected (full bar).",
    ],
  },
  "cmsrural.awards": {
    where: "/dashboard/simulator (CMS Rural Health Transformation awards)",
    chart: "FY2026 award by state",
    items: [
      "One bar per state, ranked by its FY2026 Rural Health Transformation award; the bar's length is relative to the largest award, and the amount is printed on the right. The selected state is highlighted in red; click any state to select it.",
      "Every state's award is an equal share (half of the $10B, divided by 50) plus a scored share; the panel beside the chart splits the selected state's award into those two parts.",
    ],
  },
  // ── Research Lab tools ───────────────────────────────────────────────────────
  "apm.waterfall": {
    where: "Research Lab → Payment Models → APM Shared Savings Calculator (Financial Waterfall)",
    chart: "ACO financial waterfall",
    items: [
      "Each row is one step from the spending benchmark to the ACO's net position, computed from your inputs and the selected payment model's rules: the **annual benchmark**, the ACO's **actual spend**, **gross savings** (benchmark − actual; a deficit if negative), **shared savings earned** (gross savings × the model's sharing rate, or its risk corridors) or the **loss payment** owed (capped at the model's stop-loss), and **admin costs**.",
      "Bar length is the row's size relative to the annual benchmark (the benchmark's own bar is full). Green = in the ACO's favour, red = against it; a minus sign marks money out.",
    ],
  },
  "apmdl.waterfall": {
    where: "Research Lab → Payment Models → APM Design Lab → Payment architecture (Financial Waterfall)",
    chart: "From gross benchmark to the provider's net result",
    items: [
      "Each row is one step, computed from your settings: the **gross benchmark** (grey), deductions such as the CMS discount (red), additions (green), and neutral steps (yellow). The figure on the right is the step's dollars; a dash means zero.",
      "Bar length is the step's size relative to the largest step in the waterfall, so the rows compare with each other.",
    ],
  },
  "apmdl.benchmark": {
    where: "Research Lab → Payment Models → APM Design Lab → Benchmark methods",
    chart: "Shared savings under four benchmark-setting methods",
    items: [
      "Each card applies one way of setting the spending benchmark (regional trending, national trending, blended, CMS MSSP methodology) to the same inputs on the left, then the sharing rate and minimum savings rate. The dollar figure is the shared savings that method produces; the bar is its size relative to the method that produces the most.",
    ],
  },
  "apmdl.gainsharing": {
    where: "Research Lab → Payment Models → APM Design Lab → Episode payment (Gainsharing Distribution)",
    chart: "How the gainsharing pool is split",
    items: [
      "The pool is the savings per episode (target price minus actual average cost) times the number of episodes. Each bar is the share you assigned to the hospital, the physicians and reinvestment; the bars add up to 100%, with the dollars on the right.",
    ],
  },
  "apmdl.episodeCost": {
    where: "Research Lab → Payment Models → APM Design Lab → Episode payment (Episode Cost Waterfall by Care Setting)",
    chart: "Where an episode's cost is spent",
    items: [
      "Each bar is one care setting's share of the current average cost of an episode (the dollars and the share are printed above the bar).",
    ],
  },
  "apmdl.glide": {
    where: "Research Lab → Payment Models → APM Design Lab → Global budget (5-Year Projection)",
    chart: "Budget cap vs unconstrained spending, years 1–5",
    items: [
      "For each year: the **budget cap** (green) grows from the base at the allowed growth rate; **unconstrained spending** (yellow) grows at the healthcare cost trend (less the SDOH offset, if applied) and population growth. Both bars are relative to the largest unconstrained spending in the five years.",
      "**Required efficiency** = (unconstrained − cap) ÷ unconstrained: the share of spending the system must avoid to live within the cap. It turns **yellow** above 3% and **red** above 5%, where it is flagged as unsustainable.",
    ],
  },
  "bim.uptake": {
    where: "Research Lab → HTA Studio → Budget Impact (Sensitivity Analysis — Uptake Scenario Comparison)",
    chart: "5-year cumulative budget impact under slow, moderate and rapid uptake",
    items: [
      "Each bar is the five-year cumulative budget impact of adopting the intervention at that uptake speed. **Red figures** are a net cost to the budget; **green** a net saving. Bar length is the size of the impact relative to the largest of the three scenarios.",
    ],
  },
  "mcda.criteria": {
    where: "Research Lab → HTA Studio → MCDA (Criterion Scores)",
    chart: "Raw and weighted score per criterion for the selected alternative",
    items: [
      "For each criterion, the **light bar** is the score you gave the alternative (1–10, full bar = 10) and the **dark bar** is that score multiplied by the criterion's weight (weights add up to 100%): its contribution to the total.",
      "**MCDA total** = the sum of the weighted scores, out of 10. The small bar beside each slider above simply mirrors the slider (score ÷ 10).",
    ],
  },
  "mcda.grid": {
    where: "Research Lab → HTA Studio → MCDA (Decision Support Matrix)",
    chart: "Each alternative placed by cost-effectiveness and MCDA score",
    items: [
      "Each dot is one alternative. **Across**: the cost-effectiveness score you gave it (0–10, right = more cost-effective). **Up**: its MCDA total (0–10). The dashed lines split the square at 5 on each axis.",
      "Top right (high cost-effectiveness and high MCDA) is labelled **Recommend**; the other quadrants name the trade-off (for example, valued on many criteria but poor value for money).",
    ],
  },
  "psa.ceac": {
    where: "Research Lab → HTA Studio → Probabilistic Sensitivity Analysis (CEAC and probability cards)",
    chart: "Probability the intervention is cost-effective at each willingness-to-pay threshold",
    items: [
      "The simulation draws 1,000 sets of inputs from their ranges. For a given willingness-to-pay (WTP) per QALY, the **probability** is the share of those draws whose ICER is at or below that WTP. The bar is that probability (full = 100%).",
      "**Green / violet**: 50% or more, so it is more likely than not to be cost-effective at that threshold; **red**: under 50%.",
    ],
  },
  "psa.tornado": {
    title: "How to read the tornado diagram",
    where: "Research Lab → HTA Studio → Probabilistic Sensitivity Analysis (Tornado Diagram)",
    chart: "Which inputs move the ICER most (each set 20% lower and 20% higher)",
    items: [
      "One row per input, most influential first. The **grey centre line** is the base-case ICER. Each input is re-run 20% lower (**blue**) and 20% higher (**violet**), with everything else held at base.",
      "A bar to the **left** means that change lowers the ICER (better value); to the **right**, raises it. Bar length is how far the ICER moves, relative to the largest move of any input; the exact ICERs are printed above each row.",
    ],
  },
  "act.tiers": {
    where: "Research Lab → Policy & Quality → Actuarial Lab → AV Calculator (ACA Metallic Tier Targets)",
    chart: "ACA metal tiers",
    items: [
      "Each bar is the tier's target **actuarial value**: the share of an average enrollee's covered costs the plan pays (Bronze 60%, Silver 70%, Gold 80%, Platinum 90%). The rest is paid by the enrollee through deductibles, copays and coinsurance.",
    ],
  },
  "act.buildup": {
    where: "Research Lab → Policy & Quality → Actuarial Lab → Premium Rating (Premium Build-Up)",
    chart: "What the base premium is made of, per member per month",
    items: [
      "The **base premium** = expected claims ÷ the target medical loss ratio (MLR), × the geographic factor. Each bar is one component's dollars as a share of that base premium: expected claims, the administrative load (base × admin %) and the profit margin (base × profit %). The dollars are on the right.",
    ],
  },
  "act.trend": {
    where: "Research Lab → Policy & Quality → Actuarial Lab → Adverse Selection (Premium Trend)",
    chart: "Year-over-year premium increase in the adverse-selection simulation",
    items: [
      "Year 1 uses the increase you set. Each later year's increase = the larger of 5% and (your year-1 increase × (the pool's health score − 0.9) × 1.5): as healthier members leave, the pool gets sicker and premiums rise faster. These rules are the model's, to show the death-spiral mechanism, not to forecast a market.",
      "The bar is the year's increase, full at 50%: **green** 10% or less, **amber** 10–20%, **red** above 20%.",
    ],
  },
  "act.mfp": {
    where: "Research Lab → Policy & Quality → Actuarial Lab → Medicare Drug (IRA), Section A",
    chart: "List price vs Maximum Fair Price",
    items: [
      "The whole bar is the drug's list price. The **red** part is the Medicare negotiated discount; the **green** remainder is the Maximum Fair Price as a share of list.",
    ],
  },
  "cqo.measures": {
    where: "Research Lab → Policy & Quality → Clinical Quality Optimizer (HEDIS measures)",
    chart: "Each measure's rate against the 50th and 90th percentiles",
    items: [
      "Each card is one HEDIS measure. The **violet fill** is the rate you set with the slider (0–100%). The **yellow line** marks the 50th percentile and the **green line** the 90th; the label says where your rate falls.",
      "**Composite HEDIS score** = the measures' rates averaged with their weights; the 50th and 90th composites beside it are the same average of the percentiles. The percentiles and star cut points are illustrative approximations, not licensed NCQA benchmarks.",
    ],
  },
  "cqo.domains": {
    where: "Research Lab → Policy & Quality → Clinical Quality Optimizer (Star ratings — Domain Performance)",
    chart: "Star rating per domain",
    items: [
      "Each measure earns 1–5 stars from where its rate falls against the measure's (illustrative) cut points; for measures where lower is better, the scale is reversed. A **domain's** stars are its measures' stars averaged with their weights; the bar is that average out of 5.",
    ],
  },
  "dhl.access": {
    where: "Research Lab → Technology & AI → Digital Health Lab (Access Improvement)",
    chart: "Substitution vs access expansion",
    items: [
      "Of all telehealth visits in the scenario: **substitution** is the share that replaces an in-person visit that would have happened anyway; **access expansion** is the share that is new care that would not have happened. Each bar is that share (full = 100%).",
    ],
  },
  "dhl.pam": {
    where: "Research Lab → Technology & AI → Digital Health Lab (PAM Activation Distribution)",
    chart: "Patients by activation level, before the intervention",
    items: [
      "PAM (Patient Activation Measure) sorts patients into four levels, from 1 (disengaged) to 4 (maintaining healthy behaviour). Each card gives the number of patients at that level and their assumed annual cost; the bar is the level's share relative to the largest group. The baseline shares and costs are the model's assumptions.",
    ],
  },
  "dhl.roi": {
    where: "Research Lab → Technology & AI → Digital Health Lab (Savings Breakdown)",
    chart: "Where the interoperability savings come from",
    items: [
      "Each bar is one savings component's share of the total savings computed from your inputs; the dollars are on the right.",
    ],
  },
  "emr.vendors": {
    where: "Research Lab → Interoperability → EMR/EHR Lab (vendor comparison)",
    chart: "Vendor scores by criterion",
    items: [
      "Each small bar is the vendor's score on one criterion, 0–100. The scores are illustrative composites informed by public KLAS and ONC market data, for comparing trade-offs, not endorsements. The large number is the **composite**: the criteria scores averaged with the weights you set.",
    ],
  },
  "emr.time": {
    where: "Research Lab → Interoperability → EMR/EHR Lab (Clinical workflow simulator)",
    chart: "Daily EHR time vs the national benchmark",
    items: [
      "The bar is the modelled minutes per day a clinician spends in the EHR with your panel, levers and vendor; it is full at 576 minutes. The **black line** is the published benchmark of 360 minutes (family physicians, Arndt et al., Annals of Family Medicine, 2017). The bar turns **amber** above the benchmark.",
    ],
  },
  "fhir.score": {
    where: "Research Lab → Interoperability → FHIR Interoperability Lab (compliance checklist)",
    chart: "Compliance score",
    items: [
      "The score is the number of requirements you ticked as met divided by the total, as a percentage; the bar shows the same. **Green** at 90% or more (compliant), **amber** 70–89% (partially compliant), **red** below 70%.",
    ],
  },
  "sehr.options": {
    where: "Research Lab → Interoperability → Statewide EHR Modeler",
    chart: "Single statewide EHR vs FHIR-based exchange",
    items: [
      "Each option is scored 0–100 on four dimensions: data **timeliness**, **no lock-in** to one vendor, **low disruption** of the migration, and **cost** (the cheaper option's 10-year cost is 100; the other is scaled against it). Timeliness, lock-in and disruption are HTR's judgements; the costs come from your inputs and the model's per-hospital and per-practice assumptions.",
      "The **overall score** (large number) averages the four with weights: timeliness 25, cost 30, disruption 20, lock-in 12 plus up to 25 more with the lock-in slider. The higher score is highlighted as the better fit for your priorities.",
    ],
  },
  "ai.biasInputs": {
    where: "Research Lab → Technology & AI → AI Clinical Governance Lab → Bias Detector",
    chart: "Model scores by group (your inputs)",
    items: [
      "Type each group's average **predicted risk score** and **true positive rate** (the share of truly high-risk people the model catches) from your model's validation results. The bar beside each box simply shows the number you entered (full = 100%).",
      "The checks above compare groups: the lowest group's rate divided by the highest must fall within **0.80–1.25** (the four-fifths convention, read in both directions); a ratio outside that band is flagged and raises the overall bias risk.",
    ],
  },
  "ai.readiness": {
    where: "Research Lab → Technology & AI → AI Clinical Governance Lab → Governance Builder",
    chart: "Governance readiness score",
    items: [
      "Each domain's score is the share of its questions answered **yes** (shown as “n/total yes”). **Overall readiness** is the average of the domain scores.",
      "Colour: **green** 80% or more, **amber** 60–79%, **orange** 40–59%, **red** below 40%.",
    ],
  },
  "ai.scribe": {
    where: "Research Lab → Technology & AI → AI Clinical Governance Lab → AI Scribe ROI (Cost vs Benefit Breakdown)",
    chart: "Annual value of an AI scribe against its cost",
    items: [
      "Three annual figures computed from your inputs: the **value of clinician time saved**, the **revenue from extra encounters** that time allows, and the **scribe's cost**. Each bar is relative to the largest of the three, so you can see at a glance whether the benefits outweigh the cost.",
    ],
  },
  "eq.disparity": {
    where: "Research Lab → Population & Equity → Health Equity Studio (National Disparity Profile)",
    chart: "Outcome rate by group, relative to White non-Hispanic",
    items: [
      "Each row is one group's rate of the selected outcome divided by the White non-Hispanic rate (the national benchmark printed below). **2.05×** means about twice the rate; the figure on the right is the implied rate for that group.",
      "**Red** with “excess risk”: more than 5% above the benchmark. **Green** with “lower risk”: more than 5% below. **Grey**: within 5%. The bar's length is the ratio relative to the highest group's. Ratios come from the CDC National Health Interview Survey, the AHRQ National Healthcare Quality & Disparities Report and peer-reviewed studies (listed at the bottom of the tool).",
    ],
  },
  "eq.access": {
    where: "Research Lab → Population & Equity → Health Equity Studio (Geographic Access Score)",
    chart: "Geographic access score, before and after interventions",
    items: [
      "**Baseline score** (0–100) = 35% the area's access rate + 25% provider density (a density of 12 or more scores full) + 15% shortage-area status (no HPSA 100, partial 55, full 10) + 15% wait time (100 minus 1.2 points per unit of the listed wait: days, or hours for emergency care) + 10% insurance (100 minus 2 points per point of uninsured rate).",
      "**After interventions** adds 60% of the midpoint gain of each intervention you select, capped at 100. Colour: **green** 70+, **amber** 50–69, **orange** 30–49, **red** below 30.",
    ],
  },
  "eq.sdoh": {
    where: "Research Lab → Population & Equity → Health Equity Studio (Composite SDOH Score)",
    chart: "Composite social determinants of health score",
    items: [
      "Every indicator is compared with its national value: where higher is better, the local value ÷ national scores up to 100 at 1.5× national; where lower is better, the score falls as the local value rises above national (0 at twice national). The composite is the average across all indicators: 0 = severe deprivation, 100 = best.",
      "Bands: **70+ low deprivation** (green), **50–69 moderate**, **30–49 high**, **below 30 severe** (red).",
    ],
  },
  "eq.heroi": {
    where: "Research Lab → Population & Equity → Health Equity Studio (HEROI Composite Score)",
    chart: "Health Equity Return on Investment composite and its five dimensions",
    items: [
      "HEROI is this platform's composite (book §10.13.1), not a CMS, NCQA or RWJF formula: Access 25% + Quality 25% + Outcome 25% + SDOH burden 15% + Trust 10%. Each dimension bar is its 0–100 score with its weight beside the name.",
      "**Trust** is a labelled proxy until real patient-experience (CAHPS) data is integrated; do not read it as a measurement. Bands are the book's: **80+** achieving equity, **60–79** material disparities, **below 60** pervasive disparities; dimension bars are also orange at 40–59 and red below 40.",
    ],
  },
  "phm.markov": {
    where: "Research Lab → Population & Equity → Population Health Modeler → Chronic Disease Model",
    chart: "10-year disease state distribution",
    items: [
      "One bar per year (Base, then years 1–10). Each bar is the whole cohort, split into the disease states in the colour key above; the segments add up to 100%. Hover a segment for its share.",
      "Each year the cohort moves between states using the model's yearly transition probabilities (a Markov model); with the intervention on, the chance of progressing to a worse state is cut by the intervention's efficacy, and those members stay in their current state instead. The key above gives each state's annual cost and quality-of-life weight.",
    ],
  },
  "phm.savings": {
    where: "Research Lab → Population & Equity → Population Health Modeler → Intervention Impact (Savings Breakdown)",
    chart: "Savings by intervention",
    items: [
      "For each intervention: **saves** = ED visits avoided × the ED visit cost + admissions avoided × the admission cost; **net** = savings minus the intervention's cost. The bar is that intervention's share of total savings.",
    ],
  },
  "phm.outcomes": {
    where: "Research Lab → Population & Equity → Population Health Modeler → Intervention Impact (outcomes prevented)",
    chart: "Events prevented",
    items: [
      "Hospitalizations, ED visits, major complications and deaths prevented under your settings. The bars share one scale: the largest of the four is full, so you can compare them.",
    ],
  },
  "phm.epidemic": {
    where: "Research Lab → Population & Equity → Population Health Modeler → SIR Epidemic Model",
    chart: "90-day epidemic curve: active infections, with and without vaccination",
    items: [
      "One row per week. The **red** bar is active infections with no intervention; the **teal** bar, with your vaccination programme and distancing. Both use the same scale (the highest weekly count on the chart is full), so their lengths compare directly; the counts are on the right.",
      "The model is a standard SIR (susceptible → infected → recovered) simulation driven by R₀. Herd immunity is reached when effective vaccine coverage is at least 1 − 1/R₀. Where shown, the hospital-capacity marker is the number of active infections the hospital beds could absorb at the model's hospitalization rate.",
    ],
  },
  "risk.raf": {
    where: "Research Lab → Interoperability → Risk Stratification Engine → HCC Risk Score Calculator",
    chart: "RAF score and contributing conditions",
    items: [
      "The **RAF** (risk adjustment factor) is the demographic base plus the coefficient of each condition you tick (simplified CMS-HCC V24 coefficients, for teaching). The bar runs from 0 to 4.0; the **white line** at 1.0 is the average beneficiary, so a RAF of 1.5 predicts about 50% higher cost.",
      "**Contributing conditions**: each bar is one condition's coefficient (full at 3.0), largest first; the number is what it adds to the RAF.",
    ],
  },
  "risk.tiers": {
    where: "Research Lab → Interoperability → Risk Stratification Engine → Population Risk Segmentation",
    chart: "Population by risk tier, and cost by tier",
    items: [
      "The **segmentation bar** is your population split into tiers by the shares you set with the sliders (adds up to 100%); hover a segment for its share.",
      "**Cost by risk tier**: each bar is that tier's share of total cost (members × cost per member ÷ total). A small high-risk tier usually carries a large share of cost.",
    ],
  },
  "risk.custom": {
    where: "Research Lab → Interoperability → Risk Stratification Engine → Custom Risk Model Builder",
    chart: "Composite risk score and top drivers",
    items: [
      "Each variable's value is scaled to 0–1 and multiplied by its weight's share of all weights; the **composite** is the sum × 100 (0–100). Bands: **Very Low** under 20, **Low** 20–39, **Moderate** 40–59, **High** 60–79, **Very High** 80+.",
      "**Top score drivers**: the five variables contributing the most points; each bar is full at 40 points.",
    ],
  },
  "risk.comorbidity": {
    where: "Research Lab → Interoperability → Risk Stratification Engine → Comorbidity Clustering",
    chart: "Elixhauser readmission risk and Charlson 10-year survival",
    items: [
      "**30-day readmission risk** = 5% + 1.8 points per point of the Elixhauser score from the conditions you tick, kept between 2% and 55%; the bar is full at 55%.",
      "**10-year survival** comes from the Charlson index of the conditions ticked plus 0.9 points per decade of age over 40, looked up in an approximation of the original 1987 Charlson cohort (score 0 ≈ 98% down to 21% at 5). Teaching estimates, not clinical predictions.",
    ],
  },
  "risk.pyramid": {
    where: "Research Lab → VBC & Clinical Quality → Risk Stratification Methodology (pyramid)",
    chart: "Risk stratification pyramid",
    items: [
      "One band per tier, highest risk at the top. The **widths only show the order**, not the size of each tier; the sizes are the figures in each band. Each band gives the tier's RAF range, the typical (illustrative) share of a population and of its costs, and on the right how many of the synthetic panel's patients fall in it and their average annual cost.",
    ],
  },
  "hfs.metrics": {
    where: "Research Lab → Policy & Quality → Hospital Financial Stress Test (metric cards)",
    chart: "Each financial ratio against its peer-group reference",
    items: [
      "Each card compares one ratio (operating margin, days cash on hand, debt service coverage, current ratio, labour cost share) with the reference value for the peer group you picked (critical access, rural PPS, and so on). The **grey line** marks that reference, always at the bar's midpoint; the bar is full at twice the reference. A negative margin shows no bar. Where lower is better (labour cost share), a longer bar is worse.",
      "Status compares the value with the reference (inverted where lower is better): **Strong** at 115% of it or more, **Adequate** 85–114%, **Weak** 60–84%, **Critical** below 60%. **Overall**: Critical with two or more critical ratios; Weak with one critical or two weak; otherwise Adequate.",
      "The peer-group references are the tool's planning values; the Vermont hospitals' own figures are sourced from GMCB filings (notes at the top of the tool).",
    ],
  },
  "inno.bars": {
    where: "Research Lab → Knowledge Workspace → Innovation Leaderboard (state detail)",
    chart: "A state's pillar scores against the national average",
    items: [
      "Each bar is the state's score on one pillar (0–100); the **white line** is the average across all states listed. Colour: **green** 70+ (darker at 80+), **yellow** 60–69, **orange** 50–59, **red** below 50.",
      "Only Vermont's scores are the book's sourced pillar readiness; for other states, Policy and Clinical come from published multi-state data and the other pillars are illustrative estimates (see the Methodology panel). Readiness is not the same measurement as adoption or outcomes.",
    ],
  },
  "mwr.gauges": {
    where: "Research Lab → Policy & Quality → Work Requirements Calculator (Coverage Loss Breakdown)",
    chart: "Four rings: who is affected and how many lose coverage",
    items: [
      "Each ring is a percentage (it fills to that share). **Work-capable adults**: the share of the state's Medicaid population you set as subject to the requirement. **At-risk**: work-capable adults not already working (the model assumes 58% already work), as a share of all enrollees. **Admin disenrollment rate**: your setting for people dropped through paperwork errors.",
      "**Net coverage loss** = admin losses among the non-exempt at-risk group + 30% of those still non-exempt after the exemption rate (a model assumption for non-compliance), as a share of all enrollees. The 58% and 30% are the model's assumptions; the presets show low, moderate and high scenarios.",
    ],
  },
  "mwr.timeline": {
    where: "Research Lab → Policy & Quality → Work Requirements Calculator (Implementation Timeline)",
    chart: "When each effect lands, in months",
    items: [
      "Each bar spans the months in which that phase happens, counted from implementation, on a scale that runs to your enforcement delay plus 14 months. Coverage losses begin the month after enforcement starts; hospital revenue effects begin a few months later.",
    ],
  },
  "pt.score": {
    where: "Research Lab → Policy & Quality → Policy Simulator → Price transparency",
    chart: "Hospital price-transparency compliance score",
    items: [
      "Each requirement you tick adds its weight (the machine-readable file 25, the next two 20 each, then 10, 10, 8 and 7; total 100). The score and bar are the sum. **Compliant** at 85 or more (green), **Partial** 60–84 (amber), **Non-Compliant** below 60 (red).",
    ],
  },
  "tsc.scores": {
    where: "Research Lab → Knowledge Workspace → Transformation Scorecard",
    chart: "Self-scored readiness per pillar and overall",
    items: [
      "You score each pillar yourself on five steps: **Not Started 0**, **Early Stage 25**, **In Progress 50**, **Advanced 75**, **Optimized 100**; the bar shows the score. **Overall** is the average of the five pillars.",
      "Overall bands: **Transformation Leader** 80+, **Advanced — On Track** 60–79, **In Progress** 40–59, **Early Stage** 20–39, **Pre-Transformation** below 20; the overall bar's colour follows the same bands. The Equity Imperative is scored on its own row and is not part of the average.",
    ],
  },
  "vbcc.readiness": {
    where: "Research Lab → Payment Models → VBC Contract Review Checklist",
    chart: "Signing posture, readiness bar and category progress",
    items: [
      "**Readiness** = provisions you marked confirmed ÷ provisions that apply (those marked not applicable are left out). The bar is **red** whenever any critical gap is open, otherwise **green** at 90% or more, **blue** 60–89%, **amber** below 60%.",
      "The **signing posture** follows from your review: **Do Not Sign** while a critical gap is open; **Review In Progress** until every provision is reviewed; **Negotiate** while other gaps remain; **Cleared** when none do. Each category card shows its own confirmed share, how many provisions you have reviewed and its open gaps.",
    ],
  },
  "vbcq.measures": {
    where: "Research Lab → VBC & Clinical Quality → VBC Quality Measures",
    chart: "Measure rates for the synthetic panel and the benchmark bar",
    items: [
      "Each measure card shows the share of eligible panel patients meeting it (numerator ÷ denominator, the “n/n in panel” line). Colour: **green** 70% or more, **amber** 50–69%, **red** below 50%. The panel is synthetic.",
      "In the selected measure's **benchmark bar**, the dark section runs to the 50th percentile and the lighter section on to the 90th; the **amber line** is the panel's rate. Stars and percentiles are illustrative approximations, not licensed NCQA Quality Compass data.",
    ],
  },
  "vbcr.readiness": {
    where: "Research Lab → Knowledge Workspace → VBC Readiness Assessment",
    chart: "Overall and domain readiness for a global budget",
    items: [
      "You rate each of the 30 dimensions from 0 to 4. A domain's % is its average rating ÷ 4; **overall %** is the average rating across all assessed dimensions ÷ 4. **Points** add up every rating out of 120 (unassessed dimensions count 0), mapped to the book's stages (Appendix D.18): below 60 Pre-transition, 60–79 Developing, 80–99 Operational, 100+ Optimized.",
      "Overall labels and bar colour: **Global Budget Ready** 80%+, **Advanced** 60–79%, **In Progress** 40–59%, **Early Stage** 20–39%, **Not Ready** below 20%.",
    ],
  },
  "vcci.score": {
    where: "Research Lab → VBC & Clinical Quality → Risk Stratification Methodology → VCCI scenario (synthetic patients)",
    chart: "A patient's composite risk score and its domains",
    items: [
      "The **composite score** (0–100) adds the points the patient earns in each scoring domain, weighted as shown beside each domain. The thin lines on the bar mark the tier cut-offs: **Medium** from 35, **High** from 60, **Very High** from 80; below 35 is Low.",
      "Each domain bar is the points earned out of that domain's maximum: **red** at 80% or more (a strong risk signal), **amber** 50–79%, **green** below 50%. Patients, providers and scores are synthetic; the criteria and tier method follow VCCI's published approach, with illustrative weights.",
    ],
  },
  "hr1.cliff": {
    where: "Research Lab → Policy & Quality → H.R. 1 Cliff Scenario",
    chart: "Net annual revenue impact, 2025–2034",
    items: [
      "Each column is one year's net effect on the state's hospitals: Rural Health Transformation money received (the award × your utilization %, spread over the deployment years), plus transformation gains (your % of Medicaid revenue, ramping up while RHT funds flow), minus the H.R. 1 Medicaid cut (phased in over three years from 2025).",
      "Column height is the size of the net effect relative to the largest year; **green** is a net gain, **red** a net loss. The highlighted years (2030–31) are the cliff, when RHT money has ended but the cuts are in full force; the **2031 outlook** reads Solvent (no gap), At Risk (gap under $50M) or Critical.",
    ],
  },
  "cea.wtp": {
    where: "Research Lab → Payment Models → Cost-Effectiveness Analysis Calculator (Willingness-to-Pay Threshold Comparison)",
    chart: "Your ICER against four willingness-to-pay thresholds",
    items: [
      "The **ICER** (incremental cost-effectiveness ratio) is the extra cost of the intervention over the comparator divided by the extra discounted quality-adjusted life years (QALYs) it buys: dollars per QALY gained.",
      "Each row is one threshold a payer might accept (NICE upper ≈ $45k, ICER standard $100k, ICER high $150k, ICER upper reporting band $200k). The bar is your ICER as a share of that threshold: short and **green ✓ Below** means cost-effective by that standard; a full **red ✗ Exceeds** bar means your ICER is at or above it.",
    ],
  },
  "gb.revenue": {
    where: "Research Lab → Payment Models → Global Budget Transition Modeler (Revenue Trajectory)",
    chart: "Global budget vs fee-for-service revenue, year by year",
    items: [
      "Two bars per year, heights relative to the tallest bar on the chart. **Grey**: the organization's revenue if it stayed fee-for-service, grown each year at the FFS growth rate you set. **Green**: revenue under the global budget, grown at the budget growth rate, plus the quality bonus (phased in), minus 40% of the utilization reduction as lost revenue (also phased in as the transition proceeds).",
      "The rates and phasing are your settings and the model's assumptions; the organization presets note which figures are sourced (the Vermont statewide composite uses GMCB FY2023 actuals).",
    ],
  },
  "gb.payer": {
    where: "Research Lab → Payment Models → Global Budget Transition Modeler (Current Payer Mix)",
    chart: "Payer mix of the selected organization",
    items: [
      "Each bar is that payer's share of the selected organization's revenue (Medicaid, Medicare, commercial, self-pay/uninsured); together they add up to about 100%. A high Medicare share limits how much of the budget a state-led global budget can cover.",
    ],
  },
  "hlvc.tcoc": {
    where: "Research Lab → VBC & Clinical Quality → High vs. Low Value Care (Total Cost of Care decomposition)",
    chart: "Where one patient's annual cost of care goes",
    items: [
      "For the selected **synthetic** Vermont patient (not a real person), each bar is one category's share of their total annual cost of care; the shares add up to 100%. Under each category, how modifiable that kind of spending usually is (for example, SNF and ED use are highly modifiable; inpatient partially).",
    ],
  },
  // ── RHT Program Review ───────────────────────────────────────────────────────
  "rht.stateCategories": {
    where: "/rht-review/<state> (all 50 states; Vermont under “Vermont against the other 49 states”)",
    chart: "Put-to-work dollars by CMS spending category, against the national share",
    items: [
      "Each row is one of CMS's spending categories. The **coloured bar** is the share of {name}'s categorized dollars that went to that category; the full grey track is 100%.",
      "The **black line** {tick} is the national share: of all 50 states' categorized dollars added together, the share that went to that category (larger states weigh more; it is not an average of the 50 states' shares).",
      "**Bar past the line**: {name} put a larger share there than the nation. **Bar short of the line**: a smaller share. **Line but no bar**: {name} reported nothing there yet, while other states did.",
      "On the right: {name}'s dollars, then its share against the national share. A dash (—) means nothing reported. Bar colour is the book's pillar the category belongs to (key below).",
      "Categories where {name} reported nothing and the national share is under 3% are left out.",
    ],
  },
  "rht.pillarMix": {
    title: "How to read the five-pillar mix",
    where: "/rht-review/<state>",
    chart: "Five-pillar mix (HTR analysis)",
    items: [
      "The same categorized dollars as the chart above, regrouped by the book's pillars. The segments add up to 100%; the percentage after each pillar in the key is its share of {name}'s categorized dollars.",
      "Each CMS category is assigned to one pillar (HTR's mapping): {mapping}.",
      "Policy never appears: none of CMS's spending categories is a policy category.",
    ],
  },
  "rht.nationalUses": {
    where: "/rht-review (Where the money went)",
    chart: "Year 1 dollars put to work, by CMS spending category (all states)",
    items: [
      "Each row is one of CMS's spending categories. Bar length compares the categories with each other: the longest bar is the category with the most dollars nationally.",
      "On the right: the dollars all states reported in that category, and how many of the 50 states reported any.",
      "Bar colour is the book's pillar the category belongs to (key above). Figures are state-reported dollars put to work through July 31, 2026, as printed by CMS.",
    ],
  },
  "rht.stateMixGrid": {
    where: "/rht-review (Compare all 50 states)",
    chart: "Pillar mix of each state's categorized dollars",
    items: [
      "One bar per state: its categorized dollars split by the book's pillars, each bar adding up to 100%. Compare the colour proportions between states, not bar lengths; every bar is full width.",
      "An empty grey bar means CMS's report assigns none of that state's dollars to a category. Hover a segment for its dollars and share; click a state for its full review.",
      "Which CMS categories make up each pillar is listed under the national five-pillar lens above. Policy never appears: no CMS spending category is a policy category.",
    ],
  },
  "rht.fingerprint": {
    where: "/rht-review → Compare all 50 states → Spending fingerprints",
    chart: "Spending fingerprints (state × CMS category heat table)",
    items: [
      "Each row is one state; each column one of CMS's spending categories. A cell's **shade** is the share of that state's dollars that went to the category: the darker the blue, the larger the share (scale below the table). The number is printed when the share is 10% or more; hover any cell for the dollars.",
      "Shares are divided by the larger of two totals CMS prints for the state: its reported put-to-work total, or the sum of its category lines (the two do not always agree).",
      "**Put to work, % of award**: the grey bar and number show how much of the state's Year 1 (FY2026) award it reported as put to work by July 31, 2026.",
      "The small coloured square before each column name is the book's pillar that category belongs to. **Striped cells**: dollars CMS did not assign to any category. **“+”**: the state's category lines add up to more than its reported total.",
      "Click a column heading to sort the states by it; click a state for its full review.",
    ],
  },
  "rht.plans": {
    where: "/rht-review → Compare all 50 states → What states planned",
    chart: "Themes named in each state's CMS project abstract",
    items: [
      "Each row is one state; each column one theme. A **teal dot** means the state's CMS project abstract (December 2025) names the theme; click it to read the words that triggered the tag. A **small grey dot** means the theme is not named.",
      "The number in brackets after each theme is how many of the 50 states name it; columns run from the most common theme to the least. The **#** column counts the themes each state names.",
      "Tags come from a published keyword list. A mention is a plan, not a budget commitment.",
    ],
  },
  "rht.policy": {
    where: "/rht-review → Compare all 50 states → Policy commitments",
    chart: "State policy actions CMS scores, by state",
    items: [
      "Each column is one of the state policy actions CMS scores; under its name, how many states committed to it. Each row is one state.",
      "A coloured square means the state committed, and shows how CMS rates its progress in the 2026 State Program Snapshots: ✓ complete, ◐ in progress, ✕ no progress, ± mixed. A **small grey dot** means no commitment. Hover a square for CMS's own wording.",
    ],
  },
  "rht.pace": {
    where: "/rht-review → Compare all 50 states → Pace vs. Year 2",
    chart: "Year 1 pace against the Year 2 award change (scatter)",
    items: [
      "Each dot is a state. **Across**: the share of its Year 1 (FY2026) award reported as put to work by July 31, 2026. **Up**: its Year 2 (FY2027) award against Year 1, in percent ((FY2027 − FY2026) ÷ FY2026).",
      "The **dashed vertical line** is the median pace (half the states are to its left). The **solid horizontal line** is 0%: dots above it got more in Year 2, dots below got less.",
      "The **larger orange dot** is Vermont. Names are printed for Vermont and for the three largest increases and three largest decreases; hover any dot for its state and figures.",
      "**r** is the correlation between the two measures, from −1 to +1: near 0 means a state's pace says little about its Year 2 change; near +1 would mean faster states consistently got more.",
    ],
  },
  "rht.recipientTypes": {
    where: "/rht-review → Who received the money (all states with a published list)",
    chart: "Who got the dollars, by type of recipient",
    items: [
      "One bar per state that publishes an itemized award list. Each bar is that state's listed dollars split by type of recipient and adds up to 100%, so compare the colour proportions, not bar lengths. Hover a segment for its dollars and share.",
      "Recipient types are HTR's classification from organization names (colour key below the chart); a few organizations can be misplaced. The exact dollars are under “The numbers behind the two charts”.",
    ],
  },
  "rht.awardSizes": {
    where: "/rht-review → Who received the money",
    chart: "Many small grants or a few large ones? (awards by size)",
    items: [
      "One bar per state. Each bar splits the state's **number of awards** (not dollars) into five size bands, lightest under $100K to darkest $5M and up; it adds up to 100%.",
      "A bar that is mostly light means many small grants; mostly dark, a few large ones. Hover a segment for the count; the exact counts are under “The numbers behind the two charts”.",
    ],
  },
  "rht.recipientTable": {
    where: "/rht-review → Who received the money (table)",
    chart: "State-by-state award list summary",
    items: [
      "**Awards**: how many awards the state's list itemizes. **Sum listed**: their total. **vs Year 1 award**: that sum divided by the state's FY2026 CMS award; it is not a spending rate, because a list can include more than one budget period (a dash where a state lists multi-year totals).",
      "**Median**: the middle award size (half the awards are smaller). **Top-10 share**: the share of listed dollars that went to the ten largest recipients, with each organization's awards added together. **Largest recipient**: the organization with the most dollars, and how many awards that took.",
      "The line under each state's name says what its amounts are (final awards, preliminary notices, approved budgets…), so compare shapes, not totals.",
    ],
  },
  "rht.stateRecipients": {
    where: "/rht-review/<state> → Who received the money",
    chart: "A state's awards by grant program and by type of recipient",
    items: [
      "**By grant program**: each program, then how many awards it made (grey) and their total dollars.",
      "**By type of recipient**: each bar's length is that type's dollars against the largest type (the longest bar). After the dollars, the number of awards. Types are HTR's classification from organization names.",
      "**Ten largest awards** lists single awards, largest first; the full list is under “All … awards”.",
    ],
  },
} satisfies Record<string, ChartKey>;

export type ChartKeyId = keyof typeof CHART_KEYS;
