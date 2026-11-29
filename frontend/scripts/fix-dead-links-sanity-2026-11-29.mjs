// Dead-link corrections found by the 2026-11-28 site sweep. Exact string swaps only, each
// document written back with ifRevisionId so a concurrent edit is never overwritten.
import { createClient } from "@sanity/client";
import fs from "fs";
const env = Object.fromEntries(fs.readFileSync(".env.local", "utf8").split("\n").filter((l) => l.includes("=") && !l.startsWith("#")).map((l) => { const i = l.indexOf("="); return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^"|"$/g, "")]; }));
const c = createClient({ projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID, dataset: env.NEXT_PUBLIC_SANITY_DATASET, apiVersion: "2024-01-01", token: env.SANITY_API_TOKEN, useCdn: false });
const APA = "https://americanpharmacogenomicsassociation.com/insurance-issues/navigating-reimbursement-for-pharmacogenomic-testing/";
const FIXES = [
  { ids: ["m4a-capstone", "m4a-cbo-evidence", "m4a-clinical-ops-gates", "m4a-tech-econ-gates", "m4a-vermont-hospitals-global", "m4a-vermont-hospitals-rate", "m4a-what-to-build-now"],
    swaps: [["https://collections.nlm.nih.gov/txt/nlm:nlmuid-9918471188406676-pdf", "https://collections.nlm.nih.gov/catalog/nlm:nlmuid-9918471188406676-pdf"]] },
  { ids: ["policyAnalysis-clin-002"], swaps: [[APA, "https://web.archive.org/web/20260616154559/" + APA],
    ["Navigating Reimbursement for Pharmacogenomic Testing (Medicare MolDx LCDs)", "Navigating Reimbursement for Pharmacogenomic Testing (Medicare MolDx LCDs) (archived copy, June 2026)"]] },
  { ids: ["policyAnalysis-clin-001"], swaps: [["https://www.myamericannurse.com/hospital-at-home-program/", "https://www.myamericannurse.com/wp-content/uploads/2022/11/an12-Hospital-at-home-1123-1.pdf"]] },
];
const dry = process.argv.includes("--dry");
for (const f of FIXES) for (const id of f.ids) {
  const d = await c.getDocument(id);
  if (!d) { console.log("MISSING", id); continue; }
  let s = JSON.stringify(d); const n0 = s;
  for (const [a, b] of f.swaps) s = s.split(a).join(b);
  if (s === n0) { console.log("no change", id); continue; }
  const next = JSON.parse(s); const rev = d._rev; delete next._rev; delete next._updatedAt; delete next._createdAt;
  if (dry) { console.log("would fix", id); continue; }
  await c.transaction().createOrReplace(next).commit({ ifRevisionId: rev }).then(() => console.log("fixed", id)).catch((e) => console.log("FAILED", id, e.message));
}
