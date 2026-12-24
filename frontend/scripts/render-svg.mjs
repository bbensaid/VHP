// Rasterise an SVG at its own width/height with Playwright Chromium.
// node scripts/render-svg.mjs in.svg out.png
import { chromium } from 'playwright';
import fs from 'fs';
const [src, out] = process.argv.slice(2);
const svg = fs.readFileSync(src, 'utf8');
const w = +svg.match(/<svg[^>]*\bwidth="(\d+)"/)[1], h = +svg.match(/<svg[^>]*\bheight="(\d+)"/)[1];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: w, height: h } });
await page.setContent(`<html><body style="margin:0">${svg}</body></html>`);
await page.screenshot({ path: out, clip: { x: 0, y: 0, width: w, height: h } });
await browser.close();
console.log('wrote', out, w, 'x', h);
