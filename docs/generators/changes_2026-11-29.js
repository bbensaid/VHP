// One printable sheet listing every change made on 29 November 2026 that touches the author's
// printed guides, so the author prints this instead of reprinting them.
//   node changes_2026-11-29.js ../Testing_Round_2026-11-29/0_HTR_Documentation_Changes_2026-11-29.docx
// Built from the same day's edits to ops_guide.js, master_b.js, testing_guide.js and lib/chart-keys.ts.
const { P, H1, B, table, box, gap, titlePage, build, OK_FILL } = require("./docstyle");

const c = [];
const add = (...x) => c.push(...x.flat());
const changes = (rows) => table(["Section", "Was", "Now"], rows, [18, 34, 48]);

add(
  titlePage("Documentation Changes, 29 November 2026", null, [
    "Every change made to your guides on 29 November. Keep this sheet with the 28 November sheet instead of reprinting the guides. Where a guide on paper and this sheet disagree, this sheet is right.",
  ], "29 November 2026"),
  box("Which editions this updates", [
    "**Ecosystem, User and Operations Guide** dated 14 November 2026.",
    "**Master Documentation Set** dated 23 November 2026.",
    "**Testing Guide**: reissued as 29 November (print the new one; it replaces the 28 November edition).",
    "**Reading the Platform**: reissued as 29 November (one sentence changed, see section 4).",
    "The **Infrastructure Inventory** and the **Content Production Guide** did not change.",
  ], OK_FILL),
  gap(),
  H1("What changed on the site, in plain words"),
  B("**Home page, top.** A “Start here” strip: “The five pillars of health transformation, in sequence.”, three buttons (Read the book · Start learning · Explore the tools) and a small Five-Pillar Map. The map follows the briefing on screen; clicking a pillar opens its briefing."),
  B("**Home page, briefings.** One slide at a time: headline, one key figure, the briefing button and the Book/Course/Tool links. The summary, the other two figures and the sources are under “More on this pillar”. The slides no longer move by themselves; they move when you press Play or pick a pillar."),
  B("**Home page fits one screen.** The strip and the briefings fit without scrolling on 1280×800, 1440×900 and 1920×1080 screens and on a phone (390×844)."),
  B("**Pick up where you left off.** A returning visitor sees a dark bar at the top naming the last lesson, course, book chapter, Research Lab tool or briefing they opened, with a link back. It is kept in that visitor's browser only; nothing is sent anywhere."),
  B("**Your role choice now shapes the home page.** The role picked on Welcome opens the briefings on that role's pillar (e.g. Clinician → Clinical) and the strip suggests one tool (“For a Clinician (MD, NP, PA): Clinical Quality Optimizer →”, with a “change” link). “Show Me Everything” keeps the standard page."),
  B("**Quick-start cards.** “Start Learning” and “Analyze Data” were removed (they repeated the strip's Start learning and Explore the tools). “Explore Intelligence” and “Talk to an Advisor” stay."),
  B("**Community First (on /values and /mission)** now reads: “Transformation is only meaningful if it improves outcomes for the patients and communities it serves — all of them. We hold every analysis accountable to everyone it affects, rural and urban, insured and uninsured, young and old, and we check that no group is made worse off along the way.” The old text spoke only of “communities that have historically been left behind”."),
  B("**Sign out** is in the header next to Account on every page (on a phone, in the ☰ menu), as well as on /account."),
  B("**Also today (no guide text affected):** the Five-Pillar Map looks the same on every page; the Company menu uses normal-case 13 px text; the Act 167, CalAIM and Oregon simulators score the book's five pillars with Equity shown separately; every chart has a “How to read this chart” box."),
  gap(),
);

add(
  H1("1. Ecosystem, User and Operations Guide (14 November)"),
  changes([
    ["2.1 Getting in, Welcome", "The choice tells the AI Analyst who it is talking to, so its answers fit that role. To change it, open /welcome again", "…so its answers fit that role, and the home page opens on the pillar that matters most to that role and suggests one tool for it. To change it, open /welcome again (or press “change” on the home page)"],
    ["2.2 Finding your way, Home page", "The five 2026 pillar briefings (top), quick-start cards, The Wire …, platform capabilities, trending topics", "A “Start here” strip at the top (one line on the five pillars, Read the book · Start learning · Explore the tools, a small Five-Pillar Map; returning visitors first see “Pick up where you left off”), then the five 2026 pillar briefings (they move only when you press Play or pick a pillar), two quick-start cards (Explore Intelligence, Talk to an Advisor), The Wire …, platform capabilities, trending topics"],
  ]),
  gap(),
);

add(
  H1("2. Master Documentation Set (23 November)"),
  changes([
    ["8.1 Getting in, Welcome", "…“show me everything”); it tunes the AI Analyst", "…“show me everything”); it tunes the AI Analyst and the home page (first briefing and one suggested tool)"],
    ["8.1 Getting in, home page", "The home page shows the five 2026 pillar briefings, quick-start cards, The Wire (live headlines) and trending topics", "The home page opens with a “Start here” strip (the five pillars in one line, Read the book · Start learning · Explore the tools, a small Five-Pillar Map, and “Pick up where you left off” for returning visitors), then the five 2026 pillar briefings, two quick-start cards, The Wire (live headlines) and trending topics"],
  ]),
  gap(),
);

add(
  H1("3. Testing Guide (reissued 29 November)"),
  changes([
    ["Cover box", "What changed 27–28 November", "27–29 November: adds the home page and the header Sign out"],
    ["1.4", "The home page: the 2026 pillar briefings at the top, then quick-start cards and The Wire news", "The “Start here” strip, then the briefings, two quick-start cards and The Wire. With a role chosen, the briefings open on that role's pillar and the strip shows “For a <your role>: <tool> →”"],
    ["1.4a (new)", "—", "Wait 15 seconds: the briefings do not move. Press Play: they advance every 10 seconds. Click a pillar on the small map: its briefing opens"],
    ["1.4b (new)", "—", "Open a chapter or a Research Lab tool, go back home: “Pick up where you left off” names it and links back"],
    ["3.1", "On /account, press Sign out", "Press Sign out in the header next to Account (phone: in the ☰ menu); /account has one too"],
  ]),
  gap(),
);

add(
  H1("4. Reading the Platform (reissued 29 November)"),
  changes([
    ["Part 3, The five-pillar framework, Five-Pillar Map, Where", "/about/framework (interactive), homepage hero, briefings (static)", "/about/framework (interactive), the homepage “Start here” strip (follows the briefing on screen; click a pillar to open its briefing), briefings (static)"],
  ]),
);

build(process.argv[2], "Documentation Changes 29 November 2026", "HTR · Documentation Changes", c, "29 November 2026");
console.log("wrote", process.argv[2]);
