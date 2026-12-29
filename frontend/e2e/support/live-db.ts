/**
 * Live-database access for the specs that sign in as real users.
 *
 * The keys come from .env.local, or from the environment. Neither exists on GitHub:
 * the repository is public and these specs create and delete users in the live
 * database, so the service-role key is deliberately not a CI secret. Each spec that
 * imports this must call test.skip(!HAS_LIVE_DB, NO_LIVE_DB) at file level, so CI reports
 * it as skipped. (Reading the file directly at import time crashed the whole
 * suite in CI from 2026-11-27 to 2026-12-29: not one test ran.)
 */
import { createClient } from "@supabase/supabase-js";
import fs from "fs";

function readEnvLocal(): Record<string, string> {
  if (!fs.existsSync(".env.local")) return {};
  return Object.fromEntries(
    fs.readFileSync(".env.local", "utf8").split("\n")
      .filter((l) => l.includes("=") && !l.startsWith("#"))
      .map((l) => { const i = l.indexOf("="); return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^"|"$/g, "")]; })
  );
}

const file = readEnvLocal();
const get = (k: string) => file[k] || process.env[k] || "";

export const SUPABASE_URL = get("NEXT_PUBLIC_SUPABASE_URL");
export const SUPABASE_ANON_KEY = get("NEXT_PUBLIC_SUPABASE_ANON_KEY");
const SERVICE_KEY = get("SUPABASE_SERVICE_ROLE_KEY");

export const HAS_LIVE_DB = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY && SERVICE_KEY);
export const NO_LIVE_DB = "needs SUPABASE_SERVICE_ROLE_KEY (.env.local); not available in CI by design";

/** Service-role client. The placeholders only let the module load; the specs skip without real keys. */
export const admin = createClient(SUPABASE_URL || "http://localhost:54321", SERVICE_KEY || "missing", {
  auth: { persistSession: false },
});
