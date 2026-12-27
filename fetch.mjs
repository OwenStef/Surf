// Writes fresh forecasts to public/data/. A region whose models all fail keeps its old file.
// Usage: node fetch.mjs   for regions that are due, node fetch.mjs region ...   for some now, or   node fetch.mjs --buoys   to update only the buoy readings, the live correction and the Weather Service alerts
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { build, buoys, correct, due, nearshore, summary, surfZones, warnings, REGIONS } from './engine.mjs';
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
      // Regions that refresh rarely also get a new Weather Service surf forecast once theirs is 12 hours old.
      const issued = Math.max(0, ...was.spots.map(s => Date.parse(s.srf?.issued) || 0)), stale = g.every > 24 && Date.now() - issued > 12 * 36e5;
      const [b, near, alerts, srf] = await Promise.all([buoys(g, say), nearshore(g, say),
        warnings(g).catch(e => say(`${g.name}, alerts: ${e.message}`)), stale ? surfZones(g, Date.parse(was.start), say).catch(e => say(`${g.name}, surf zones: ${e.message}`)) : null]);
      for (const s of was.spots) if (srf?.[s.id]) s.srf = srf[s.id];
      await writeFile(file(g), JSON.stringify(correct({ ...was, buoys: { ...was.buoys, ...b }, ...(alerts && { alerts, checked: new Date().toISOString() }) }, near)));
      console.log(`${g.name}: ${Object.keys(b).length} buoys, ${Object.keys(near).length} nearshore points`);
      continue;
    }
    if (!want.length && !due(g, was)) continue;
    const d = await build(g, say, Date.now(), was);
    d.buoys = { ...was?.buoys, ...d.buoys }; // a buoy that did not answer keeps its last reading, which the page shows with its age
    // Same for a nearshore point: its last readings still correct the hours near them.
    const kept = Object.fromEntries((was?.spots || []).filter(s => s.near && !d.spots.find(x => x.id === s.id)?.near).map(s => [s.id, s.near]));
    if (Object.keys(kept).length) correct(d, kept);
    await writeFile(file(g), JSON.stringify(d));
    console.log(`${g.name}: ${g.spots.length} spots, ${d.sources.filter(s => s.ok).length} of ${d.sources.length} sources`);
    await new Promise(r => setTimeout(r, g.spots.length * 700)); // Open-Meteo's free limit is 600 calls a minute, and a spot costs about 6
  } catch (e) { failed++; console.error(`${g.name}: ${e.message}`); }
}
await writeFile(new URL('regions.json', dir), JSON.stringify(await Promise.all(REGIONS.map(async g => summary(g, await old(g))))));
await update(dir, REGIONS.map(g => g.id)).catch(e => say(`Height record: ${e.message}`));
process.exitCode = failed ? 1 : 0;
