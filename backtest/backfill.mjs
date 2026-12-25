// Collects past model values at the wave buoys, and the last days at the surf spots. Counts calls so the daily refresh keeps its share.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { REGIONS, MODELS, WINDS } from '../places.mjs';
const LIMIT = 700, dir = new URL('./data/', import.meta.url), wait = ms => new Promise(r => setTimeout(r, ms));
await mkdir(dir, { recursive: true });
let used = 0;
async function ask(host, q, cost) {
  if (used + cost > LIMIT) throw new Error('call budget reached');
  for (let i = 0; i < 12; i++) {
    let r, t;
    try { r = await fetch(`https://${host}?` + new URLSearchParams(q), { signal: AbortSignal.timeout(120000) }); t = await r.text(); } catch (e) { console.log(e.message, e.cause?.message); await wait(10000); continue; }
    used += cost; await wait(cost * 130); // 600 calls a minute at most
    if (r.ok) return JSON.parse(t);
    console.log(r.status, t.slice(0, 200));
    if (/daily/i.test(t)) throw new Error('daily limit');
    await wait(61000);
  }
  throw new Error('gave up');
}
const thin = (h, step) => Object.fromEntries(Object.entries(h).map(([k, v]) => [k, v.filter((_, i) => i % step === 0)]));
const save = (name, o) => writeFile(new URL(name + '.json.gz', dir), gzipSync(JSON.stringify(o)));
const buoys = JSON.parse(await readFile(new URL('./buoys.json', import.meta.url))), ids = Object.keys(buoys);
const W = ['wave_height', 'wave_peak_period', 'wave_period', 'wave_direction'], A = ['wind_speed_10m', 'wind_direction_10m'];
const recent = ['2026-11-10', '2026-12-24'], past = ['2025-01-01', '2025-12-31'];
try {
  // The surf spots first: every input of the surf formula for the days the Weather Service still serves.
  const none = 'SEW GYX OKX PHI AKQ MHX ILM CHS HGX', S = REGIONS.flatMap(g => g.spots).filter(s => !none.includes(s.office)), // offices with no surf forecast to compare with
     vars = ['wave_height', 'wave_peak_period', 'wave_direction', 'swell_wave_height', 'swell_wave_period', 'swell_wave_peak_period', 'swell_wave_direction', 'secondary_swell_wave_height', 'secondary_swell_wave_period', 'secondary_swell_wave_direction', 'wind_wave_height', 'wind_wave_period', 'wind_wave_direction'], spots = {};
  if (process.env.SPOTS) for (let i = 0; i < S.length; i += 10) {
    const b = S.slice(i, i + 10), j = await ask('marine-api.open-meteo.com/v1/marine', { latitude: b.map(s => s.off[0]).join(), longitude: b.map(s => s.off[1]).join(), hourly: vars.join(), models: MODELS.map(m => m.id).join(), timezone: 'GMT', start_date: recent[0], end_date: recent[1], cell_selection: 'sea' }, b.length * 5.2 * 45 / 14);
    b.forEach((s, k) => spots[s.id] = j[k].hourly);
  }
  if (process.env.SPOTS) await save('spots', spots); console.log('spots', Math.round(used));
  for (const [name, [a, z], step, days] of [['recent', recent, 1, 45]]) {
    const waves = {}, winds = {};
    for (let i = 0; i < ids.length; i += 8) {
      const b = ids.slice(i, i + 8), at = { latitude: b.map(x => buoys[x][0]).join(), longitude: b.map(x => buoys[x][1]).join(), timezone: 'GMT', start_date: a, end_date: z };
      const j = await ask('marine-api.open-meteo.com/v1/marine', { ...at, hourly: W.join(), models: MODELS.map(m => m.id).join(), cell_selection: 'sea' }, b.length * 1.6 * days / 14);
      b.forEach((x, k) => waves[x] = thin(j[k].hourly, step));
    }
    await save(name + '-waves', waves); console.log(name, 'waves', Math.round(used));
    if (name === 'recent') {
      for (let i = 0; i < ids.length; i += 8) {
        const b = ids.slice(i, i + 8), j = await ask('historical-forecast-api.open-meteo.com/v1/forecast', { latitude: b.map(x => buoys[x][0]).join(), longitude: b.map(x => buoys[x][1]).join(), timezone: 'GMT', start_date: a, end_date: z, hourly: A.join(), models: WINDS.map(m => m.id).join(), wind_speed_unit: 'mph' }, b.length * days / 14);
        b.forEach((x, k) => winds[x] = j[k].hourly);
      }
      await save(name + '-winds', winds);
    }
  }
} catch (e) { console.log('Stopped:', e.message); }
console.log('Calls used, about', Math.round(used));
