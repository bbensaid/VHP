// 2026-12-24: correct stale facts in live Academy (Sanity academyModule + Supabase lesson content_blocks)
// and one Sanity policyAnalysis. Sources: KFF Avg Marketplace Premiums by Metal Tier (VT lowest-cost silver
// 2018 $474, 2024 $948); HTI-5 final rule Oct 2026 (91 FR 67916, eff. Dec 28 2026; Holland & Knight and
// Reed Smith: information-blocking proposals not finalized). Dry run by default; --commit writes.
import fs from 'fs';
import { createClient } from '@supabase/supabase-js';
import { createClient as sanityClient } from '@sanity/client';
const env = Object.fromEntries(fs.readFileSync('.env.local','utf8').split('\n').filter(l=>l.includes('=')).map(l=>{const i=l.indexOf('=');return [l.slice(0,i).trim(), l.slice(i+1).trim().replace(/^["']|["']$/g,'')]}));
const COMMIT = process.argv.includes('--commit');
const sc = sanityClient({ projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID, dataset: env.NEXT_PUBLIC_SANITY_DATASET || 'production', apiVersion: '2024-01-01', token: env.SANITY_API_TOKEN || env.SANITY_WRITE_TOKEN, useCdn: false });
const sb = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

const HTI5_AI = [["ASTP/ONC's HTI-5 proposed rule, published December 29, 2025, would remove most of HTI-1's source-attribute and risk-management requirements for predictive decision support; it was not final as of October 2026.",
  "ASTP/ONC's HTI-5 rule, proposed December 29, 2025 and finalized in October 2026 (effective December 28, 2026), removed HTI-1's source-attribute and risk-management requirements for predictive decision support."]];
const PREM_GB = [["rose from $456 a month in 2018 to $948 in 2024 -- a 108% increase in six years -- and GMCB reports", "rose from $474 a month in 2018 to $948 in 2024 -- it doubled in six years -- and GMCB reports"],
  ["(Oliver Wyman Act 167 Report; GMCB, January 2026)", "(KFF; Oliver Wyman Act 167 Report; GMCB, January 2026)"],
  ["2018-2024 ($456 to $948)", "2018-2024 ($474 to $948)"], ['"108%"', '"100%"']];
const SANITY = {
  'academyModule-five-pillars-ai-governance-clinical-decision-support': HTI5_AI,
  'academyModule-five-pillars-global-budgets-reference-based-pricing': PREM_GB,
  'fai-ai-regulatory-landscape': [["Chapter 5 notes that the December 2025 proposal known as HTI-5 would remove most of that requirement. The status has since moved.",
    "Chapter 5 records that the December 2025 proposal known as HTI-5 became a final rule in October 2026."]],
  'interop-cures-act': [["ASTP's HTI-5 proposed rule (December 2025) would eliminate the TEFCA Manner exception.",
    "ASTP's HTI-5 proposed rule (December 2025) would have eliminated the TEFCA Manner exception, but the October 2026 final rule left the information-blocking exceptions unchanged while HHS considers those proposals further."]],
  'interop-info-blocking': [["ASTP's HTI-5 proposed rule (December 2025) would eliminate TEFCA Manner.",
    "ASTP's HTI-5 proposed rule (December 2025) would have eliminated TEFCA Manner, but the October 2026 final rule left the exceptions unchanged."]],
  'welcome-htr-framework': [["had risen 108% between 2018 and 2024", "had doubled between 2018 and 2024"], ["($456 to $948/month)", "($474 to $948/month)"], ['"+108%"', '"+100%"']],
  'zero-sum-battlefield-payers-providers-patients': [["(the silver-plan benchmark up 108% since 2018, confirmed in the state's own Oliver Wyman Act 167 analysis)",
    "(the lowest-cost silver premium doubled between 2018 and 2024, from $474 to $948 a month, per KFF)"],
    ["+108% since 2018", "lowest-cost silver premium doubled 2018–2024"], ["Act 167 final report (108% premium growth)", "Act 167 final report (premium growth)"]],
};
const SUPA = { 'ai-governance-clinical-decision-support': HTI5_AI, 'global-budgets-reference-based-pricing': PREM_GB };

function apply(s, pairs, label) {
  for (const [a, b] of pairs) {
    const n = s.split(a).length - 1;
    console.log(`  ${n ? 'ok ' : 'MISS'} x${n} ${label}: ${a.slice(0, 70)}`);
    if (!n) throw new Error('no match: ' + label + ' ' + a.slice(0, 60));
    s = s.split(a).join(b);
  }
  return s;
}
for (const [id, pairs] of Object.entries(SANITY)) {
  const d = await sc.getDocument(id); if (!d) throw new Error('missing ' + id);
  const nd = JSON.parse(apply(JSON.stringify(d), pairs, id));
  if (COMMIT) { delete nd._updatedAt; await sc.createOrReplace(nd); console.log('  wrote sanity', id); }
}
for (const [slug, pairs] of Object.entries(SUPA)) {
  const { data, error } = await sb.from('lessons').select('id,content_blocks').eq('slug', slug); if (error || data.length !== 1) throw new Error('lesson ' + slug);
  const nb = JSON.parse(apply(JSON.stringify(data[0].content_blocks), pairs.filter(p => p[0] !== '"108%"' || JSON.stringify(data[0].content_blocks).includes('"108%"')), 'lesson ' + slug));
  if (COMMIT) { const r = await sb.from('lessons').update({ content_blocks: nb }).eq('id', data[0].id); if (r.error) throw r.error; console.log('  wrote lesson', slug); }
}
console.log(COMMIT ? 'COMMITTED' : 'DRY RUN only');
