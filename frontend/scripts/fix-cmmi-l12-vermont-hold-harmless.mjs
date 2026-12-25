// 2026-12-24: CMMI course lesson 12 — add Vermont's December 2026 decision to use the hold-harmless period
// (Governor's office release, Dec 2026; WPTZ/NBC5 Dec 3 2026). Dry run unless --commit.
import fs from 'fs';
import { createClient } from '@supabase/supabase-js';
import { createClient as sanityClient } from '@sanity/client';
const env = Object.fromEntries(fs.readFileSync('.env.local','utf8').split('\n').filter(l=>l.includes('=')).map(l=>{const i=l.indexOf('=');return [l.slice(0,i).trim(), l.slice(i+1).trim().replace(/^["']|["']$/g,'')]}));
const COMMIT = process.argv.includes('--commit');
const sc = sanityClient({ projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID, dataset: env.NEXT_PUBLIC_SANITY_DATASET || 'production', apiVersion: '2024-01-01', token: env.SANITY_API_TOKEN || env.SANITY_WRITE_TOKEN, useCdn: false });
const sb = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);
const A = "promote its Paths to Prosperity effort.";
const B = A + " Vermont announced in December 2026 that it will use the period: from January 1 through June 30, 2027, Vermonters who do not yet meet the requirement keep their coverage while DVHA builds its verification process.";
const ids = await sc.fetch(`*[_type=="academyModule" && slug.current=="cmmi-work-requirements-implementation" && !(_id in path("drafts.**"))]._id`);
console.log('sanity ids', ids);
for (const id of ids) { const d = await sc.getDocument(id); const s = JSON.stringify(d); const n = s.split(A).length - 1; console.log(' sanity matches', n); if (n !== 1) throw new Error('match'); if (COMMIT) { const nd = JSON.parse(s.replace(A, B)); delete nd._updatedAt; await sc.createOrReplace(nd); console.log(' wrote', id); } }
const { data } = await sb.from('lessons').select('id,content_blocks').eq('slug', 'cmmi-work-requirements-implementation');
for (const l of data) { const s = JSON.stringify(l.content_blocks); const n = s.split(A).length - 1; console.log(' supabase matches', n); if (n === 1 && COMMIT) { const r = await sb.from('lessons').update({ content_blocks: JSON.parse(s.replace(A, B)) }).eq('id', l.id); if (r.error) throw r.error; console.log(' wrote lesson'); } }
