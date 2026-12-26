// Keeps a daily record of the app's surf height next to the Weather Service's, so that each spot's height can be corrected later.
import { readFile, writeFile } from 'node:fs/promises';
import { wall } from './engine.mjs';
const DAY = 86400e3, KEEP = 66, dayAfter = (start, d) => new Date(Date.parse(start) + d * DAY).toISOString().slice(0, 10);
const mean = a => { const v = a.filter(x => x != null); return v.length ? +(v.reduce((x, y) => x + y) / v.length).toFixed(1) : null; };

// Heights are recorded before the live correction, so the record keeps judging the forecast itself.
// Adds today and tomorrow from one region's forecast to log = { date: { spot id: entry } }.
// Tomorrow's entry is replaced once that day has a daytime Weather Service height of its own. A forecast issued after midday often
// covers "this afternoon through tomorrow", so it does not replace the morning's height for today.
export function record(log, data) {
  // What each model said 3 and 6 days ahead, to learn later which one to trust further out. The first forecast of the day is kept.
  for (const s of data.spots) for (const d of [3, 6]) {
    const early = ((log[dayAfter(data.start, d)] ??= {})[s.id] ??= {}).early ??= {};
    early[d] ??= Object.fromEntries(Object.entries(s.models).map(([m, v]) => [m, v[d]]));
  }
  for (const s of data.spots) for (const d of [0, 1]) {
    const p = s.srf?.periods.find(x => x.lo != null && !/night|evening/i.test(x.name) && x.from <= d && d <= x.to);
    if (!p || s.days[d] == null) continue;
    const date = dayAfter(data.start, d), late = wall(Date.parse(s.srf.issued), data.tz) - Date.parse(data.start) > 12.5 * 3600e3;
    if (d === 0 && late && log[date]?.[s.id]?.ahead === 0) continue;
    const [rise, set] = s.sun[d], day = k => mean(s.hours[k].slice(d * 24 + Math.ceil(rise / 60), d * 24 + Math.floor(set / 60) + 1));
    const noon = d * 24 + 12;
    (log[date] ??= {})[s.id] = {
      ...(log[date][s.id]?.early && { early: log[date][s.id].early }),
      region: data.region, ahead: d, made: data.made, issued: s.srf.issued, ours: s.hours.raw ? day('raw') : s.days[d], models: Object.fromEntries(Object.entries(s.models).map(([m, v]) => [m, v[d]])),
      nws: [p.lo, p.hi], swell: day('swell'), period: day('period'), dir: s.hours.dir[noon], exposure: s.exposure, window: s.window,
    };
  }
  return log;
}
export const trim = log => Object.fromEntries(Object.keys(log).sort().slice(-KEEP).map(k => [k, log[k]]));

// Updates the record in public/data/ from the region files there.
export async function update(dir, ids) {
  const read = f => readFile(new URL(f, dir), 'utf8').then(JSON.parse), log = await read('heights.json').catch(e => { if (e.code === 'ENOENT') return {}; throw e; });
  for (const id of ids) { const d = await read(id + '.json').catch(() => null); if (d) record(log, d); }
  const out = trim(log);
  await writeFile(new URL('heights.json', dir), JSON.stringify(out));
  return out;
}
