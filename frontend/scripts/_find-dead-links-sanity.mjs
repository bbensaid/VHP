// Finds Sanity documents whose text contains any of the given dead URLs (read-only).
import { createClient } from "@sanity/client";
import fs from "fs";
const env = Object.fromEntries(fs.readFileSync(".env.local", "utf8").split("\n").filter((l) => l.includes("=") && !l.startsWith("#")).map((l) => { const i = l.indexOf("="); return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^"|"$/g, "")]; }));
const c = createClient({ projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID, dataset: env.NEXT_PUBLIC_SANITY_DATASET, apiVersion: "2024-01-01", token: env.SANITY_API_TOKEN, useCdn: false });
const urls = process.argv.slice(2);
const docs = await c.fetch(`*[!(_id in path("drafts.**"))]{_id,_type,title,"slug":slug.current}`);
const all = await c.fetch(`*[!(_id in path("drafts.**"))]`);
for (const u of urls) {
  const hits = all.filter((d) => JSON.stringify(d).includes(u));
  console.log(u, "->", hits.map((d) => `${d._type}:${d._id}:${d.slug?.current ?? ""}`).join(", ") || "none");
}
console.log("docs scanned", docs.length);
