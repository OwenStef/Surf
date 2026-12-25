// Collects past model values for the backtest: the California spots over last summer, from the two models that did best at the buoys.
// The winter spot and buoy files in data/ came from earlier versions of this script.
import { mkdir, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { REGIONS } from '../places.mjs';
const LIMIT = 900, dir = new URL('./data/', import.meta.url), wait = ms => new Promise(r => setTimeout(r, ms));
await mkdir(dir, { recursive: true });
const vars = ['wave_height', 'wave_peak_period', 'wave_direction', 'swell_wave_height', 'swell_wave_period', 'swell_wave_peak_period', 'swell_wave_direction', 'secondary_swell_wave_height', 'secondary_swell_wave_period', 'secondary_swell_wave_direction', 'wind_wave_height', 'wind_wave_period', 'wind_wave_direction'];
const S = REGIONS.filter(g => g.area === 'California').flatMap(g => g.spots), out = {};
let used = 0;
for (let i = 0; i < S.length; i += 12) {
  const b = S.slice(i, i + 12), cost = b.length * 2.6 * 45 / 14;
  for (let n = 0; n < 12 && used + cost < LIMIT; n++) {
    try {
      const r = await fetch('https://marine-api.open-meteo.com/v1/marine?' + new URLSearchParams({ latitude: b.map(s => s.off[0]).join(), longitude: b.map(s => s.off[1]).join(), hourly: vars.join(), models: 'ecmwf_wam,meteofrance_wave', timezone: 'GMT', start_date: '2026-07-01', end_date: '2026-08-14', cell_selection: 'sea' }), { signal: AbortSignal.timeout(60000) });
      const j = await r.json(); used += cost;
      if (r.ok) { b.forEach((s, k) => out[s.id] = j[k].hourly); await wait(cost * 110); break; }
      console.log(r.status, j.reason); if (/daily/i.test(j.reason)) n = 99; else await wait(61000);
    } catch (e) { console.log(e.message); await wait(3000); }
  }
}
await writeFile(new URL('summer.json.gz', dir), gzipSync(JSON.stringify(out)));
console.log(Object.keys(out).length, 'of', S.length, 'spots; calls about', Math.round(used));
