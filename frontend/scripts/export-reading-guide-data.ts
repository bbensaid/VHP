/**
 * Exports everything the author's "Reading the Platform" guide explains, straight from the
 * code the site renders, so the guide and the pages cannot disagree:
 *   - every chart key (lib/chart-keys.ts — the same text the <HowToRead> boxes show)
 *   - every tool in the registry (lib/taxonomy/tools.ts)
 *   - the System Vitals ticker metrics (lib/ticker.ts → data/vitals.csv) and the state
 *     dashboard indicators (lib/data/state-indicators.ts)
 *
 *   cd frontend && npx tsx scripts/export-reading-guide-data.ts
 * → docs/generators/data/reading_guide.json, read by docs/generators/reading_guide.js
 */
import fs from "node:fs";
import path from "node:path";
import { CHART_KEYS } from "../lib/chart-keys";
import { TOOLS } from "../lib/taxonomy/tools";
import { INDICATORS, INDICATOR_SOURCES } from "../lib/data/state-indicators";
import { getTickerData } from "../lib/ticker";

async function main() {
  const vitals = (await getTickerData()).filter((t) => t.type !== "bed");
  const out = {
    exported: new Date().toISOString().slice(0, 10),
    charts: Object.entries(CHART_KEYS).map(([id, k]) => ({ id, ...k })),
    tools: TOOLS.filter((t) => t.status !== "deprecated").map((t) => ({
      label: t.label, href: t.href, pillars: t.pillars, chapters: t.chapters ?? [], desc: t.desc ?? "",
    })),
    vitals: vitals.map((v) => ({ label: v.label, value: v.value, period: v.trend ?? "", source: v.source ?? "" })),
    indicators: INDICATORS.map((i) => ({
      label: i.label, pillar: i.pillar, source: INDICATOR_SOURCES[i.source]?.label ?? i.source,
      better: i.higherIsBetter === null ? "neither (a count or amount)" : i.higherIsBetter ? "higher" : "lower",
      note: i.note ?? "",
    })),
  };
  const dest = path.resolve(__dirname, "../../docs/generators/data/reading_guide.json");
  fs.writeFileSync(dest, JSON.stringify(out, null, 1));
  console.log(`charts ${out.charts.length} · tools ${out.tools.length} · vitals ${out.vitals.length} · indicators ${out.indicators.length} → ${dest}`);
}
main();
