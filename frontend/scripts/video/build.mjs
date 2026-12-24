// Build the HTR intro video (first-time visitors, standalone MP4, 1920x1080 @30fps).
//
// Inputs:  live-site screenshots from scripts/video/capture.mjs (SHOTS dir).
// Voice:   Piper (repo .piper-venv + .piper-voices), one WAV per scene.
// Cards and captions: HTML rendered to PNG by Playwright.
// Assembly: ffmpeg (no drawtext/libass on this machine, so captions are PNG overlays).
//
// Run from frontend/:
//   node scripts/video/build.mjs <shotsDir> <workDir> <out.mp4> [sceneId ...]
// Passing scene ids rebuilds only those scenes (and still concatenates all).
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const [SHOTS, WORK, OUT, ...ONLY] = process.argv.slice(2).map((a, i) => (i < 3 ? resolve(a) : a));
const REPO = resolve("..");
const PIPER = join(REPO, ".piper-venv/bin/piper");
const VOICE = join(REPO, ".piper-voices/en_US-lessac-medium.onnx");
const W = 1920, H = 1080, FPS = 30, LEAD = 0.5, TAIL = 0.8, XF = 0.6;
for (const d of ["audio", "cards", "caps", "scenes"]) mkdirSync(join(WORK, d), { recursive: true });

const NAVY = "#020618";
const PILLARS = [
  ["Policy", "#3b82f6"], ["Technology", "#6366f1"], ["Economics", "#10b981"],
  ["Clinical", "#ef4444"], ["Operations", "#f59e0b"],
];

// ── Script (v2: v1 as approved, with the fact corrections noted in docs/video) ──
// say = what Piper reads; cap = caption text (defaults to say).
// seg: { img, y0, y1, frac } pans the screenshot from y0 to y1; { card } is a title card.
const SCENES = [
  { id: "s01", card: "title",
    say: "Welcome to Health Transformation Review: a place to understand how a health system actually changes, and why most attempts don't." },
  { id: "s02", segs: [{ img: "home", y0: 0, y1: 1065, frac: 1 }],
    say: "Health reform usually fails for the same reason: the right ideas, done in the wrong order. H.T.R. is built around one question. What has to be true before the next step can work?",
    cap: "Health reform usually fails for the same reason: the right ideas, done in the wrong order. HTR is built around one question. What has to be true before the next step can work?" },
  { id: "s03", segs: [
      { img: "fw_0", frac: 0.16 }, { img: "fw_Policy", frac: 0.13 }, { img: "fw_Technology", frac: 0.13 },
      { img: "fw_Economics", frac: 0.15 }, { img: "fw_Clinical", frac: 0.13 }, { img: "fw_Operations", frac: 0.30 }],
    say: "The answer is five pillars, taken in order. Policy sets the rules. Technology makes the data flow. Economics changes how care is paid for. Clinical redesigns the care itself. And Operations makes it run, day after day. When a pillar is missing, everything downstream stalls." },
  { id: "s04", card: "section", eyebrow: "Part one", title: "The Research Lab", sub: "45 tools across the five pillars",
    say: "Everything on the platform is organised around that sequence, starting with the Research Lab." },
  { id: "s05", segs: [
      { img: "lab", y0: 0, y1: 640, frac: 0.30 },
      { img: "sim_full_a", y0: 0, y1: 1440, frac: 0.30 },
      { img: "sim_full_b", y0: 1440, y1: 1440, frac: 0.40 }],
    say: "The Lab holds more than forty working tools. The H.T.R. Simulator shows where a state is ready to move, and where it is still blocked. Here it replays Vermont's OneCare attempt, then the same ambition, taken in order.",
    cap: "The Lab holds more than forty working tools. The HTR Simulator shows where a state is ready to move, and where it is still blocked. Here it replays Vermont's OneCare attempt, then the same ambition, taken in order." },
  { id: "s06", segs: [
      { img: "medicaid", frac: 0.5 },
      { img: "invest", y0: 0, y1: 420, frac: 0.5 }],
    say: "The Medicaid Eligibility Simulator takes five short questions to show which Vermont Medicaid programs you may qualify for. The Investment Tracker shows where funding is running ahead of the sequence." },
  { id: "s07", segs: [
      { img: "wire", y0: 0, y1: 500, frac: 0.5 },
      { img: "california", y0: 0, y1: 520, frac: 0.5 }],
    say: "The Wire brings in the day's health policy news, along with Vermont's health reform bills. Vermont is the main teaching case throughout, with California alongside it.",
    cap: "The Wire brings in the day's health-policy news, along with Vermont's health-reform bills. Vermont is the main teaching case throughout, with California alongside it." },
  { id: "s08", card: "section", eyebrow: "Part two", title: "The Academy", sub: "25 courses · 417 lessons",
    say: "When you want to go deeper, there's the Academy." },
  { id: "s09", segs: [
      { img: "tracks", y0: 0, y1: 1100, frac: 0.42 },
      { img: "starthere", y0: 0, y1: 0, frac: 0.22 },
      { img: "lesson", y0: 0, y1: 560, frac: 0.36 }],
    say: "Twenty-five courses and more than four hundred lessons, from Medicaid and Medicare basics to value-based care, interoperability and hospital finance. Every course is anchored in the five pillars, and the Start Here course shows how the book, the tools and the Academy fit together." },
  { id: "s10", card: "section", eyebrow: "Part three", title: "The Book", sub: "Transforming Healthcare · 16 chapters",
    say: "And underneath it all is the book." },
  { id: "s11", segs: [
      { img: "book", y0: 0, y1: 0, frac: 0.42 },
      { img: "read3", y0: 0, y1: 700, frac: 0.58 }],
    say: "Transforming Healthcare sets out the full framework in sixteen chapters, with Vermont as the proving ground. You can read it, or listen to it, right here, chapter by chapter, with the matching tools listed beside the text." },
  { id: "s12", card: "end",
    say: "New here? Start with the Start Here course in the Academy. Five lessons take you through the framework, the book and the tools. Welcome to H.T.R.",
    cap: "New here? Start with the Start Here course in the Academy. Five lessons take you through the framework, the book and the tools. Welcome to HTR." },
];

const run = (cmd, args) => execFileSync(cmd, args, { stdio: ["pipe", "pipe", "pipe"], maxBuffer: 1 << 26 }).toString();
const probe = (f, entry) => run("ffprobe", ["-v", "error", "-show_entries", entry, "-of", "csv=p=0", f]).trim();
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

// ── 1. Narration ──
for (const s of SCENES) {
  const wav = join(WORK, "audio", `${s.id}.wav`);
  if (!existsSync(wav) || ONLY.includes(s.id)) {
    execFileSync(PIPER, ["--model", VOICE, "--length_scale", "1.06", "--sentence_silence", "0.35", "--output_file", wav], { input: s.say });
  }
  s.audio = wav;
  s.adur = parseFloat(probe(wav, "format=duration"));
  s.dur = +(LEAD + s.adur + TAIL).toFixed(3);
}

// ── 2. Captions: sentence chunks, long ones split at a comma; timed by character share ──
function chunks(text) {
  const out = [];
  for (const sent of text.split(/(?<=[.?!])\s+/)) {
    if (sent.length <= 95) { out.push(sent); continue; }
    const commas = [...sent.matchAll(/, /g)].map((m) => m.index);
    const mid = sent.length / 2;
    const cut = commas.sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid))[0];
    if (cut === undefined) out.push(sent);
    else out.push(sent.slice(0, cut + 1), sent.slice(cut + 2));
  }
  return out;
}

// ── 3. Render cards + caption PNGs ──
// Single quotes only: this string goes inside style="..." attributes.
const FONT = `-apple-system, 'SF Pro Display', 'Helvetica Neue', Arial, sans-serif`;
const dots = PILLARS.map(([n, c], i) =>
  `<div style="display:flex;align-items:center;gap:14px"><span style="width:44px;height:44px;border-radius:50%;background:${c};color:#fff;font-weight:800;font-size:22px;display:flex;align-items:center;justify-content:center">${i + 1}</span><span style="color:#e2e8f0;font-size:30px;font-weight:600">${n}</span></div>`
).join(`<span style="color:#475569;font-size:30px">→</span>`);
const bg = `background:radial-gradient(1200px 700px at 80% 10%, #2c2c76 0%, transparent 60%), linear-gradient(135deg, ${NAVY} 0%, #2a3244 100%)`;
const shell = (inner) => `<html><body style="margin:0;width:${W}px;height:${H}px;${bg};font-family:${FONT};display:flex;flex-direction:column;justify-content:center;padding:0 160px;box-sizing:border-box">${inner}</body></html>`;
const eyebrow = (t) => `<div style="color:#fbbf24;font-size:26px;font-weight:800;letter-spacing:6px;text-transform:uppercase;margin-bottom:28px">${esc(t)}</div>`;
function cardHtml(s) {
  if (s.card === "title") return shell(
    eyebrow("Health Transformation Review") +
    `<div style="color:#fff;font-size:120px;font-weight:900;line-height:1.02;letter-spacing:-3px">A guided<br>first look</div>` +
    `<div style="display:flex;align-items:center;gap:22px;margin-top:80px">${dots}</div>`);
  if (s.card === "section") return shell(
    eyebrow(s.eyebrow) +
    `<div style="color:#fff;font-size:130px;font-weight:900;letter-spacing:-3px">${esc(s.title)}</div>` +
    `<div style="color:#cbd5e1;font-size:44px;font-weight:500;margin-top:30px">${esc(s.sub)}</div>`);
  return shell(
    eyebrow("New here?") +
    `<div style="color:#fff;font-size:130px;font-weight:900;letter-spacing:-3px">Start Here</div>` +
    `<div style="color:#cbd5e1;font-size:44px;font-weight:500;margin-top:24px">Academy → Start Here · 5 lessons</div>` +
    `<div style="margin-top:90px;display:inline-block;color:#fff;font-size:52px;font-weight:700;border-top:3px solid #fbbf24;padding-top:30px;align-self:flex-start">healthtransformationreview.org</div>`);
}
const capHtml = (t) => `<html><body style="margin:0;width:${W}px;height:${H}px;background:transparent;font-family:${FONT};display:flex;align-items:flex-end;justify-content:center">
  <div style="margin-bottom:64px;max-width:1500px;background:rgba(2,6,24,0.84);color:#fff;font-size:40px;line-height:1.3;font-weight:500;padding:18px 34px;border-radius:14px;text-align:center">${esc(t)}</div></body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H } });
for (const s of SCENES) {
  if (ONLY.length && !ONLY.includes(s.id)) continue;
  if (s.card) {
    await page.setContent(cardHtml(s)); await page.waitForTimeout(150);
    await page.screenshot({ path: join(WORK, "cards", `${s.id}.png`) });
  }
  const parts = chunks(s.cap ?? s.say);
  const total = parts.reduce((n, p) => n + p.length, 0);
  let t = LEAD;
  s.caps = [];
  for (let i = 0; i < parts.length; i++) {
    const len = (parts[i].length / total) * s.adur;
    const png = join(WORK, "caps", `${s.id}_${i}.png`);
    await page.setContent(capHtml(parts[i])); await page.waitForTimeout(80);
    await page.screenshot({ path: png, omitBackground: true });
    s.caps.push({ png, a: +t.toFixed(3), b: +(i === parts.length - 1 ? s.dur - 0.25 : t + len).toFixed(3) });
    t += len;
  }
}
await browser.close();

// ── 4. One clip per scene ──
for (const s of SCENES) {
  const clip = join(WORK, "scenes", `${s.id}.mp4`);
  s.clip = clip;
  if (ONLY.length && !ONLY.includes(s.id)) continue;
  const segs = s.card ? [{ file: join(WORK, "cards", `${s.id}.png`), frac: 1 }] :
    s.segs.map((g) => ({ ...g, file: join(SHOTS, `${g.img}.png`) }));
  const d = segs.map((g) => g.frac * s.dur);
  const args = ["-y", "-v", "error"];
  const fc = [];
  segs.forEach((g, i) => {
    const L = d[i] + (i < segs.length - 1 ? XF : 0);
    const ih = parseInt(probe(g.file, "stream=height"));
    let y0 = Math.min(g.y0 ?? 0, ih - H), y1 = Math.min(g.y1 ?? g.y0 ?? 0, ih - H);
    // Pre-crop tall pages to just the panned band: decoding a 10k-px PNG per frame is very slow.
    const top = Math.min(y0, y1), bandH = Math.abs(y1 - y0) + H;
    if (!s.card && ih > bandH) {
      const band = join(WORK, "crops", `${s.id}_${i}.png`);
      mkdirSync(join(WORK, "crops"), { recursive: true });
      run("ffmpeg", ["-y", "-v", "error", "-i", g.file, "-vf", `crop=${W}:${bandH}:0:${top}`, band]);
      g.file = band; y0 -= top; y1 -= top;
    }
    // smoothstep pan from y0 to y1 across the segment
    const p = `min(t/${L.toFixed(3)},1)`;
    const y = `${y0}+(${y1 - y0})*(3*pow(${p},2)-2*pow(${p},3))`;
    args.push("-loop", "1", "-framerate", String(FPS), "-t", L.toFixed(3), "-i", g.file);
    fc.push(`[${i}:v]crop=w=${W}:h=${H}:x=0:y='${y}',setsar=1,format=yuv420p[v${i}]`);
  });
  let last = "v0", acc = 0;
  for (let i = 1; i < segs.length; i++) {
    acc += d[i - 1];
    fc.push(`[${last}][v${i}]xfade=transition=fade:duration=${XF}:offset=${acc.toFixed(3)}[x${i}]`);
    last = `x${i}`;
  }
  let n = segs.length;
  for (const c of s.caps) {
    args.push("-loop", "1", "-framerate", String(FPS), "-t", s.dur.toFixed(3), "-i", c.png);
    fc.push(`[${last}][${n}:v]overlay=0:0:enable='between(t,${c.a},${c.b})'[o${n}]`);
    last = `o${n}`; n++;
  }
  fc.push(`[${last}]fade=t=in:st=0:d=0.35,fade=t=out:st=${(s.dur - 0.35).toFixed(3)}:d=0.35,format=yuv420p[vout]`);
  args.push("-i", s.audio);
  fc.push(`[${n}:a]aresample=48000,adelay=${LEAD * 1000}|${LEAD * 1000},apad,atrim=0:${s.dur.toFixed(3)},afade=t=out:st=${(s.dur - 0.3).toFixed(3)}:d=0.3[aout]`);
  args.push("-filter_complex", fc.join(";"), "-map", "[vout]", "-map", "[aout]",
    "-t", s.dur.toFixed(3), "-r", String(FPS), "-c:v", "libx264", "-preset", "medium", "-crf", "18",
    "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-ac", "2", clip);
  run("ffmpeg", args);
  console.log(`${s.id}  ${s.dur.toFixed(2)}s  (${s.caps.length} captions)`);
}

// ── 5. Concatenate ──
const list = join(WORK, "concat.txt");
writeFileSync(list, SCENES.map((s) => `file '${s.clip}'`).join("\n") + "\n");
run("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", list, "-c", "copy", "-movflags", "+faststart", OUT]);
console.log("OUT", OUT, probe(OUT, "format=duration") + "s");
writeFileSync(join(WORK, "timeline.json"), JSON.stringify(SCENES.map(({ id, dur, caps }) => ({ id, dur, caps })), null, 2));
