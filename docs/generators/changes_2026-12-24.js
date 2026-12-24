// One printable sheet for 24 December 2026: the homepage intro video.
//   node changes_2026-12-24.js ../HTR_Documentation_Changes_2026-12-24.docx
// ONE changes document per round, never reissued guides (author rule 2026-11-29).
// "Was" text below is the "Now" text of changes_2026-11-29.js.
const { P, H1, B, table, box, gap, titlePage, build, OK_FILL } = require("./docstyle");

const c = [];
const add = (...x) => c.push(...x.flat());
const changes = (rows) => table(["Section", "Was", "Now"], rows, [18, 34, 48]);

add(
  titlePage("Documentation Changes, 24 December 2026", null, [
    "The one document for 24 December: a two-minute introduction video on the home page, and every line it changes in your guides. Keep it with the 29 November sheet; where a guide on paper and this sheet disagree, this sheet is right.",
  ], "24 December 2026"),
  box("Which editions this updates", [
    "**Ecosystem, User and Operations Guide** dated 14 November 2026 (with the 29 November sheet).",
    "**Master Documentation Set** dated 23 November 2026 (with the 29 November sheet).",
    "**Testing Guide** dated 28 November 2026 (one new step).",
    "The **Infrastructure Inventory** gains one storage location (section 3 below).",
  ], OK_FILL),
  gap(),
  H1("What changed on the site, in plain words"),
  B("**Home page, “Start here” strip.** A fourth button, “▶ Watch the tour · 2 min”, sits after Read the book · Start learning · Explore the tools. It opens a 2 minute 14 second video over the page; Close, the Esc key or a click outside the video closes it. Nothing on the page was moved or removed, and the first view still fits one screen (on a phone the button shares the second row with Explore the tools)."),
  B("**What the video shows.** Written for first-time visitors: the five pillars in order, the Research Lab (the HTR Simulator replaying OneCare and then “the same ambition, in order”, the Medicaid Eligibility Simulator, the Investment Tracker, The Wire, CalAIM), the Academy (25 courses, 417 lessons, the Start Here course) and the book (/book and the chapter reader). It is real footage of the live site with a synthetic (Piper) voice and captions on screen, so it works with the sound off."),
  B("**Where it lives.** The video file is in Supabase Storage, public bucket “site-media”, file intro/HTR_Intro.mp4, so it does not add to every Vercel deployment. A copy is on your Desktop as HTR_Intro.mp4. The script is docs/video/intro_script_v1.md."),
  B("**When the site changes enough that the video is out of date,** it is rebuilt, not edited by hand: from the frontend folder, node scripts/video/capture.mjs <folder>, then node scripts/video/build.mjs <folder> <work folder> <output.mp4>, then node scripts/upload-intro-video.mjs <output.mp4> <poster.jpg>. The narration text is inside build.mjs."),
  gap(),
  H1("1. Ecosystem, User and Operations Guide (14 November)"),
  changes([
    ["2.2 Finding your way, Home page", "A “Start here” strip at the top (one line on the five pillars, Read the book · Start learning · Explore the tools, a small Five-Pillar Map; …", "A “Start here” strip at the top (one line on the five pillars, Read the book · Start learning · Explore the tools · Watch the tour (a 2-minute introduction video), a small Five-Pillar Map; …"],
  ]),
  gap(),
  H1("2. Master Documentation Set (23 November)"),
  changes([
    ["8.1 Getting in, home page", "…(the five pillars in one line, Read the book · Start learning · Explore the tools, a small Five-Pillar Map, …", "…(the five pillars in one line, Read the book · Start learning · Explore the tools · Watch the tour, a small Five-Pillar Map, …"],
  ]),
  gap(),
  H1("3. Infrastructure Inventory (14 November)"),
  changes([
    ["Supabase, Storage (add a line)", "—", "Bucket site-media (public): the homepage intro video, intro/HTR_Intro.mp4, about 18 MB. Created 24 December 2026"],
  ]),
  gap(),
  H1("4. Testing Guide (28 November): new step"),
  changes([
    ["1.4c (new)", "—", "On the home page press “Watch the tour”: the video opens and plays with sound and captions. Press Esc: it closes and the page is where you left it"],
  ]),
);

build(process.argv[2], "Documentation Changes 24 December 2026", "HTR · Documentation Changes", c, "24 December 2026");
console.log("wrote", process.argv[2]);
