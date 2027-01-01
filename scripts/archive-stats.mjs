// Saves the monthly counters into data/stats.json (the counter service forgets them after about 5 months).
import { readFileSync, writeFileSync } from 'node:fs';
const API = 'https://abacus.jasoncameron.dev/get/blackfoxarts-5nxek-three/';
const file = 'data/stats.json', data = JSON.parse(readFileSync(file, 'utf8'));
const d = new Date(), cur = d.toISOString().slice(0, 7);
const prev = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - 1, 15)).toISOString().slice(0, 7);
for (const m of [prev, cur]) {
  if (m < '2026-12') continue;
  const row = { people: 0, visits: 0, ticks15s: 0, ...data.months[m] };
  for (const f of Object.keys(row)) {
    const r = await fetch(API + m + '-' + f);
    if (r.status === 404) continue;
    if (!r.ok) throw new Error(`${m}-${f}: HTTP ${r.status}`);
    row[f] = Math.max(row[f], (await r.json()).value);
  }
  data.months[m] = row;
}
writeFileSync(file, JSON.stringify(data, null, 1) + '\n');
console.log(data);
