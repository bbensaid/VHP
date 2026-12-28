// Read-only: list paid-advisory or sales wording in live Academy content (Sanity + Supabase).
//   node scripts/audit-commercial-language.mjs
import { createClient as sanity } from "@sanity/client";
import { createClient as supa } from "@supabase/supabase-js";
import { readFileSync } from "fs";
const env = Object.fromEntries(readFileSync(".env.local", "utf8").split("\n").filter((l) => /^[A-Z]/.test(l)).map((l) => { const i = l.indexOf("="); return [l.slice(0, i), l.slice(i + 1).replace(/^"|"$/g, "")]; }));
const RX = /HTR[’' ]?s? (advisory|advisor|consult|solutions)|talk to an advis|advisory (service|engagement|practice|team|call)|our (advisors|consultants|clients|advisory)|contact (us|HTR)|book a (call|consult)|\/advisory|\/pricing|\/connect\b|\/upgrade|subscri(be|ption|ber)|upgrade to|paid (plan|tier|member)|premium (content|plan|member|tier)|enterprise plan|HTR Solutions|service line: /gi;
const walk = (v, p, out) => {
  if (typeof v === "string") { for (const m of v.matchAll(RX)) out.push([p, v.slice(Math.max(0, m.index - 70), m.index + 90).replace(/\s+/g, " ")]); }
  else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${p}[${i}]`, out));
  else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) if (k !== "_id") walk(x, `${p}.${k}`, out);
};
const c = sanity({ projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID, dataset: env.NEXT_PUBLIC_SANITY_DATASET || "production", apiVersion: "2024-01-01", useCdn: false, token: env.SANITY_API_TOKEN || env.SANITY_API_WRITE_TOKEN || env.SANITY_WRITE_TOKEN });
const docs = await c.fetch(`*[!(_type match "sanity.*") && !(_type match "system.*") && !(_id in path("drafts.**"))]`);
let n = 0;
for (const d of docs) { const o = []; walk(d, "", o); for (const [p, t] of o) { n++; console.log(`SANITY ${d._type} ${d._id} ${p} :: ${t}`); } }
const s = supa(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);
for (const t of ["courses", "tracks", "lessons"]) {
  let from = 0, rows = [];
  for (;;) { const { data, error } = await s.from(t).select("*").range(from, from + 499); if (error) { console.log(t, error.message); break; } rows.push(...data); if (data.length < 500) break; from += 500; }
  for (const r of rows) { const o = []; walk(r, "", o); for (const [p, x] of o) { n++; console.log(`SUPABASE ${t} ${r.slug || r.id} ${p} :: ${x}`); } }
  console.log(`-- ${t}: ${rows.length} rows read`);
}
console.log(`-- Sanity: ${docs.length} docs read; ${n} hits`);
