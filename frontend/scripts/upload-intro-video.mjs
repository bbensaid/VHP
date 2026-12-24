// Upload the homepage intro video + poster to the public Supabase Storage bucket "site-media".
// Kept out of public/ for the same reason as narration audio (lib/narration.ts): every
// Vercel deployment would otherwise carry the file.
// Run from frontend/: node scripts/upload-intro-video.mjs <video.mp4> <poster.jpg>
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

const __dir = dirname(fileURLToPath(import.meta.url));
for (const line of readFileSync(join(__dir, "../.env.local"), "utf8").split("\n")) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.+?)\s*$/);
  if (m) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
const BUCKET = "site-media";
const [video, poster] = process.argv.slice(2);

const { data: buckets, error: le } = await db.storage.listBuckets();
if (le) { console.error(le); process.exit(1); }
if (!buckets.some((b) => b.name === BUCKET)) {
  const { error } = await db.storage.createBucket(BUCKET, { public: true });
  if (error) { console.error("createBucket:", error.message); process.exit(1); }
  console.log(`created public bucket ${BUCKET}`);
}
for (const [file, path, type] of [[video, "intro/HTR_Intro.mp4", "video/mp4"], [poster, "intro/HTR_Intro_poster.jpg", "image/jpeg"]]) {
  const { error } = await db.storage.from(BUCKET).upload(path, readFileSync(file), { contentType: type, upsert: true, cacheControl: "86400" });
  if (error) { console.error(path, error.message); process.exit(1); }
  console.log("uploaded", db.storage.from(BUCKET).getPublicUrl(path).data.publicUrl);
}
