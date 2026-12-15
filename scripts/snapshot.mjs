// Write public/data.json from live radar reads (mainnet read-only).
import { radar } from '../lib/radar-core.mjs';
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
const rows = await radar();
let prev = {};
if (existsSync(new URL('../public/data.json', import.meta.url)))
  try { prev = JSON.parse(readFileSync(new URL('../public/data.json', import.meta.url))); } catch {}
const out = { checkedAt: new Date().toISOString(), contract: prev.contract || null, rows };
writeFileSync(new URL('../public/data.json', import.meta.url), JSON.stringify(out, null, 2));
console.log(`wrote public/data.json checkedAt=${out.checkedAt} rows=${rows.length} tradeable=${rows.filter(r=>r.tradeable).length}`);
for (const r of rows) console.log(r.code, r.gapPct==null?'—':r.gapPct.toFixed(3)+'%', 'tradeable='+!!r.tradeable, r.error||'');
