// Read-only: find stale premium / HTI-5 wording in live Academy (Supabase lessons) and Sanity docs.
import fs from 'fs';
import { createClient } from '@supabase/supabase-js';
import { createClient as sanityClient } from '@sanity/client';
const env = Object.fromEntries(fs.readFileSync('.env.local','utf8').split('\n').filter(l=>l.includes('=')).map(l=>{const i=l.indexOf('=');return [l.slice(0,i).trim(), l.slice(i+1).trim().replace(/^["']|["']$/g,'')]}));
const RX = /108 ?%|\$456|HTI-5[^.]{0,90}(propos|not final|would remove)/i;
const sb = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);
let f = 0, rows = [];
for (;;) { const r = await sb.from('lessons').select('id,slug,title,sanity_slug,content_blocks').range(f, f + 999); if (r.error) throw r.error; rows = rows.concat(r.data); if (r.data.length < 1000) break; f += 1000; }
for (const l of rows) { const s = JSON.stringify(l.content_blocks || ''); const m = s.match(RX); if (m) console.log('SUPABASE lesson', l.slug, '|', l.title, '| sanity:', l.sanity_slug, '|', s.slice(Math.max(0, m.index - 80), m.index + 60)); }
const sc = sanityClient({ projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID, dataset: env.NEXT_PUBLIC_SANITY_DATASET || 'production', apiVersion: '2024-01-01', token: env.SANITY_API_TOKEN || env.SANITY_WRITE_TOKEN, useCdn: false });
const docs = await sc.fetch(`*[!(_id in path("drafts.**"))]{_id,_type,title,"slug":slug.current}`);
const full = await sc.fetch(`*[!(_id in path("drafts.**"))]`);
for (const d of full) { const s = JSON.stringify(d); const m = s.match(RX); if (m) console.log('SANITY', d._type, d._id, '|', d.title, '|', s.slice(Math.max(0, m.index - 80), m.index + 60)); }
console.log('scanned', rows.length, 'lessons,', full.length, 'sanity docs');
