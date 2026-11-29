/**
 * Whole-site sweep (2026-11-28): every reachable page, the way a reader sees it.
 *
 *   node scripts/site-sweep.mjs <phase> [baseURL] [outDir]
 *     phase: pages | signedout | buttons | external | all
 *
 *  pages      crawl from the homepage + sitemap + every static route, signed in as the
 *             admin; each page at 1918px and 390px: status, crashes, error text, squeezed
 *             text, sideways scroll, broken images, placeholders, dead "#" links, missing
 *             anchors, inner scroll boxes (Back cannot restore those). Discovers links.
 *  signedout  every discovered page signed out: gated pages must send you to sign-in.
 *  buttons    every button in each page's body clicked (desktop, signed in), watching for
 *             crashes / error text. Anything that sends, saves, deletes, enrols, posts,
 *             subscribes or calls the AI is skipped by name.
 *  external   every external link fetched.
 *
 * Results append to <outDir>/*.jsonl as they happen (a session limit loses nothing).
 */
import { createRequire } from "module";
import fs from "fs";
import path from "path";
const require = createRequire(new URL("../package.json", import.meta.url));
const { chromium } = require("@playwright/test");
const { createClient } = require("@supabase/supabase-js");
const { createServerClient } = require("@supabase/ssr");

const PHASE = process.argv[2] || "all";
const BASE = (process.argv[3] || "https://healthtransformationreview.org").replace(/\/$/, "");
const OUT = process.argv[4] || path.resolve("../audits/site-sweep-2026-11-28");
const SEEDS = (process.env.SWEEP_SEEDS || "").split(",").filter(Boolean);
const ONLY_SEEDS = !!process.env.SWEEP_ONLY_SEEDS;
const WORKERS = Number(process.env.SWEEP_WORKERS || 4);
const MAX_PAGES = Number(process.env.SWEEP_MAX || 3000);
fs.mkdirSync(OUT, { recursive: true });
const host = new URL(BASE).hostname;
const tag = host.replace(/\..*$/, "");
const out = (name) => path.join(OUT, `${tag}-${name}.jsonl`);
const append = (name, rec) => fs.appendFileSync(out(name), JSON.stringify(rec) + "\n");
const readJsonl = (name) => fs.existsSync(out(name)) ? fs.readFileSync(out(name), "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l)) : [];

const env = Object.fromEntries(fs.readFileSync(new URL("../.env.local", import.meta.url), "utf8").split("\n")
  .filter((l) => l.includes("=") && !l.startsWith("#"))
  .map((l) => { const i = l.indexOf("="); return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^"|"$/g, "")]; }));
const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });

async function adminEmail() {
  const { data } = await admin.from("user_roles").select("user_id").eq("role", "admin").limit(1);
  return (await admin.auth.admin.getUserById(data[0].user_id)).data.user.email;
}
async function sessionCookies() {
  const { data, error } = await admin.auth.admin.generateLink({ type: "magiclink", email: await adminEmail() }); // creates a link, sends nothing
  if (error) throw error;
  const jar = [];
  const sb = createServerClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    cookies: { getAll: () => jar, setAll: (c) => c.forEach(({ name, value }) => { const i = jar.findIndex((x) => x.name === name); if (i >= 0) jar.splice(i, 1); if (value) jar.push({ name, value }); }) },
  });
  const v = await sb.auth.verifyOtp({ token_hash: data.properties.hashed_token, type: "magiclink" });
  if (v.error) throw v.error;
  return jar.map((c) => ({ ...c, domain: host, path: "/", secure: BASE.startsWith("https"), sameSite: "Lax" }));
}
async function newContext(browser, { signedIn, width = 1918 }) {
  const ctx = await browser.newContext({ viewport: { width, height: 1000 }, acceptDownloads: false });
  await ctx.addCookies([{ name: "htr_beta", value: `granted:${host.replace(/^www\./, "")}`, domain: `.${host.replace(/^www\./, "")}`, path: "/" }]);
  await ctx.addInitScript(() => { try { localStorage.setItem("htr-user-role", "all"); } catch {} });
  if (signedIn) await ctx.addCookies(await sessionCookies());
  return ctx;
}

// ── URL handling ─────────────────────────────────────────────────────────────
const SKIP_PATH = /^\/(api|studio|auth|_next|logout|signout|sign-out)(\/|$)|\.(pdf|m4a|mp3|wav|png|jpe?g|gif|svg|webp|zip|xml|txt|json|csv|docx?|xlsx?|pptx?)$/i;
const variants = new Map();
function normalize(href, from) {
  let u; try { u = new URL(href, BASE + from); } catch { return null; }
  if (u.hostname.replace(/^www\./, "") !== host.replace(/^www\./, "")) return null;
  if (SKIP_PATH.test(u.pathname)) return null;
  const p = u.pathname.replace(/\/$/, "") || "/";
  const q = [...u.searchParams.keys()].filter((k) => !/^(utm_|ref$|from$|next$|redirect)/.test(k)).sort().map((k) => `${k}=${u.searchParams.get(k)}`).join("&");
  const key = q ? `${p}?${q}` : p;
  if (q) { const s = variants.get(p) ?? new Set(); if (!s.has(key) && s.size >= 8) return null; s.add(key); variants.set(p, s); }
  return key;
}
function staticRoutes() {
  const res = [];
  const walk = (dir, rel) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (!e.isDirectory()) { if (e.name === "page.tsx") res.push(rel || "/"); continue; }
      if (e.name.startsWith("[") || e.name.startsWith("_") || e.name === "api" || e.name === "studio") continue;
      const seg = e.name.startsWith("(") ? "" : `/${e.name}`;
      walk(path.join(dir, e.name), rel + seg);
    }
  };
  walk(new URL("../app", import.meta.url).pathname, "");
  return [...new Set(res)];
}

// ── In-page checks ───────────────────────────────────────────────────────────
const BAD_TEXT = /could not find the|(relation|column|function) \S+ does not exist|schema cache|Application error|Internal Server Error|Something went wrong|Unhandled Runtime Error|This page could not be found|NaN%|undefined%|\[object Object\]/i;
function inspect() {
  const vis = (el) => el.checkVisibility ? el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) : el.getBoundingClientRect().width > 0;
  const desc = (el) => `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}.${(el.className?.toString() || "").split(/\s+/).slice(0, 4).join(".")} "${(el.innerText || "").trim().replace(/\s+/g, " ").slice(0, 50)}"`;
  const main = document.querySelector("main") || document.body;
  const text = main.innerText || "";
  const r = {};
  // Text crushed into a narrow column.
  r.squeezed = [];
  for (const el of main.querySelectorAll("p, li, div, span, td, dd, h1, h2, h3, h4, a, label, blockquote")) {
    const b = el.getBoundingClientRect();
    if (b.width <= 0 || b.width >= 110 || b.height < 250) continue;
    const words = (el.innerText || "").trim().split(/\s+/).length;
    if (words < 9 || !vis(el) || el.closest("details:not([open])")) continue;
    const cs = getComputedStyle(el);
    if (cs.writingMode.startsWith("vertical") || /matrix|rotate/.test(cs.transform)) continue;
    if (![...el.children].every((c) => getComputedStyle(c).display.startsWith("inline") || c.tagName === "BR")) continue;
    r.squeezed.push(desc(el) + ` w=${Math.round(b.width)} h=${Math.round(b.height)}`);
    if (r.squeezed.length >= 3) break;
  }
  // Sideways scroll: the page or the app scroll box wider than the screen.
  const box = document.getElementById("app-scroll");
  r.sideways = Math.max(document.documentElement.scrollWidth - innerWidth, box ? box.scrollWidth - box.clientWidth : 0);
  if (r.sideways > 2) {
    r.wideEls = [...document.querySelectorAll("body *")].filter((e) => { const b = e.getBoundingClientRect(); return b.right > innerWidth + 2 && b.width > 0 && vis(e) && !e.closest("[class*=overflow-x-auto],[class*=overflow-auto],[class*=overflow-x-scroll]"); })
      .filter((e, i, a) => !a.some((o) => o !== e && o.contains(e))).slice(0, 3).map(desc);
  }
  r.brokenImages = [...document.querySelectorAll("img")].filter((i) => vis(i) && i.complete && i.naturalWidth === 0).map((i) => i.getAttribute("src")).slice(0, 5);
  const ph = text.match(/.{0,30}(\bxxx\b|lorem ipsum|\bTODO\b|\bTBD\b|\{\{|\bundefined\b|\bNaN\b|\[object Object\]|null%).{0,30}/i);
  r.placeholder = ph ? ph[0].replace(/\s+/g, " ") : null;
  const bad = text.match(/.{0,40}(could not find the|does not exist|schema cache|Application error|Internal Server Error|Something went wrong|Unhandled Runtime Error|This page could not be found).{0,40}/i);
  r.errorText = bad ? bad[0].replace(/\s+/g, " ") : null;
  r.deadHashLinks = [...main.querySelectorAll('a[href="#"]')].filter(vis).map((a) => (a.innerText || a.getAttribute("aria-label") || "").trim().slice(0, 40)).slice(0, 5);
  r.missingAnchors = [...new Set([...document.querySelectorAll('a[href^="#"]')].map((a) => a.getAttribute("href").slice(1)).filter((id) => id && !document.getElementById(decodeURIComponent(id))))].slice(0, 5);
  // Inner scroll boxes big enough to be "the page": Back/Forward cannot restore those.
  r.innerScrollers = [...document.querySelectorAll("div, section, main, article")].filter((d) => {
    if (d.id === "app-scroll") return false;
    const s = getComputedStyle(d).overflowY;
    return (s === "auto" || s === "scroll") && d.clientHeight > innerHeight * 0.5 && d.scrollHeight > d.clientHeight + 200 && vis(d) && !d.closest("aside");
  }).slice(0, 2).map(desc);
  r.h1 = document.querySelector("h1")?.innerText?.replace(/\s+/g, " ").slice(0, 80) ?? null;
  r.textLen = text.length;
  r.links = [...new Set([...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")))];
  r.landed = location.pathname + location.search;
  return r;
}

async function visit(page, url, wait = 2500) {
  const errs = [], cons = [];
  const onErr = (e) => errs.push(String(e.message || e).slice(0, 200));
  const onCon = (m) => { if (m.type() === "error" && !/favicon|Failed to load resource: the server responded with a status of 4\d\d|ERR_BLOCKED_BY_CLIENT|Download the React DevTools/.test(m.text())) cons.push(m.text().slice(0, 200)); };
  page.on("pageerror", onErr); page.on("console", onCon);
  let status = 0, gotoError = null;
  try { const res = await page.goto(BASE + url, { waitUntil: "load", timeout: 60_000 }); status = res?.status() ?? 0; }
  catch (e) { gotoError = String(e.message).split("\n")[0].slice(0, 160); }
  // Client-rendered tools mount after "load": wait for the network to settle (capped), then a beat.
  await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
  await page.waitForTimeout(Math.min(wait, 1500));
  let info = {};
  try { info = await page.evaluate(inspect); } catch (e) { info = { inspectError: String(e).slice(0, 160) }; }
  page.off("pageerror", onErr); page.off("console", onCon);
  return { status, gotoError, pageErrors: errs.slice(0, 3), consoleErrors: cons.slice(0, 3), ...info };
}

// ── Phase: pages ─────────────────────────────────────────────────────────────
async function phasePages(browser) {
  const done = new Set(readJsonl("pages").map((r) => r.url));
  const xml = await (await fetch(BASE + "/sitemap.xml", { headers: { cookie: `htr_beta=granted:${host.replace(/^www\./, "")}` } })).text().catch(() => "");
  const start = ONLY_SEEDS ? SEEDS : ["/", ...SEEDS, ...staticRoutes(), ...[...xml.matchAll(/<loc>https?:\/\/[^/]+([^<]*)<\/loc>/g)].map((m) => m[1] || "/")];
  const seen = new Set();
  const queue = [];
  const push = (u) => { if (u && !seen.has(u) && seen.size < MAX_PAGES) { seen.add(u); queue.push(u); } };
  start.forEach((s) => push(normalize(s, "/")));
  for (const r of readJsonl("pages")) for (const l of r.links ?? []) if (!ONLY_SEEDS) push(normalize(l, r.url));
  console.log(`pages: ${queue.length} queued, ${done.size} already done`);
  const ctxD = await newContext(browser, { signedIn: true, width: 1918 });
  const ctxM = await newContext(browser, { signedIn: true, width: 390 });
  let n = 0;
  async function worker() {
    const pd = await ctxD.newPage(), pm = await ctxM.newPage();
    pd.on("dialog", (d) => d.dismiss().catch(() => {})); pm.on("dialog", (d) => d.dismiss().catch(() => {}));
    for (let url = queue.shift(); url; url = queue.shift()) {
      if (done.has(url)) continue;
      const d = await visit(pd, url);
      const m = await visit(pm, url);
      const rec = { url, desktop: { ...d, links: undefined }, mobile: { ...m, links: undefined }, links: d.links ?? [] };
      append("pages", rec);
      done.add(url);
      if (!ONLY_SEEDS) for (const l of rec.links) push(normalize(l, url));
      if (++n % 25 === 0) console.log(`pages: ${n} done, ${queue.length} queued`);
    }
  }
  await Promise.all(Array.from({ length: WORKERS }, worker));
  await ctxD.close(); await ctxM.close();
  console.log(`pages: finished, ${done.size} total`);
}

// ── Phase: signed out ────────────────────────────────────────────────────────
async function phaseSignedOut(browser) {
  const done = new Set(readJsonl("signedout").map((r) => r.url));
  const queue = readJsonl("pages").map((r) => r.url).filter((u) => !done.has(u));
  const ctx = await newContext(browser, { signedIn: false });
  async function worker() {
    const p = await ctx.newPage();
    for (let url = queue.shift(); url; url = queue.shift()) {
      let status = 0, err = null;
      try { const res = await p.goto(BASE + url, { waitUntil: "load", timeout: 60_000 }); status = res?.status() ?? 0; } catch (e) { err = String(e.message).split("\n")[0].slice(0, 120); }
      await p.waitForTimeout(1200);
      const landed = await p.evaluate(() => location.pathname + location.search).catch(() => null);
      const text = await p.evaluate(() => (document.querySelector("main") || document.body).innerText.slice(0, 4000)).catch(() => "");
      const bad = text.match(/.{0,40}(could not find the|does not exist|Application error|Internal Server Error|Something went wrong|Unhandled Runtime Error).{0,40}/i);
      append("signedout", { url, status, err, landed, errorText: bad ? bad[0] : null, gatedMessage: /sign in|log in|create (a free )?account|members only|subscribe/i.test(text.slice(0, 1500)) });
    }
  }
  await Promise.all(Array.from({ length: WORKERS + 2 }, worker));
  await ctx.close();
  console.log("signedout: finished");
}

// ── Phase: buttons ───────────────────────────────────────────────────────────
const UNSAFE = /delete|remove|sign ?out|log ?out|subscri|submit|send|\bpay|checkout|purchase|upgrade|billing|portal|reset|clear|erase|revoke|\bban\b|publish|\bsave|bookmark|library|upload|import|enrol|start (the )?course|start learning|mark .*complete|\bcomplete\b|\bpost\b|reply|comment|create|new thread|invite|share|copy|download|export|print|\bask\b|chat|generate|analy[sz]e|summari[sz]e|\bai\b|record|\bmic\b|voice|speak|listen|play|pause|narrat|follow|\blike\b|vote|\brate\b|feedback|report|contact|request|apply|\bjoin|register|sign ?up|sign ?in|log ?in|password|e-?mail|notify|cancel|accept|approve|confirm|verify|connect|sync|refresh|regenerate|retry|install|tester|beta|feedback|grade|quiz answer|check answer/i;
async function phaseButtons(browser) {
  const done = new Set(readJsonl("buttons").map((r) => r.url));
  const queue = readJsonl("pages").filter((r) => r.desktop.status < 400 && !r.desktop.gotoError).map((r) => r.url)
    .filter((u) => !done.has(u) && !/^\/(admin|studio)(\/|$)/.test(u));
  const ctx = await newContext(browser, { signedIn: true, width: 1918 });
  async function worker() {
    const p = await ctx.newPage();
    p.on("dialog", (d) => d.dismiss().catch(() => {}));
    // Only windows a CLICK opens (window.open / target=_blank) are closed — never the worker's own tab.
    p.on("popup", (pop) => { setTimeout(() => pop.close().catch(() => {}), 1500); });
    for (let url = queue.shift(); url; url = queue.shift()) {
      const rec = { url, clicked: 0, skipped: [], problems: [], navigated: [] };
      const errs = []; const onErr = (e) => errs.push(String(e.message || e).slice(0, 200)); p.on("pageerror", onErr);
      try {
        await p.goto(BASE + url, { waitUntil: "load", timeout: 60_000 });
        await p.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {}); await p.waitForTimeout(1500);
        const list = async () => p.evaluate(() => {
          const vis = (el) => el.checkVisibility ? el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) : true;
          const main = document.querySelector("main") || document.body;
          return [...main.querySelectorAll('button, [role="button"], [role="tab"], summary, [role="switch"], [role="checkbox"]')]
            .filter((b) => vis(b) && !b.disabled && !b.closest("header, footer, aside, nav[aria-label*=readcrumb]"))
            .map((b, i) => { b.setAttribute("data-sweep-i", String(i)); return { i, text: (b.innerText || b.getAttribute("aria-label") || b.getAttribute("title") || "").trim().replace(/\s+/g, " ").slice(0, 60) }; });
        });
        let items = await list();
        const seenText = new Set();
        for (let k = 0; k < items.length && rec.clicked < 40; k++) {
          const it = items[k];
          if (!it.text) { rec.skipped.push("(no label)"); continue; }
          if (UNSAFE.test(it.text)) { rec.skipped.push(it.text); continue; }
          if (seenText.has(it.text)) continue; seenText.add(it.text);
          const before = errs.length;
          // Re-find by label right before clicking: an earlier click can re-render the page and drop markers.
          const found = await p.evaluate((label) => {
            const vis = (el) => el.checkVisibility ? el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) : true;
            const main = document.querySelector("main") || document.body;
            const el = [...main.querySelectorAll('button, [role="button"], [role="tab"], summary, [role="switch"], [role="checkbox"]')]
              .find((b) => vis(b) && !b.disabled && !b.closest("header, footer, aside") && (b.innerText || b.getAttribute("aria-label") || b.getAttribute("title") || "").trim().replace(/\s+/g, " ").slice(0, 60) === label);
            if (!el) return false;
            document.querySelectorAll("[data-sweep-target]").forEach((x) => x.removeAttribute("data-sweep-target"));
            el.setAttribute("data-sweep-target", "1");
            return true;
          }, it.text).catch(() => false);
          if (!found) { rec.notFound = (rec.notFound ?? 0) + 1; continue; }
          const tgt = p.locator('[data-sweep-target="1"]');
          // A sticky bar or floating button can sit over the target; retry forced (this is a crash test, not a UX test).
          try { await tgt.click({ timeout: 3000 }); } catch { try { await tgt.click({ timeout: 3000, force: true }); } catch { rec.clickFailed = [...(rec.clickFailed ?? []), it.text].slice(0, 10); continue; } }
          rec.clicked++;
          await p.waitForTimeout(700);
          const now = await p.evaluate(() => location.pathname + location.search).catch(() => url);
          const bad = await p.evaluate(() => { const t = (document.querySelector("main") || document.body).innerText; const m = t.match(/.{0,40}(Application error|Internal Server Error|Something went wrong|Unhandled Runtime Error|NaN%|undefined%|\[object Object\]).{0,40}/i); return m ? m[0] : null; }).catch(() => null);
          if (errs.length > before) rec.problems.push({ button: it.text, crash: errs.slice(before).join(" | ") });
          if (bad) rec.problems.push({ button: it.text, errorText: bad });
          await p.keyboard.press("Escape").catch(() => {});
          if (now.split("?")[0] !== url.split("?")[0]) {
            rec.navigated.push({ button: it.text, to: now });
            await p.goto(BASE + url, { waitUntil: "load", timeout: 60_000 }).catch(() => {}); await p.waitForTimeout(1500);
            items = await list();
          }
        }
        // ── Inputs: sliders to min and max, every dropdown option, extreme numbers, checkboxes. ──
        await p.goto(BASE + url, { waitUntil: "load", timeout: 60_000 });
        await p.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {}); await p.waitForTimeout(1000);
        const junk = () => p.evaluate(() => ((document.querySelector("main") || document.body).innerText.match(/\bNaN\b|\bInfinity\b|\bundefined\b|\[object Object\]/g) || []).length).catch(() => 0);
        const baseJunk = await junk();
        const controls = await p.evaluate(() => {
          const vis = (el) => el.checkVisibility ? el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) : true;
          const main = document.querySelector("main") || document.body;
          return [...main.querySelectorAll('input[type="range"], select, input[type="number"], input[type="checkbox"]')]
            .filter((el) => vis(el) && !el.disabled && !el.closest("header, footer, aside, form[action]"))
            .slice(0, 25).map((el, i) => {
              el.setAttribute("data-sweep-c", String(i));
              const label = (el.labels?.[0]?.innerText || el.getAttribute("aria-label") || el.name || el.id || "").trim().replace(/\s+/g, " ").slice(0, 50);
              return { i, kind: el.tagName === "SELECT" ? "select" : el.type, label, min: el.min, max: el.max,
                options: el.tagName === "SELECT" ? [...el.options].map((o) => o.value).slice(0, 5) : [] };
            });
        }).catch(() => []);
        rec.controls = controls.length;
        for (const c of controls) {
          if (UNSAFE.test(c.label)) continue;
          const loc = p.locator(`[data-sweep-c="${c.i}"]`);
          const tries = c.kind === "range" ? [c.min || "0", c.max || "100"]
            : c.kind === "select" ? c.options
            : c.kind === "number" ? ["0", "999999999", ""]
            : ["toggle", "toggle"];
          for (const v of tries) {
            const before = errs.length;
            try {
              if (c.kind === "select") await loc.selectOption(v, { timeout: 3000 });
              else if (c.kind === "checkbox") await loc.click({ timeout: 3000, force: true });
              else await loc.fill(v, { timeout: 3000 });
            } catch { continue; }
            await p.waitForTimeout(400);
            const j = await junk();
            if (errs.length > before) rec.problems.push({ control: `${c.kind} "${c.label}" = ${v}`, crash: errs.slice(before).join(" | ") });
            else if (j > baseJunk) rec.problems.push({ control: `${c.kind} "${c.label}" = ${v}`, junkText: `${j - baseJunk} new NaN/Infinity/undefined on the page` });
          }
        }
      } catch (e) { rec.problems.push({ pageError: String(e.message).split("\n")[0].slice(0, 160) }); }
      p.off("pageerror", onErr);
      append("buttons", rec);
    }
  }
  await Promise.all(Array.from({ length: WORKERS }, worker));
  await ctx.close();
  console.log("buttons: finished");
}

// ── Phase: external links ────────────────────────────────────────────────────
async function phaseExternal() {
  const done = new Set(readJsonl("external").map((r) => r.href));
  const from = new Map();
  for (const r of readJsonl("pages")) for (const l of r.links ?? []) if (/^https?:\/\//.test(l) && new URL(l).hostname.replace(/^www\./, "") !== host.replace(/^www\./, "")) { if (!from.has(l)) from.set(l, r.url); }
  const queue = [...from.keys()].filter((h) => !done.has(h));
  console.log(`external: ${queue.length} to check`);
  async function worker() {
    for (let href = queue.shift(); href; href = queue.shift()) {
      let status = 0, err = null;
      try {
        const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 30_000);
        const res = await fetch(href, { redirect: "follow", signal: ctrl.signal, headers: { "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36", accept: "text/html,application/pdf,*/*" } });
        status = res.status; clearTimeout(t); res.body?.cancel().catch(() => {});
      } catch (e) { err = String(e.cause?.code || e.message).slice(0, 120); }
      append("external", { href, status, err, foundOn: from.get(href) });
    }
  }
  await Promise.all(Array.from({ length: 8 }, worker));
  console.log("external: finished");
}

const browser = await chromium.launch();
try {
  if (PHASE === "pages" || PHASE === "all") await phasePages(browser);
  if (PHASE === "signedout" || PHASE === "all") await phaseSignedOut(browser);
  if (PHASE === "buttons" || PHASE === "all") await phaseButtons(browser);
  if (PHASE === "external" || PHASE === "all") await phaseExternal();
} finally { await browser.close(); }
