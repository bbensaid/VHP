// "AI in Health Care", week 1 slides with full speaker notes (the notes are the lecture script).
// NODE_PATH=<dir with pptxgenjs> node docs/generators/ai_course_week1.js <out.pptx> [notes.json]
// Facts: ASTP Data Brief 80 (Sept 2025); AMA physician survey (Jan-Feb 2026); Lukac et al., NEJM AI 2025
// (UCLA scribe trial); Wong et al., JAMA Intern Med 2021;181:1065 (38,455 stays, 2,552 with sepsis,
// 6,971 alerted, 1,709 missed, AUC 0.63).
const fs = require("fs");
const pptxgen = require("pptxgenjs");
const p = new pptxgen();
p.layout = "LAYOUT_WIDE"; // 13.33 x 7.5
p.title = "AI in Health Care, Week 1: What it already does";
p.author = "Bechir BenSaid";
p.theme = { headFontFace: "Georgia", bodyFontFace: "Calibri" };
const NAVY = "14304F", TEAL = "14786B", GOLD = "B7791F", RED = "B23A2E", INK = "1F2937", PALE = "EEF3F8", WHITE = "FFFFFF", MUTE = "5B6777";
p.defineSlideMaster({ title: "DARK", background: { color: NAVY }, objects: [{ placeholder: { options: { name: "title", type: "title", x: 0.9, y: 2.2, w: 11.3, h: 1.6, fontSize: 50, bold: true, color: WHITE, align: "left", valign: "bottom", margin: 0, fontFace: "Georgia" }, text: "" } }] });
p.defineSlideMaster({ title: "MAIN", background: { color: WHITE }, objects: [
  { placeholder: { options: { name: "title", type: "title", x: 0.7, y: 0.45, w: 11.9, h: 1.0, fontSize: 34, bold: true, color: NAVY, align: "left", valign: "middle", margin: 0, fontFace: "Georgia" }, text: "" } },
], slideNumber: { x: 12.2, y: 6.95, w: 0.6, h: 0.3, fontSize: 12, color: MUTE } });
const script = [];
const T = (s, t, o) => s.addText(t, { isTextBox: true, margin: 0, color: INK, fontFace: "Calibri", valign: "top", ...o });
const add = (master, title, notes, video) => { const s = p.addSlide({ masterName: master }); s.addText(title, { placeholder: "title" }); s.addNotes(notes); script.push({ title, notes, video: !!video }); return s; };
const src = (s, t) => T(s, t, { x: 0.7, y: 6.9, w: 11, h: 0.35, fontSize: 12, color: MUTE });
const card = (s, x, y, w, h, c = PALE) => s.addShape(p.ShapeType.rect, { x, y, w, h, fill: { color: c }, line: { color: c } });

let s = add("DARK", "What it already does", "Welcome to AI in Health Care. Tonight is about what these tools do today, before we argue about what they might do one day. By the end of this session you will be able to tell the two main kinds of tool apart, and you will have five questions to ask of any claim about one of them.", true);
T(s, "AI in Health Care  |  Week 1 of 6", { x: 0.9, y: 1.5, w: 11, h: 0.5, fontSize: 20, color: "C9D6E5" });
T(s, "Bechir BenSaid", { x: 0.9, y: 4.1, w: 11, h: 0.5, fontSize: 20, color: "C9D6E5" });

s = add("MAIN", "Where have you met AI in health care without being told?", "Ten minutes. Pairs first, then the whole room. Write every answer on the board without comment and keep the list up all evening. Expect: a chatbot on a clinic website, a reminder text, a scribe in the exam room, an insurance denial, a phone app. If the room is quiet, ask who has booked an appointment online this year.");
T(s, "Turn to the person beside you. Two minutes each.", { x: 0.7, y: 2.2, w: 11.5, h: 0.6, fontSize: 28 });
T(s, "Then we will build one list for the room.", { x: 0.7, y: 3.0, w: 11.5, h: 0.6, fontSize: 28, color: MUTE });

s = add("MAIN", "Two different things share one name", "Two very different kinds of software are both called A.I. The first kind predicts. It takes facts about you and returns a score or a flag: this patient may get sicker, this patient may miss an appointment. The second kind writes. You give it words or sound, and it returns new text: a visit note, a letter, a summary. They fail in different ways. A prediction tool is wrong by missing people, or by raising false alarms, and you can count those mistakes. A writing tool is wrong by leaving something out, or by stating something that never happened, in a sentence that reads perfectly well. So when you hear that a hospital uses A.I., your first question is: which kind?", true);
[["It predicts", TEAL, "Takes facts, returns a score or a flag", "“High risk of sepsis”\n“Likely to miss Tuesday’s visit”", "Misses people, or cries wolf"], ["It writes", GOLD, "Takes words or sound, returns new text", "A visit note\nA reply to your message", "Leaves things out, or makes them up"]].forEach((c, i) => {
  const x = 0.7 + i * 6.15; card(s, x, 1.75, 5.75, 4.7);
  s.addShape(p.ShapeType.rect, { x, y: 1.75, w: 5.75, h: 0.85, fill: { color: c[1] }, line: { color: c[1] } });
  T(s, c[0], { x: x + 0.3, y: 1.75, w: 5.2, h: 0.85, fontSize: 26, bold: true, color: WHITE, valign: "middle" });
  T(s, c[2], { x: x + 0.3, y: 2.85, w: 5.2, h: 0.5, fontSize: 21 });
  T(s, c[3], { x: x + 0.3, y: 3.65, w: 5.2, h: 1.1, fontSize: 21, italic: true, color: MUTE });
  T(s, [{ text: "How it fails: ", options: { bold: true } }, { text: c[4] }], { x: x + 0.3, y: 5.3, w: 5.2, h: 0.8, fontSize: 21 });
});

s = add("MAIN", "This is ordinary now", "This is not the future. In a federal survey for 2024, seventy one percent of American hospitals said they used predictive A.I. built into their medical record system. A year earlier it was sixty six percent. And in a survey by the American Medical Association in early 2026, eighty one percent of doctors said they used some form of A.I. in their practice. Read both numbers with care. They count use, not benefit. A hospital that runs one scheduling model is in the seventy one percent. So these numbers tell you the tools are common. They do not tell you the tools work.", true);
[["71%", "of US hospitals used predictive AI inside their record system in 2024", "66% the year before", TEAL], ["81%", "of doctors in an early 2026 survey used AI in their practice", "38% in 2023", GOLD]].forEach((c, i) => {
  const x = 0.7 + i * 6.15; card(s, x, 1.75, 5.75, 3.7);
  T(s, c[0], { x: x + 0.3, y: 1.95, w: 5.2, h: 1.4, fontSize: 80, bold: true, color: c[3], fontFace: "Georgia", valign: "middle" });
  T(s, c[1], { x: x + 0.3, y: 3.5, w: 5.2, h: 0.95, fontSize: 21 });
  T(s, c[2], { x: x + 0.3, y: 4.7, w: 5.2, h: 0.5, fontSize: 19, color: MUTE });
});
T(s, "Both numbers count use. Neither one counts benefit.", { x: 0.7, y: 5.8, w: 11.9, h: 0.6, fontSize: 25, bold: true, color: NAVY });
src(s, "Sources: ASTP Data Brief 80 (September 2025); American Medical Association physician survey (January–February 2026)");

s = add("MAIN", "One doctor’s visit, four tools", "Follow one ordinary visit. Before you arrive, a model may have guessed whether you will show up, and another may have placed you on a list of patients to call. During the visit, a scribe may be listening and drafting the note. Afterward, software may suggest the billing codes. And at the insurance company, software may sort the claim. That is four tools in one visit. Were you told about any of them? In most visits you would only notice the one in the room.", true);
[["Before", "A model guesses who will miss a visit and who needs a call", "Predicts", TEAL], ["During", "A scribe listens and drafts the note", "Writes", GOLD], ["After", "Software suggests the billing codes", "Predicts or writes", NAVY], ["At the insurer", "Software sorts the claim for review", "Predicts", TEAL]].forEach((c, i) => {
  const x = 0.7 + i * 3.05; card(s, x, 2.0, 2.75, 3.6);
  s.addShape(p.ShapeType.rect, { x, y: 2.0, w: 2.75, h: 0.12, fill: { color: c[3] }, line: { color: c[3] } });
  T(s, c[0], { x: x + 0.22, y: 2.3, w: 2.35, h: 0.5, fontSize: 23, bold: true, color: NAVY });
  T(s, c[1], { x: x + 0.22, y: 2.95, w: 2.35, h: 1.6, fontSize: 19 });
  T(s, c[2], { x: x + 0.22, y: 4.85, w: 2.35, h: 0.45, fontSize: 18, bold: true, color: c[3] });
});
T(s, "Which of these would you want to be told about?", { x: 0.7, y: 6.0, w: 11.9, h: 0.55, fontSize: 25, bold: true, color: NAVY });

s = add("MAIN", "Case one: the scribe in the room", "Our first case is the scribe. Doctors spend a great deal of time typing, so a tool that listens and drafts the note is an easy sell. Does it save time? A trial at U.C.L.A., published in 2025, put two hundred and thirty eight doctors into three groups by chance. One group got a product called Nabla, one got Microsoft's D.A.X., and one carried on as usual. With Nabla, time spent on notes fell by about nine and a half percent compared with the usual group. With D.A.X., there was no significant change. The doctors also reported that the notes occasionally contained mistakes that mattered, most often something left out. So here are two products in the same category, tested in the same place, with two different answers. That is why the claim that A.I. scribes save time is not something you can check. The claim that this product saved this much time, for these doctors, is.", true);
s.addChart(p.charts.BAR, [{ name: "Change in note time vs usual care", labels: ["Nabla", "Microsoft DAX"], values: [9.5, 0] }], { x: 0.7, y: 2.5, w: 5.6, h: 3.6, barDir: "col", chartColors: [TEAL], showValue: false, valAxisMaxVal: 12, valAxisMinVal: 0, valAxisHidden: true, valGridLine: { style: "none" }, catAxisLabelFontSize: 18, showTitle: false, barGapWidthPct: 70 });
T(s, "Time saved on notes, compared with usual care", { x: 0.7, y: 1.65, w: 5.6, h: 0.4, fontSize: 19, color: MUTE });
T(s, "9.5%", { x: 1.2, y: 2.45, w: 1.9, h: 0.5, fontSize: 26, bold: true, color: TEAL, align: "center" });
T(s, "No significant\nchange", { x: 3.85, y: 4.45, w: 2.1, h: 0.75, fontSize: 18, bold: true, color: MUTE, align: "center" });
T(s, [{ text: "238 doctors in 14 specialties, sorted into three groups by chance", options: { bullet: true, breakLine: true } }, { text: "Same place, same months, two products, two answers", options: { bullet: true, breakLine: true } }, { text: "Doctors said the notes occasionally had errors that mattered, most often omissions", options: { bullet: true } }], { x: 6.9, y: 2.0, w: 5.7, h: 3.8, fontSize: 23, paraSpaceAfter: 14 });
src(s, "Source: UCLA randomized trial of two AI scribes, NEJM AI (November 2025)");

s = add("MAIN", "Case two: the alarm that missed", "Our second case is a prediction tool. Sepsis is a dangerous reaction to infection, and hours count. One company built a sepsis alarm into its record system, and hundreds of hospitals switched it on. Then a team at the University of Michigan checked it against more than thirty eight thousand of its own hospital stays. Turn their results into a room of one thousand patients. About sixty six of them had sepsis. The alarm went off for about one hundred and eighty one people. But it caught only twenty two of the sixty six. It missed forty four. And about one hundred and fifty nine of the alarms were for people who did not have sepsis. If you are the nurse, roughly seven of every eight alarms are false. After a week of that, what do you do when it rings?", true);
[["66", "had sepsis", NAVY], ["181", "set off the alarm", GOLD], ["22", "were caught", TEAL], ["44", "were missed", RED]].forEach((c, i) => {
  const x = 0.7 + i * 3.05; card(s, x, 2.4, 2.75, 2.5);
  T(s, c[0], { x, y: 2.55, w: 2.75, h: 1.3, fontSize: 66, bold: true, color: c[2], align: "center", valign: "middle", fontFace: "Georgia" });
  T(s, c[1], { x, y: 3.95, w: 2.75, h: 0.6, fontSize: 21, align: "center" });
});
T(s, "Out of every 1,000 hospital stays", { x: 0.7, y: 1.65, w: 11.9, h: 0.5, fontSize: 24, color: MUTE });
T(s, "About seven of every eight alarms were for someone without sepsis.", { x: 0.7, y: 5.4, w: 11.9, h: 0.6, fontSize: 25, bold: true, color: NAVY });
src(s, "Source: Wong and others, JAMA Internal Medicine, 2021. 38,455 hospital stays at Michigan Medicine, scaled to 1,000 and rounded.");

s = add("MAIN", "Why a pilot looks better than a Tuesday", "Why do these tools so often look better in a trial run than in daily life? Four reasons. The people in a pilot volunteered, and they are keen. Someone from the company is down the hall to help. The patients may be like the ones the tool learned from, and at the next hospital they are not. And everyone knows they are being watched. On an ordinary Tuesday, all four of those are gone. So ask for results from the second hospital, and the second year.", true);
[["Volunteers", "The keen people sign up first"], ["Extra help", "The vendor is down the hall"], ["Familiar patients", "They resemble the ones it learned from"], ["Attention", "Everyone knows someone is counting"]].forEach((c, i) => {
  const x = 0.7 + (i % 2) * 6.15, y = 1.8 + Math.floor(i / 2) * 1.85; card(s, x, y, 5.75, 1.6);
  T(s, c[0], { x: x + 0.3, y: y + 0.22, w: 5.2, h: 0.5, fontSize: 25, bold: true, color: NAVY });
  T(s, c[1], { x: x + 0.3, y: y + 0.82, w: 5.2, h: 0.5, fontSize: 21 });
});
T(s, "Ask for results from the second hospital and the second year.", { x: 0.7, y: 5.8, w: 11.9, h: 0.6, fontSize: 25, bold: true, color: TEAL });

s = add("MAIN", "Five questions for any claim", "Here is what I would like you to take home tonight. Five questions for any claim about a health A.I. product. One: what exactly does it claim to do? Two: compared with what? Three: tested on whom? Four: who checked, besides the company that sells it? And five: what happens to a patient when it is wrong? Try them on the scribe and on the sepsis alarm, and you will see that they do most of the work. We will use these five questions every week of this course.", true);
["What exactly does it claim to do?", "Compared with what?", "Tested on whom?", "Who checked, besides the seller?", "What happens to a patient when it is wrong?"].forEach((q, i) => {
  const y = 1.75 + i * 0.95;
  s.addShape(p.ShapeType.ellipse, { x: 0.7, y, w: 0.7, h: 0.7, fill: { color: NAVY }, line: { color: NAVY } });
  T(s, String(i + 1), { x: 0.7, y, w: 0.7, h: 0.7, fontSize: 24, bold: true, color: WHITE, align: "center", valign: "middle" });
  T(s, q, { x: 1.7, y, w: 10.8, h: 0.7, fontSize: 28, valign: "middle" });
});

s = add("MAIN", "Your product for the next six weeks", "Twenty-five minutes, on phones or laptops, alone or in pairs. Each student finds one real product. Good places to look: a clinic's website, an insurer's news page, an app store. They copy the claim word for word. Walk the room and help anyone who has picked a company in place of a product. Close by hearing four claims read aloud, and ask the room which of the five questions each one leaves open. Break after this.");
["Pick one real AI product you have used, been offered or read about.", "Copy exactly what it claims to do, in the company’s own words.", "Mark which of the five questions the claim answers.", "Keep it. You will add a paragraph a week, and in week 6 the class votes on three of them."].forEach((q, i) => {
  const y = 1.9 + i * 1.15;
  T(s, String(i + 1), { x: 0.7, y, w: 0.6, h: 0.9, fontSize: 30, bold: true, color: TEAL, fontFace: "Georgia" });
  T(s, q, { x: 1.4, y, w: 11, h: 0.95, fontSize: 27 });
});

s = add("MAIN", "Talk about it", "Thirty minutes. Take the first question with the whole room and the second in groups of four. For the first, ask people who say yes what they would do with the answer. For the second, listen for reasons: some people give away the boring jobs, others the risky ones. Go back to the list from the start of class and mark each item: predicts, or writes?");
T(s, "Would you want to be told that software drafted your visit note? What would you do with that information?", { x: 0.7, y: 2.0, w: 11.7, h: 1.3, fontSize: 28 });
T(s, "Which job in a clinic would you most like AI to take over, and which would you never hand to it?", { x: 0.7, y: 3.9, w: 11.7, h: 1.3, fontSize: 28 });

s = add("MAIN", "Before next week", "Five minutes. Point to the reading and the page. Say that next week asks what a model never sees, and invite people to notice one fact about their own health that is not in any record.");
T(s, [{ text: "Read: ", options: { bold: true } }, { text: "Transforming Healthcare, Chapter 4, sections 4.1 and 4.5, and Chapter 5, section 5.2", options: { breakLine: true } }, { text: "Bring: ", options: { bold: true } }, { text: "your product and its claim", options: { breakLine: true } }, { text: "Notice: ", options: { bold: true } }, { text: "one fact about your health that is in no medical record", options: {} }], { x: 0.7, y: 1.9, w: 11.9, h: 2.8, fontSize: 27, paraSpaceAfter: 16 });
T(s, "The book, the readings and the tools are free at healthtransformationreview.org/teach", { x: 0.7, y: 5.4, w: 11.9, h: 0.6, fontSize: 22, color: TEAL });

p.writeFile({ fileName: process.argv[2] }).then(() => { if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(script)); console.log("wrote", process.argv[2], script.length, "slides"); });
