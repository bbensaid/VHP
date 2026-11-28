// AI Analyst speed benchmark against the live backend.
//   node scripts/ai-speed-bench.mjs [backendUrl]
// Creates one throwaway user, runs each question at each tier (by setting the
// user's role), prints time-to-first-word and total time, then deletes the user.
import { createClient } from "@supabase/supabase-js";
import fs from "fs";

const env = Object.fromEntries(
  fs.readFileSync(".env.local", "utf8").split("\n")
    .filter((l) => l.includes("=") && !l.startsWith("#"))
    .map((l) => { const i = l.indexOf("="); return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^"|"$/g, "")]; })
);
const BACKEND = process.argv[2] ?? "https://vhp-backend.fly.dev";
const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const anon = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, { auth: { persistSession: false } });

const QUESTIONS = [
  { label: "concept", message: "What is global budgeting and why does it matter for rural hospitals?" },
  { label: "data", message: "What is Wyoming's uninsured rate?" },
  { label: "vermont", message: "Which Vermont hospitals are in the weakest financial position?" },
  { label: "follow-up", message: "And how does that compare to New Hampshire?",
    history: [{ role: "user", text: "What is Vermont's uninsured rate?" }, { role: "ai", text: "Vermont's uninsured rate is about 4%." }] },
];
const TIERS = (process.env.TIERS ?? "free,subscriber,admin").split(",");

const email = `htr-speed-${Date.now()}@example.com`;
const { data: created, error: ce } = await admin.auth.admin.createUser({ email, password: `Speed-${Date.now()}!x`, email_confirm: true });
if (ce) throw ce;
const uid = created.user.id;
const results = [];
try {
  const { data: link } = await admin.auth.admin.generateLink({ type: "magiclink", email });
  const { data: s, error: ve } = await anon.auth.verifyOtp({ token_hash: link.properties.hashed_token, type: "magiclink" });
  if (ve) throw ve;
  const token = s.session.access_token;
  for (const tier of TIERS) {
    await admin.from("user_roles").delete().eq("user_id", uid);
    if (tier !== "free") await admin.from("user_roles").insert({ user_id: uid, role: tier });
    for (const q of QUESTIONS) {
      const t0 = performance.now();
      let first = null, text = "";
      const res = await fetch(`${BACKEND}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ message: q.message, history: q.history ?? [] }),
      });
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        text += dec.decode(value, { stream: true });
        if (first === null && text.trim()) first = performance.now() - t0;
      }
      const total = performance.now() - t0;
      const answer = text.split("[CITATIONS]")[0].trim();
      const r = { tier, q: q.label, status: res.status, firstWord_s: +(first / 1000).toFixed(1), total_s: +(total / 1000).toFixed(1), chars: answer.length, error: /STREAM_ERROR/.test(text) };
      results.push(r);
      console.log(JSON.stringify(r));
    }
  }
} finally {
  await admin.from("user_roles").delete().eq("user_id", uid);
  await admin.auth.admin.deleteUser(uid);
}
if (process.env.BENCH_OUT) fs.writeFileSync(process.env.BENCH_OUT, JSON.stringify(results, null, 2));
