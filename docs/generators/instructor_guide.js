// Instructor's guide to Transforming Healthcare (public download on /teach).
// Content comes from frontend/content/teach/*.json, the same files the site shows.
// node docs/generators/instructor_guide.js <out.docx>
const path = require("path"), fs = require("fs");
const D = require("./docstyle.js");
const { Paragraph, TextRun } = require("./node_modules/docx");
const read = f => JSON.parse(fs.readFileSync(path.join(__dirname, "../../frontend/content/teach", f), "utf8"));
const courses = read("courses.json"), chapters = read("chapter-questions.json");
const SITE = "healthtransformationreview.org";
const { P, H1, H2, H3, B, L, N, table, box } = D;
const pageH1 = t => new Paragraph({ heading: "Heading1", pageBreakBefore: true, children: [new TextRun(t)] });
const chapterName = slug => (chapters.find(c => c.slug === slug) || { title: slug }).title;

const out = [
  new Paragraph({ spacing: { before: 600, after: 120 }, children: [new TextRun({ text: "Transforming Healthcare", size: 44, bold: true, color: "1F3A5F", font: "Arial" })] }),
  new Paragraph({ spacing: { after: 360 }, children: [new TextRun({ text: "Instructor’s Guide", size: 34, color: "1F3A5F", font: "Arial" })] }),
  P("This guide is for anyone teaching with the book Transforming Healthcare by Bechir BenSaid. It has two or more discussion questions and one exercise for every chapter, and weekly outlines for three short courses."),
  P(`The book, the Research Lab tools and the Academy lessons are free to use at ${SITE}. You may copy and adapt this guide for teaching.`),
  H2("Ways to use the book"),
  table(["If you have", "Try this"], [
    ["One guest lecture", "The Introduction and Chapter 1. Ask the class why OneCare failed before you explain the five pillars."],
    ["Five or six sessions", "One of the three course outlines at the end of this guide."],
    ["A full term", "One chapter a week, with the workbook in Appendix H as the running project."],
    ["A staff workshop", "One chapter that matches a decision your organization is facing, and its exercise."],
  ], [28, 72]),
  H2("Running a discussion"),
  B("Ask for a position first and reasons second. People listen more closely once they have committed to an answer."),
  B("Many of these questions have no agreed answer. Say so at the start."),
  B("Students outside Vermont can swap in their own state. Appendix G has a worksheet for it."),
  B("Facts in this field change often. Ask students to check the date of anything they cite."),
  box("Free pro bono help", [`Public agencies and nonprofit organizations, including public schools and colleges, can ask HTR for help planning a session. There is no fee. ${SITE}/pro-bono`], D.OK_FILL),
  pageH1("Questions and exercises by chapter"),
];
for (const c of chapters) {
  out.push(H2(c.title));
  L();
  c.questions.forEach(q => out.push(N(q)));
  out.push(P(`**Exercise.** ${c.exercise}`, { para: { spacing: { before: 80, after: 160 } } }));
}
for (const c of courses) {
  out.push(pageH1(`Course outline: ${c.title}`), P(`${c.subtitle}. ${c.format}.`), P(`**For:** ${c.audience}`), P(c.why), H3("What students will be able to do"));
  c.outcomes.forEach(o => out.push(B(o)));
  out.push(P(`**Course work.** ${c.assessment}`, { para: { spacing: { before: 100, after: 120 } } }));
  c.weeks.forEach((w, i) => {
    out.push(H3(`Week ${i + 1}. ${w.title}`), P(`**Question of the week:** ${w.question}`));
    w.topics.forEach(t => out.push(B(t)));
    out.push(P(`**Read:** ${w.readings.map(([s, t]) => `${chapterName(s)}: ${t}`).join("; ")}`, { para: { spacing: { before: 60, after: 80 } } }),
      P(`**In class:** ${w.activity}`), P(`**Discuss:** ${w.discuss.join(" ")}`));
  });
  if (c.sources?.length) { out.push(H3("Sources")); c.sources.forEach(([t, u]) => out.push(B(`${t}: ${u}`))); }
}
D.build(process.argv[2], "Transforming Healthcare: Instructor’s Guide", "Transforming Healthcare: Instructor’s Guide", out, "December 2026");
