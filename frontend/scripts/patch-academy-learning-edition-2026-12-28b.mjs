// Second pass (the first pass is patch-academy-learning-edition-2026-12-28.mjs).
// 2026-12-28 (author-approved scope): remove paid-advisory and subscription wording from live lessons,
// point to free pro bono help instead, and follow the v46 section titles in Chapter 12.
// Backs up every touched document first. Dry run by default; --commit writes.
//   node scripts/patch-academy-learning-edition-2026-12-28b.mjs [--commit]
import fs from "fs";
import { createClient } from "@supabase/supabase-js";
import { createClient as sanityClient } from "@sanity/client";
const env = Object.fromEntries(fs.readFileSync(".env.local", "utf8").split("\n").filter((l) => l.includes("=")).map((l) => { const i = l.indexOf("="); return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^["']|["']$/g, "")]; }));
const COMMIT = process.argv.includes("--commit");
const sc = sanityClient({ projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID, dataset: env.NEXT_PUBLIC_SANITY_DATASET || "production", apiVersion: "2024-01-01", token: env.SANITY_API_TOKEN || env.SANITY_WRITE_TOKEN, useCdn: false });
const sb = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

const SANITY = {
  "tpm-capstone": [
    ["If you have a Subscriber plan, the HTI Dashboard at /hti-dashboard shows", "The HTI Dashboard at /hti-dashboard shows"],
    ["With a Subscriber plan, compare against", "Compare against"],
  ],
};
const SUPA = { "political-sustainability-across-election-cycles": [["HTR Advisory political-risk assessment", "HTR political-risk assessment"]] };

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
fs.writeFileSync("../book-backups/academy-before-learning-edition-2026-12-28b.json", JSON.stringify(backup));
for (const w of work) await w();
console.log(`written: ${work.length} documents`);
