// Probe: screenshot each page the intro video will film, as a signed-out visitor.
// Run from frontend/: node scripts/video/probe.mjs <outDir>
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const BASE = "https://healthtransformationreview.org";
const out = process.argv[2];
mkdirSync(out, { recursive: true });
const pages = [
  ["home", "/"],
  ["framework", "/about/framework"],
  ["lab", "/research-lab"],
  ["sim", "/htr-simulator"],
  ["medicaid", "/medicaid-eligibility-simulator"],
  ["invest", "/investment-tracker"],
  ["wire", "/the-wire"],
  ["academy", "/academy"],
  ["starthere", "/academy/tracks/welcome-htr-framework"],
  ["book", "/book"],
  ["read3", "/read/chapter-03"],
];
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
await ctx.addCookies([{ name: "htr_beta", value: "1", domain: "healthtransformationreview.org", path: "/" }]);
const p = await ctx.newPage();
for (const [name, path] of pages) {
  const r = await p.goto(BASE + path, { waitUntil: "networkidle", timeout: 60000 }).catch(e => ({ status: () => "ERR " + e.message }));
  await p.waitForTimeout(1500);
  console.log(name, r.status(), p.url(), (await p.evaluate(() => document.body.scrollHeight)));
  await p.screenshot({ path: `${out}/${name}.png` });
  await p.screenshot({ path: `${out}/${name}_full.png`, fullPage: true });
}
await browser.close();
