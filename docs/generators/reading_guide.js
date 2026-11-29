// "Reading the Platform": every tool, metric and chart on the platform, explained.
//   cd frontend && npx tsx scripts/export-reading-guide-data.ts
//   cd docs/generators && node reading_guide.js ../HTR_Reading_the_Platform_2026-11-29.docx
// Every explanation below is the exact text the site prints in its "How to read this chart"
// boxes (frontend/lib/chart-keys.ts), exported from the code — the guide and the pages cannot
// disagree. Re-run both commands after any chart change.
const fs = require("fs");
const path = require("path");
const { P, H1, H2, H3, B, table, box, gap, titlePage, build, NOTE_FILL } = require("./docstyle");

const D = JSON.parse(fs.readFileSync(path.join(__dirname, "data/reading_guide.json"), "utf8"));
const DATE = "29 November 2026";
const out = process.argv[2] || path.join(__dirname, "../HTR_Reading_the_Platform_2026-11-29.docx");

const PILLAR = { policy: "Policy", technology: "Technology", economics: "Economics", clinical: "Clinical", operations: "Operations", equity: "Equity Imperative" };
const RHT_MAPPING = "Technology = IT advances, consumer tech solutions; Economics = provider payments; Clinical = appropriate care availability, prevention & chronic disease, behavioral health, innovative care; Operations = workforce, training & technical assistance, capital & infrastructure, fostering collaboration, program administration";

// The page fills {name} with the state on screen and {tick} with the drawn mark; the guide names them.
const clean = (t) => t.replace(/\s*\{tick\}/g, "").replace(/\{name\}/g, "the state").replace(/\{mapping\}/g, RHT_MAPPING);

const SECTIONS = [
  ["The five-pillar framework", ["framework"]],
  ["Five-Pillar Dashboard", ["hti"]],
  ["Rural Health Transformation (RHT) Program Review", ["rht"]],
  ["Vermont Act 167 simulator and hospital pages", ["act167"]],
  ["Bed capacity and transfers", ["beds"]],
  ["Other state, program and policy tools", ["calaim", "cmsrural", "m4a", "medicaid", "impact", "digital"]],
  ["Research Lab — Policy & Quality", ["cqo", "act", "hfs", "mwr", "pt", "hr1"]],
  ["Research Lab — Payment Models", ["apm", "apmdl", "cea", "gb", "vbcc"]],
  ["Research Lab — HTA Studio", ["bim", "mcda", "psa"]],
  ["Research Lab — Technology, AI and Interoperability", ["ai", "dhl", "emr", "fhir", "sehr", "risk"]],
  ["Research Lab — Population & Equity", ["eq", "phm"]],
  ["Research Lab — VBC & Clinical Quality", ["hlvc", "vbcq", "vcci"]],
  ["Research Lab — Knowledge Workspace", ["inno", "tsc", "vbcr"]],
];

const c = [];
const add = (...x) => c.push(...x.flat());

add(
  titlePage("Reading the Platform", "Every tool, metric and chart, explained", [
    "What every chart, score and metric on the platform shows, how each number is calculated, and which figures are sourced and which are the models' assumptions.",
    "The chart explanations are the same words the site prints in its “How to read this chart” boxes; this guide is generated from them, so the two always match.",
  ], DATE),
  box("How to use this guide", [
    "**Looking at a chart and unsure what it means?** Find its page in Part 3 (sections follow the site's menus). The same explanation is on the page, in the blue “How to read this chart” box above or beside the chart.",
    "**Sourced vs assumed.** Each explanation says which figures come from a published source and which are a model's assumption or an HTR judgement. Assumptions are there to show direction and trade-offs, not to forecast.",
    "**The five pillars and the Equity Imperative.** Every tool uses the book's five pillars in execution order (Policy, Technology, Economics, Clinical, Operations). Equity is a test applied to every pillar, shown on its own and never averaged in.",
  ]),
  gap(),
);

// ── Part 1: metrics ──────────────────────────────────────────────────────────
add(
  H1("Part 1. The metrics"),
  H2("System Vitals (the ticker across the top of every page)"),
  P("Each figure is a published Vermont number with its period and source; click a figure on the site to see the same details."),
  table(["Metric", "Value", "Period", "Source"], D.vitals.map((v) => [v.label, v.value, v.period, v.source]), [38, 12, 16, 34]),
  gap(),
  H2("State dashboard indicators (/dashboard/<state>)"),
  P("Every state page shows the same sourced indicators and the state's rank among the 50. “Better” says which direction reads as better; it only sets the colour."),
  table(["Indicator", "Pillar", "Better", "Source", "Note"], D.indicators.map((i) => [i.label, PILLAR[i.pillar] ?? i.pillar, i.better, i.source, i.note]), [26, 13, 13, 22, 26]),
  gap(),
);

// ── Part 2: tools ────────────────────────────────────────────────────────────
add(
  H1(`Part 2. The tools (${D.tools.length})`),
  P("Every tool in the platform's registry, with the pillar(s) it serves, the book chapters that send readers to it, what it does and its address (relative to any of the four domains)."),
  table(["Tool", "Pillar(s)", "Ch.", "What it does", "Address"],
    D.tools.map((t) => [t.label, t.pillars.map((p) => PILLAR[p] ?? p).join(" + "), t.chapters.join(", ") || "—", t.desc || "—", t.href]),
    [17, 13, 6, 40, 24]),
  gap(),
);

// ── Part 3: charts ───────────────────────────────────────────────────────────
add(H1(`Part 3. The charts (${D.charts.length} explanations)`),
  P("Grouped by where they appear. For each: where to find it, what it is, then how to read it."));
const used = new Set();
for (const [title, prefixes] of SECTIONS) {
  const list = D.charts.filter((k) => prefixes.includes(k.id.split(".")[0]));
  if (!list.length) continue;
  add(H2(title));
  for (const k of list) {
    used.add(k.id);
    add(H3(clean(k.chart)), P(`**Where:** ${clean(k.where)}`), ...k.items.map((t) => B(clean(t))));
  }
}
const missed = D.charts.filter((k) => !used.has(k.id));
if (missed.length) throw new Error("Chart keys with no section: " + missed.map((k) => k.id).join(", "));

add(gap(), box("Keeping this guide current", [
  `Generated on ${DATE} from the platform's code (export dated ${D.exported}). After any change to a chart, a tool or a metric, re-run the two commands at the top of docs/generators/reading_guide.js and the guide is rebuilt from the same text the pages show.`,
], NOTE_FILL));

build(out, "Reading the Platform", "HTR · Reading the Platform", c, DATE);
console.log("wrote", out, "·", c.length, "blocks");
