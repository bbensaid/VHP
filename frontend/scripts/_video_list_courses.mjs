// Read-only: list published Academy courses with counts of published tracks and lessons.
// Used to verify the intro-video script. Run from frontend/: node scripts/_video_list_courses.mjs
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

const __dir = dirname(fileURLToPath(import.meta.url));
const env = readFileSync(join(__dir, "../.env.local"), "utf8");
for (const line of env.split("\n")) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.+?)\s*$/);
  if (m) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

const { data: courses, error } = await db.from("courses").select("id,slug,title,is_published").order("slug");
if (error) { console.error(error); process.exit(1); }
let nC = 0, nL = 0;
for (const c of courses) {
  if (!c.is_published) continue;
  const { data: tr, error: e2 } = await db.from("tracks").select("id").eq("course_id", c.id).eq("is_published", true);
  if (e2) { console.error(e2); process.exit(1); }
  if (!tr.length) { console.log(`SKIP (no published tracks): ${c.slug}`); continue; }
  const { data: ls, error: e3 } = await db.from("lessons").select("id").in("track_id", tr.map(t => t.id)).eq("is_published", true);
  if (e3) { console.error(e3); process.exit(1); }
  nC++; nL += ls.length;
  console.log(`${c.slug} | ${c.title} | tracks ${tr.length} | lessons ${ls.length}`);
}
console.log(`LIVE COURSES: ${nC}  LIVE LESSONS: ${nL}`);
