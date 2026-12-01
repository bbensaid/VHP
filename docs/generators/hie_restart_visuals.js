// Two visual slides for the HIE restart deck: a swimlane roadmap and the project-manager
// decision flowchart. Run: NODE_PATH=<dir>/node_modules node hie_restart_visuals.js <out.pptx>
const pptxgen = require("pptxgenjs");
const [out] = process.argv.slice(2);

const NAVY = "1F3A5F", TEAL = "1C9C8C", GOLD = "D9A21B", INK = "222222", GREY = "5A6472", LIGHT = "EDF2F8",
  RED = "C8553D", GREEN = "2E7D4F", LINE = "8A94A6";
const HF = "Cambria", BF = "Calibri";
const pres = new pptxgen();
pres.layout = "LAYOUT_16x9";
pres.title = "HIE Restart: Visuals";

function frame(title, n, notes) {
  const s = pres.addSlide();
  s.background = { color: "FFFFFF" };
  s.addShape(pres.ShapeType.rect, { x: 0, y: 0, w: 10, h: 0.08, fill: { color: TEAL }, line: { color: TEAL } });
  s.addText(title, { x: 0.3, y: 0.18, w: 9.4, h: 0.6, fontFace: HF, fontSize: 23, bold: true, color: NAVY, margin: 0, valign: "middle" });
  s.addText("HIE Program Restart Roadmap · DRAFT for discussion", { x: 0.3, y: 5.33, w: 6, h: 0.22, fontFace: BF, fontSize: 8, color: GREY, margin: 0 });
  s.addText(String(n), { x: 9.2, y: 5.33, w: 0.5, h: 0.22, fontFace: BF, fontSize: 8, color: GREY, align: "right", margin: 0 });
  s.addNotes(notes);
  return s;
}
const arrow = (s, x1, y1, x2, y2, head = true) => {
  const o = { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1) || 0.001, h: Math.abs(y2 - y1) || 0.001,
    line: { color: LINE, width: 1.5, ...(head ? { endArrowType: "triangle" } : {}) } };
  if (x2 < x1) o.flipH = true;
  if (y2 < y1) o.flipV = true;
  s.addShape(pres.ShapeType.line, o);
};
const label = (s, t, x, y, w = 0.6, color = GREY) =>
  s.addText(t, { x, y, w, h: 0.22, fontFace: BF, fontSize: 10, bold: true, color, margin: 0, align: "center" });

// =============== Slide A: swimlane roadmap ===============
{
  const s = frame("The restart on one page: who does what, when", 1,
    "Read left to right. Top band: the four phases. Each lane is one project-manager role, with the date that person is in seat. Diamonds are decision gates: the staffing decision (15 Jan 2027), the platform go/no-go after the 3-week readiness review, the first § 9353 uses approved, and all Tier A RHT tools connected by end of 2028. Dashed red lines are dates we do not control: integration permitted 1 Jan 2027, platform cutover target Spring 2027, FY2028 hospital budgets from October 2027, and the Statewide Strategic Plan on 15 January 2028. Point out that the first quarter is crowded on purpose: three of those external dates arrive in the first six months.");
  const X0 = 1.75, X1 = 9.7, MONTHS = 25, u = (X1 - X0) / MONTHS;
  const X = m => X0 + m * u;
  const TOP = 0.95;
  // phase band
  [["Reset", 0, 1, NAVY], ["Stabilize", 1, 4, TEAL], ["Recover and connect", 4, 13, GOLD], ["Scale", 13, 25, GREY]].forEach(([t, a, b, c]) => {
    s.addShape(pres.ShapeType.rect, { x: X(a), y: TOP, w: (b - a) * u, h: 0.3, fill: { color: c }, line: { color: "FFFFFF", width: 1 } });
    s.addText(t, { x: X(a), y: TOP, w: (b - a) * u, h: 0.3, fontFace: BF, fontSize: a === 0 ? 7 : 11, bold: true, color: "FFFFFF", align: "center", valign: "middle", margin: 0 });
  });
  // axis
  const ticks = [[1, "Jan '27"], [4, "Apr"], [7, "Jul"], [10, "Oct"], [13, "Jan '28"], [16, "Apr"], [19, "Jul"], [22, "Oct"]];
  const LANE0 = 1.55, LH = 0.42, lanes = [
    ["Program Manager", "now"], ["PM-A Migration + VITL", "in seat Jan '27"], ["PM-B MDWAS + compliance", "in seat Jan '27"],
    ["PM-C UHDS integration", "in seat Jan '27"], ["PM-D RHT platforms", "in seat Feb '27"], ["PM-E RHT analytics", "in seat Feb '27"],
    ["PM-F Behavioral + public health", "in seat Jun '27"]];
  const BOTTOM = LANE0 + lanes.length * LH;
  ticks.forEach(([m, t]) => {
    s.addText(t, { x: X(m) - 0.05, y: 1.27, w: 0.7, h: 0.22, fontFace: BF, fontSize: 8.5, color: GREY, margin: 0 });
    s.addShape(pres.ShapeType.line, { x: X(m), y: LANE0, w: 0.001, h: BOTTOM - LANE0, line: { color: "D5DAE2", width: 0.75 } });
  });
  lanes.forEach(([name, seat], i) => {
    const y = LANE0 + i * LH;
    if (i % 2 === 0) s.addShape(pres.ShapeType.rect, { x: 0.3, y, w: X1 - 0.3, h: LH, fill: { color: "F6F8FB" }, line: { color: "F6F8FB" } });
    s.addText([{ text: name, options: { bold: true, breakLine: true } }, { text: seat, options: { fontSize: 7.5, color: GREY } }],
      { x: 0.3, y, w: X0 - 0.35, h: LH, fontFace: BF, fontSize: 8.5, color: NAVY, margin: 0, valign: "middle" });
  });
  // external dates
  const ext = [[1, "1 Jan '27\n§ 9353 integration permitted"], [5.5, "Spring '27\nplatform cutover target"], [10, "Oct '27\nFY2028 hospital budgets"], [13.5, "15 Jan '28\nStrategic Plan due"]];
  ext.forEach(([m, t], i) => {
    s.addShape(pres.ShapeType.line, { x: X(m), y: LANE0 - 0.05, w: 0.001, h: BOTTOM - LANE0 + 0.12, line: { color: RED, width: 1.25, dashType: "dash" } });
    s.addText(t, { x: X(m) - 0.7, y: BOTTOM + 0.1, w: 1.4, h: 0.42, fontFace: BF, fontSize: 8, color: RED, bold: true, align: "center", margin: 0 });
  });
  // bars: lane, row (0/1), start, end, text, colour
  const bars = [
    [0, 0, 0, 1.5, "Fact base", NAVY], [0, 1, 9, 13.5, "Strategic Plan input", GREY], [0, 1, 14, 25, "HIE Plan input · quarterly re-scoring", GREY],
    [1, 0, 1.5, 2.3, "", RED], [1, 0, 2.3, 6, "Staged cutover at parity", NAVY, 0.14], [1, 0, 6, 12, "Re-certify · decommission legacy", TEAL],
    [1, 1, 0, 1.4, "DR test", RED], [1, 1, 3, 7, "SFY28 VITL contract terms", GOLD],
    [2, 0, 1, 4, "APDs current", NAVY], [2, 0, 4, 16, "Second, State-controlled ingestion path (MDWAS FHIR)", TEAL],
    [3, 0, 1, 4, "§ 9353 use packages", NAVY], [3, 0, 13, 25, "Medicare + statewide clinical design (2028–29)", GREY], [3, 1, 16, 25, "Social-needs data", GREY],
    [4, 0, 1, 3, "RHT tiering", NAVY], [4, 0, 3, 24.6, "Shared EHR · transfer · e-Consult · referral: connected to the record", TEAL],
    [5, 0, 0, 3, "Year 2 grant conditions", NAVY], [5, 0, 3, 10, "One claims answer with GMCB", TEAL], [5, 1, 10, 25, "Tier B grant checks · outcome data for CMS", GREY],
    [6, 0, 6.5, 13, "MDAAP successor", TEAL], [6, 0, 13, 25, "All 12 agencies sending data", GREY],
  ];
  bars.forEach(([ln, row, a, b, t, c, pad = 0.03]) => {
    const y = LANE0 + ln * LH + (row === 0 ? 0.04 : 0.225), w = (b - a) * u, h = 0.17;
    s.addShape(pres.ShapeType.roundRect, { x: X(a), y, w, h, fill: { color: c }, line: { color: c }, rectRadius: 0.04 });
    if (t) s.addText(t, { x: X(a) + pad, y, w: w - pad, h, fontFace: BF, fontSize: 7.5, color: "FFFFFF", bold: true, margin: 0, valign: "middle", fit: "shrink" });
  });
  // gates (diamonds)
  const gate = (ln, m, t, dx = 0.12) => {
    const y = LANE0 + ln * LH + 0.04;
    s.addShape(pres.ShapeType.diamond, { x: X(m) - 0.11, y: y - 0.02, w: 0.22, h: 0.22, fill: { color: GOLD }, line: { color: NAVY, width: 1 } });
    if (t) s.addText(t, { x: X(m) + dx, y: y + 0.2, w: 1.3, h: 0.17, fontFace: BF, fontSize: 7.5, bold: true, color: NAVY, margin: 0 });
  };
  s.addShape(pres.ShapeType.diamond, { x: X(1.5) - 0.11, y: LANE0 + 0.205, w: 0.22, h: 0.22, fill: { color: GOLD }, line: { color: NAVY, width: 1 } });
  s.addText("Staffing decided 15 Jan", { x: X(1.5) + 0.14, y: LANE0 + 0.225, w: 1.4, h: 0.17, fontFace: BF, fontSize: 7.5, bold: true, color: NAVY, margin: 0 });
  gate(1, 2.3, "");
  gate(3, 6, "First uses approved");
  gate(4, 24.6, "");
  s.addText("Go/no-go", { x: X(1.6), y: LANE0 + LH + 0.225, w: 0.5, h: 0.17, fontFace: BF, fontSize: 7.5, bold: true, color: RED, margin: 0 });
  // legend
  s.addShape(pres.ShapeType.diamond, { x: 6.85, y: 5.08, w: 0.16, h: 0.16, fill: { color: GOLD }, line: { color: NAVY } });
  s.addText("decision gate", { x: 7.05, y: 5.05, w: 0.9, h: 0.22, fontFace: BF, fontSize: 8, color: GREY, margin: 0 });
  s.addShape(pres.ShapeType.line, { x: 7.95, y: 5.16, w: 0.3, h: 0.001, line: { color: RED, dashType: "dash", width: 1.25 } });
  s.addText("external date", { x: 8.3, y: 5.05, w: 0.9, h: 0.22, fontFace: BF, fontSize: 8, color: GREY, margin: 0 });
  s.addText("All Tier A tools connected, end 2028", { x: X(19.5), y: LANE0 + 4 * LH + 0.24, w: 1.75, h: 0.17, fontFace: BF, fontSize: 7.5, bold: true, color: NAVY, margin: 0, align: "right" });
}

// =============== Slide B: PM decision flowchart ===============
{
  const s = frame("Who comes back? One person through the decision", 2,
    "Walk one real person through it. Need score = how well they fit an open role (1–5) times how much that role depends on HIE history (1–5), out of 25. The second question uses the SAME five-criterion rubric we used to rank the HIE workstreams, applied with the sponsor to the project they are on now: that is what makes 'return' and 'stay' comparable. Full return also requires a backfill for their current role within 60 days. Tie-breaks: higher tier, then the person's preference, then continuity with a vendor relationship. Guardrails: nobody is pulled within 60 days of a go-live unless the HIE role is Tier 1 and no one else can do it; nobody is stretched across two Tier 1 roles. Decisions are taken jointly by 15 January 2027 on the published scores.");
  const box = (x, y, w, h, t, fill, color = "FFFFFF", fs = 11) => {
    s.addShape(pres.ShapeType.roundRect, { x, y, w, h, fill: { color: fill }, line: { color: fill }, rectRadius: 0.08 });
    s.addText(t, { x: x + 0.05, y, w: w - 0.1, h, fontFace: BF, fontSize: fs, color, align: "center", valign: "middle", margin: 0 });
  };
  const dia = (x, y, w, h, t) => {
    s.addShape(pres.ShapeType.diamond, { x, y, w, h, fill: { color: LIGHT }, line: { color: NAVY, width: 1.5 } });
    s.addText(t, { x: x + w * 0.17, y: y + h * 0.2, w: w * 0.66, h: h * 0.6, fontFace: BF, fontSize: 9.5, bold: true, color: NAVY, align: "center", valign: "middle", margin: 0 });
  };
  const Y = 1.0, H = 1.15, MID = Y + H / 2;
  box(0.3, Y + 0.15, 1.6, 0.85, [{ text: "Each dispersed HIE PM", options: { bold: true, breakLine: true } }, { text: "one-to-one: fit, current project, preference", options: { fontSize: 9 } }], NAVY);
  arrow(s, 1.9, MID, 2.15, MID);
  box(2.15, Y + 0.15, 1.65, 0.85, [{ text: "Need score /25", options: { bold: true, breakLine: true } }, { text: "fit to role × role's dependence on HIE history", options: { fontSize: 9 } }], TEAL);
  arrow(s, 3.8, MID, 4.0, MID);
  dia(4.0, Y, 1.6, H, "Need score?");
  arrow(s, 5.6, MID, 5.95, MID); label(s, "≥ 16", 5.5, MID - 0.27, 0.55, GREEN);
  dia(5.95, Y, 1.75, H, "HIE role outranks current project? (same rubric)");
  arrow(s, 7.7, MID, 7.95, MID); label(s, "Yes", 7.55, MID - 0.27, 0.5, GREEN);
  dia(7.95, Y, 1.75, H, "Current project at a critical phase in 90 days?");

  const OY = 3.2, OH = 1.05;
  box(0.3, OY, 1.9, OH, [{ text: "Stay", options: { bold: true, fontSize: 14, breakLine: true } }, { text: "no HIE role; kept informed", options: { fontSize: 9 } }], GREY);
  box(3.85, OY, 1.9, OH, [{ text: "Stay as knowledge custodian", options: { bold: true, fontSize: 12, breakLine: true } }, { text: "≤ 10% time for 6 months; written handover", options: { fontSize: 9 } }], GOLD);
  box(6.45, OY, 1.65, OH, [{ text: "Phased return", options: { bold: true, fontSize: 13, breakLine: true } }, { text: "50% from Jan → 100% within 90 days", options: { fontSize: 9 } }], TEAL);
  box(8.25, OY, 1.45, OH, [{ text: "Return full-time", options: { bold: true, fontSize: 13, breakLine: true } }, { text: "within 30 days; backfill ≤ 60 days", options: { fontSize: 9 } }], GREEN);

  // D1 exits: 9–15 straight down to custodian; < 9 left to Stay
  const d1x = 4.8, d1b = Y + H;
  arrow(s, d1x, d1b, d1x, OY); label(s, "9–15", d1x + 0.02, 2.75, 0.5, NAVY);
  arrow(s, d1x, 2.6, 1.25, 2.6, false); arrow(s, 1.25, 2.6, 1.25, OY); label(s, "< 9", 2.4, 2.37, 0.5, NAVY);
  // D2 No -> custodian
  const d2x = 6.825;
  arrow(s, d2x, Y + H, d2x, 2.85, false); arrow(s, d2x, 2.85, 5.45, 2.85, false); arrow(s, 5.45, 2.85, 5.45, OY); label(s, "No", 6.85, 2.45, 0.4, RED);
  // D3 split
  const d3x = 8.825;
  arrow(s, d3x, Y + H, d3x, 2.75, false);
  arrow(s, d3x, 2.75, 7.275, 2.75, false); arrow(s, 7.275, 2.75, 7.275, OY); label(s, "Yes", 7.6, 2.52, 0.4, RED);
  arrow(s, d3x, 2.75, 8.975, 2.75, false); arrow(s, 8.975, 2.75, 8.975, OY); label(s, "No", 9.0, 2.85, 0.4, GREEN);

  s.addShape(pres.ShapeType.rect, { x: 0.3, y: 4.45, w: 9.4, h: 0.75, fill: { color: LIGHT }, line: { color: LIGHT } });
  s.addText([
    { text: "Who goes where: ", options: { bold: true, color: NAVY } },
    { text: "returning HIE PMs fill PM-A → PM-B → PM-C → PM-F first; PM-D and PM-E can be hired or contracted.  ", options: {} },
    { text: "Guardrails: ", options: { bold: true, color: NAVY } },
    { text: "no one pulled within 60 days of a go-live; no one stretched across two Tier 1 roles.  ", options: {} },
    { text: "Decided jointly by 15 Jan 2027.", options: { bold: true } },
  ], { x: 0.45, y: 4.45, w: 9.1, h: 0.75, fontFace: BF, fontSize: 11, color: INK, margin: 0, valign: "middle" });
}

pres.writeFile({ fileName: out }).then(f => console.log("wrote", f));
