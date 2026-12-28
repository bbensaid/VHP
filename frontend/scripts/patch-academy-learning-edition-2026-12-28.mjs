// 2026-12-28 (author-approved scope): remove paid-advisory and subscription wording from live lessons,
// point to free pro bono help instead, and follow the v46 section titles in Chapter 12.
// Backs up every touched document first. Dry run by default; --commit writes.
//   node scripts/patch-academy-learning-edition-2026-12-28.mjs [--commit]
import fs from "fs";
import { createClient } from "@supabase/supabase-js";
import { createClient as sanityClient } from "@sanity/client";
const env = Object.fromEntries(fs.readFileSync(".env.local", "utf8").split("\n").filter((l) => l.includes("=")).map((l) => { const i = l.indexOf("="); return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^["']|["']$/g, "")]; }));
const COMMIT = process.argv.includes("--commit");
const sc = sanityClient({ projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID, dataset: env.NEXT_PUBLIC_SANITY_DATASET || "production", apiVersion: "2024-01-01", token: env.SANITY_API_TOKEN || env.SANITY_WRITE_TOKEN, useCdn: false });
const sb = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);
const SITE = "https://healthtransformationreview.org";

const FOUR = [
  ["The Wire, Research Lab, Academy, Advisory Services -- exist because", "The Wire, Research Lab, Academy, and free pro bono help -- exist because"],
  ["More than thirty interactive tools", "More than forty interactive tools"],
  ["Advisory Services is where technical assistance for a specific organization's decision gets delivered when internal capacity or bandwidth runs short.", "pro bono help, free for public agencies and nonprofit organizations, is for a specific decision when internal capacity runs short (healthtransformationreview.org/pro-bono)."],
];
const SANITY = {
  "academyModule-five-pillars-knowledge-infrastructure-technical-assistance": FOUR,
  "academyModule-five-pillars-political-sustainability-across-election-cycles": [["Source: HTR Advisory political-risk assessment", "Source: HTR political-risk assessment"]],
  "start-here-ai-analyst": [
    ["The Analyst is available on Subscriber plans and above; the plans are listed at /pricing.", "The Analyst is free at healthtransformationreview.org once you create an account and sign in."],
    ["[4] HTR plans — https://healthtransformationreview.org/pricing — the AI Analyst requires a Subscriber plan or higher", `[4] HTR frequently asked questions — ${SITE}/faq — how to get access to the AI Analyst`],
  ],
  "tl-knowledge-infrastructure": [["a curriculum and advisory services. Beneath", "a curriculum and free pro bono help for public agencies and nonprofit organizations. Beneath"]],
  "tl-selecting-advisory-support": [
    ["and it lists four situations where external advisors add value: when a decision carries significant financial or political risk and benefits from independent validation, when the organization lacks specific technical expertise and cannot build it in time, when multi-stakeholder dynamics benefit from a neutral facilitator and when the regulatory environment moves faster than internal monitoring can track.",
      "and it offers three ways to fill a gap: train the staff already in place, hire someone who has the skill, or work with a partner for a limited time. Four questions help an organization choose: how long the skill will be needed, how soon it is needed, whether the decision needs an independent view and whether the work needs a neutral party."],
    ["It applies the guide to the authors of the book as well: the chapter describes the platform's own advisory services, and a reader should apply to them the same tests as to any other provider.", "Public agencies and nonprofit organizations can also ask HTR for free pro bono help, and they should apply the same tests to it as to any other source of advice."],
    ["The chapter's four conditions are a reasonable screen. Independence", "The chapter's four questions are a reasonable screen, and this lesson adds a fifth reason, fast-changing rules. Independence"],
    ["Facilitation matters when several organizations must agree and none is trusted to chair. Intelligence matters", "Facilitation matters when several organizations must agree and none is trusted to chair. Current information matters"],
    ["The chapter describes engagements structured in phases, for instance a landscape and exposure assessment, an options analysis and implementation support. That structure illustrates", "The chapter describes policy strategy work in three phases: a landscape and exposure assessment, an options analysis and implementation. That structure illustrates"],
    ["The same applies to this course's source. The book describes the platform's own advisory services alongside its free tools and curriculum, and a reader deciding whether to purchase them should apply the same questions: what is the scope, who does the work, what will be left behind and what would you recommend if our interests were not aligned.", "Free help deserves the same questions, including HTR's own pro bono help: what is the scope, who does the work, what will be left behind and what would you recommend if our interests were not aligned."],
    ["Chapter 12 sets out the aim as an integrated model of analysis, tools and change management that produces capability.", "Chapter 12 says an organization needs analysis, tools and people who can manage change, and that it needs to own them."],
    ["lists four conditions for external help: independence, missing expertise, neutral facilitation and fast-moving regulation.", "gives four questions for choosing whether to train, hire or partner: how long, how soon, how independent and how neutral."],
    ["Apply the same tests to the platform's own advisory services that the book describes; disclose and weigh any aligned interests.", "Apply the same tests to free help, including HTR's own pro bono help; disclose and weigh any aligned interests."],
    ["The chapter says a report with recommendations but no support for implementing them usually yields a brief period of attention followed by quiet shelving.", "The chapter says a report whose recommendations no one can carry out gets a brief period of attention and is then quietly shelved."],
    ["what is the most common advisory failure in healthcare transformation?", "what is the most common failure with outside help?"],
    ["(HTR book v42), Chapter 12", "(HTR book v46), Chapter 12"],
    ["§12.3 The Transformation Advisory Domains; §12.6 A Framework for Selecting Advisory Support;", "§12.3 Five Competency Domains for Transformation Work; §12.6 Building Capacity: Train, Hire, or Partner;"],
    ["[4] HTR Advisory contact page — https://healthtransformationreview.org/advisory/contact — the platform's own advisory services as named in Chapter 12; apply the lesson's tests to them", `[4] HTR free pro bono help — ${SITE}/pro-bono — for public agencies and nonprofit organizations; apply the lesson's tests to it`],
  ],
  "tl-capstone-leadership-plan": [["§12.6 Selecting Advisory Support;", "§12.6 Building Capacity: Train, Hire, or Partner;"]],
};
SANITY["academyModule-five-pillars-knowledge-infrastructure-technical-assistance"] = [...FOUR, ["65-item", "62-item"]];
const SUPA = { "knowledge-infrastructure-technical-assistance": FOUR };

const apply = (s, pairs, label) => {
  for (const [a, b] of pairs) {
    const ja = JSON.stringify(a).slice(1, -1), jb = JSON.stringify(b).slice(1, -1), n = s.split(ja).length - 1;
    if (!n) throw new Error(`no match in ${label}: ${a.slice(0, 70)}`);
    console.log(`  ok x${n} ${label}: ${a.slice(0, 60)}`);
    s = s.split(ja).join(jb);
  }
  return s;
};
const backup = { sanity: {}, supabase: {} }, work = [];
for (const [id, pairs] of Object.entries(SANITY)) {
  const d = await sc.getDocument(id);
  backup.sanity[id] = d;
  const body = JSON.parse(apply(JSON.stringify(d.body), pairs, id));
  work.push(() => sc.patch(id).ifRevisionId(d._rev).set({ body }).commit());
}
for (const [slug, pairs] of Object.entries(SUPA)) {
  const { data, error } = await sb.from("lessons").select("id,content_blocks").eq("slug", slug);
  if (error || data.length !== 1) throw new Error(`${slug}: ${error?.message ?? data.length + " rows"}`);
  backup.supabase[slug] = data[0];
  const content_blocks = JSON.parse(apply(JSON.stringify(data[0].content_blocks), pairs, "supabase " + slug));
  work.push(async () => { const r = await sb.from("lessons").update({ content_blocks }).eq("id", data[0].id); if (r.error) throw r.error; });
}
if (!COMMIT) { console.log("dry run; nothing written"); process.exit(0); }
fs.mkdirSync("../book-backups", { recursive: true });
fs.writeFileSync("../book-backups/academy-before-learning-edition-2026-12-28.json", JSON.stringify(backup));
for (const w of work) await w();
console.log(`written: ${work.length} documents`);
