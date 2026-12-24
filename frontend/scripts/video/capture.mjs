// Capture every shot the intro video uses from the live site, as a signed-out visitor.
// Run from frontend/: node scripts/video/capture.mjs <outDir>
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const BASE = "https://healthtransformationreview.org";
const out = process.argv[2];
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
await ctx.addCookies([{ name: "htr_beta", value: "1", domain: "healthtransformationreview.org", path: "/" }]);
const p = await ctx.newPage();

async function go(path) {
  const r = await p.goto(BASE + path, { waitUntil: "networkidle", timeout: 90000 });
  await p.waitForTimeout(2000);
  console.log("GOT", r.status(), p.url());
}
async function full(name) { await p.screenshot({ path: `${out}/${name}.png`, fullPage: true }); console.log("SHOT", name); }
async function view(name) { await p.screenshot({ path: `${out}/${name}.png` }); console.log("SHOT", name); }

await go("/"); await full("home");

await go("/about/framework"); await view("fw_0");
const QUESTION = { Policy: "permissible", Technology: "possible", Economics: "sustainable", Clinical: "effective", Operations: "executable" };
for (const pillar of Object.keys(QUESTION)) {
  await p.getByText(new RegExp(`Is it ${QUESTION[pillar]}\\?`)).first().click();
  await p.waitForTimeout(1200);
  await view(`fw_${pillar}`);
}

await go("/research-lab"); await full("lab");

await go("/htr-simulator");
const engine = p.getByText("Score the five pillars. Watch the sequence.");
await engine.scrollIntoViewIfNeeded();
await p.evaluate(() => window.scrollBy(0, -40));
await p.waitForTimeout(800);
await view("sim_a");
await full("sim_full_a");
await p.getByRole("button", { name: "The same ambition, in order" }).click();
await p.waitForTimeout(1500);
await view("sim_b");
await full("sim_full_b");

await go("/medicaid-eligibility-simulator"); await view("medicaid");
await go("/investment-tracker"); await full("invest");
await go("/the-wire"); await full("wire");
await go("/california-calaim"); await full("california");

await go("/academy/tracks"); await full("tracks");
await go("/academy/tracks/welcome-htr-framework"); await full("starthere");
await p.getByRole("link", { name: /Start course/ }).click();
await p.waitForLoadState("networkidle"); await p.waitForTimeout(2000);
console.log("LESSON", p.url());
await full("lesson");

await go("/book"); await full("book");
await go("/read/chapter-03"); await full("read3");

await browser.close();
