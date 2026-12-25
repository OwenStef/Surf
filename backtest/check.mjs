// Runs the app's own surf formula on past model data and compares it with the nearshore wave record. Usage: node backtest/check.mjs <targets.json>
import { readFileSync } from 'node:fs'; import { gunzipSync } from 'node:zlib';
import { REGIONS, surf, swells, tuned, wall } from '../engine.mjs'; import { MODELS } from '../places.mjs';
const T = JSON.parse(readFileSync(process.argv[2])), res = {};
for (const f of ['spots', 'summer']) {
  const P = JSON.parse(gunzipSync(readFileSync(new URL(`./data/${f}.json.gz`, import.meta.url))));
  for (const g of REGIONS) for (const s of g.spots) {
    const h = P[s.id], t = T[s.id]; if (!h || !t) continue;
    const spot = tuned(s, g.id), day = {};
    const ms = MODELS.filter(m => h['wave_height_' + m.id]).map(m => [m, Object.fromEntries(Object.keys(h).filter(k => k.endsWith('_' + m.id)).map(k => [k.slice(0, -m.id.length - 1), h[k]]))]);
    h.time.forEach((x, i) => {
      const w = wall(Date.parse(x + 'Z'), g.tz), hr = new Date(w).getUTCHours(), d = new Date(w).toISOString().slice(0, 10); if (hr < 7 || hr > 17) return;
      let a = 0, b = 0; for (const [m, v] of ms) { const y = surf(swells(v, i), spot, m.id); if (y != null) { a += y * m.weight; b += m.weight; } }
      if (b) (day[d] ??= []).push(a / b);
    });
    const e = Object.entries(day).filter(([d, v]) => v.length > 8 && t[d]).map(([d, v]) => [v.reduce((x, y) => x + y) / v.length, t[d]]); if (!e.length) continue;
    const r = (res[`${f} ${g.id}`] ??= []); r.push([e.reduce((x, y) => x + y[0], 0) / e.length, e.reduce((x, y) => x + y[1], 0) / e.length, e.reduce((x, y) => x + Math.abs(y[0] - y[1]), 0) / e.length]);
    if (process.argv[3] === g.id) console.log(f, s.id, r.at(-1).map(x => x.toFixed(1)).join(' '));
  }
}
for (const [k, v] of Object.entries(res)) console.log(k.padEnd(20), ['app', 'record', 'typical miss'].map((n, i) => `${n} ${(v.reduce((x, y) => x + y[i], 0) / v.length).toFixed(2)}`).join('  '));
