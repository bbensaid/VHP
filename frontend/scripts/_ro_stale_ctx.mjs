import fs from 'fs';
import { createClient as sanityClient } from '@sanity/client';
const env = Object.fromEntries(fs.readFileSync('.env.local','utf8').split('\n').filter(l=>l.includes('=')).map(l=>{const i=l.indexOf('=');return [l.slice(0,i).trim(), l.slice(i+1).trim().replace(/^["']|["']$/g,'')]}));
const sc = sanityClient({ projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID, dataset: env.NEXT_PUBLIC_SANITY_DATASET || 'production', apiVersion: '2024-01-01', token: env.SANITY_API_TOKEN || env.SANITY_WRITE_TOKEN, useCdn: false });
const RX = /108 ?%|\$456|HTI-5[^.]{0,90}(propos|not final|would remove)|proposal known as HTI-5/gi;
for (const id of process.argv.slice(2)) {
  const d = await sc.getDocument(id);
  const texts = []; JSON.stringify(d, (k, v) => { if (k === 'text' && typeof v === 'string') texts.push(v); if (typeof v === 'string' && k !== 'text' && v.length > 60) texts.push(v); return v; });
  for (const t of new Set(texts)) if (t.match(RX)) console.log('##', id, '\n   ', t, '\n');
}
