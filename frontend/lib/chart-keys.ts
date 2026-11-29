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
