// Writes fresh forecasts to public/data/. A region whose models all fail keeps its old file.
// Usage: node fetch.mjs   for regions that are due, node fetch.mjs region ...   for some now, or   node fetch.mjs --buoys   to update only the buoy readings
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { build, buoys, due, summary, REGIONS } from './engine.mjs';
import { update } from './heights.mjs';
const args = process.argv.slice(2), only = args.includes('--buoys'), want = args.filter(a => a !== '--buoys'), dir = new URL('./public/data/', import.meta.url);
const file = g => new URL(g.id + '.json', dir), old = g => readFile(file(g), 'utf8').then(JSON.parse).catch(() => null), say = m => console.error(m);
await mkdir(dir, { recursive: true });
let failed = 0;
for (const g of REGIONS) {
  if (want.length && !want.includes(g.id)) continue;
  try {
    const was = await old(g);
    if (only) {
      if (!was) continue;
      const b = await buoys(g, say);
      await writeFile(file(g), JSON.stringify({ ...was, buoys: { ...was.buoys, ...b } }));
      console.log(`${g.name}: ${Object.keys(b).length} buoys`);
      continue;
    }
    if (!want.length && !due(g, was)) continue;
    const d = await build(g, say);
    d.buoys = { ...was?.buoys, ...d.buoys }; // a buoy that did not answer keeps its last reading, which the page shows with its age
    await writeFile(file(g), JSON.stringify(d));
    console.log(`${g.name}: ${g.spots.length} spots, ${d.sources.filter(s => s.ok).length} of ${d.sources.length} sources`);
    await new Promise(r => setTimeout(r, g.spots.length * 700)); // Open-Meteo's free limit is 600 calls a minute, and a spot costs about 6
  } catch (e) { failed++; console.error(`${g.name}: ${e.message}`); }
}
await writeFile(new URL('regions.json', dir), JSON.stringify(await Promise.all(REGIONS.map(async g => summary(g, await old(g))))));
await update(dir, REGIONS.map(g => g.id)).catch(e => say(`Height record: ${e.message}`));
process.exitCode = failed ? 1 : 0;
