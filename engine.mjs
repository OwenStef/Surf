// Fetches every source, tolerates any of them failing, and returns one plain object for the page.
import { createHash } from 'node:crypto';
import { REGIONS, MODELS, WINDS } from './places.mjs';
import * as T from './tuning.mjs';

export const DAYS = 10, HOURS = DAYS * 24; // hour 0 = local midnight today
const HOUR = 3600e3, DAY = 24 * HOUR, FT = 3.28084, G = 9.81, RAD = Math.PI / 180;
export const round = (x, d = 1) => x == null || !isFinite(x) ? null : +x.toFixed(d);
const mean = a => a.length ? a.reduce((x, y) => x + y) / a.length : null;
const known = a => a.filter(x => x != null);

// A site that hangs 3 times in a row is left alone for the rest of the run, so one dead source cannot hold up the others.
const hung = {}, HANGS = 3;
export async function get(url, type = 'json', headers = {}) {
  const { host } = new URL(url);
  let err;
  for (let i = 0; i < 4; i++) {
    if (hung[host] >= HANGS) throw err ?? new Error(`${host} is not answering`);
    try {
      const r = await fetch(url, { headers: { 'User-Agent': 'surf-forecast-app/1.0', Accept: type === 'json' ? 'application/json' : '*/*', ...headers }, signal: AbortSignal.timeout(30000) });
      hung[host] = 0;
      if (r.ok) return await r[type]();
      const body = (await r.text()).slice(0, 160);
      err = new Error(`HTTP ${r.status} ${body}`);
      if ((r.status < 500 && r.status !== 429) || /daily/i.test(body)) break;
    } catch (e) { err = e; if (e.name === 'TimeoutError') hung[host] = (hung[host] || 0) + 1; }
    await new Promise(s => setTimeout(s, 3000 * (i + 1) ** 2));
  }
  throw err;
}

async function pool(items, size, fn) {
  const out = []; let i = 0;
  await Promise.all(Array.from({ length: size }, async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k]); } }));
  return out;
}

// Local wall-clock time, expressed as if it were UTC, so that hour arithmetic is simple.
const fmts = {};
export function wall(ms, tz) {
  const f = fmts[tz] ??= new Intl.DateTimeFormat('en-CA', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
  const p = Object.fromEntries(f.formatToParts(ms).map(x => [x.type, x.value]));
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
}
export const midnight = (now, tz) => { const w = wall(now, tz); return w - w % DAY; };

// ---- Surf math ----

// Breaking wave height (m) from offshore height (m) and period (s): Komar and Gaughan, as used by Caldwell.
export const breaking = (h, t) => h > 0 && t > 0 ? h ** 0.8 * (G * t / (4 * Math.PI) / Math.sqrt(G)) ** 0.4 : 0;

// Share of a swell that reaches the spot: 0 outside its window, rising to 1 over the first 20 degrees inside.
export function reach(dir, [from, to], edge = 20) {
  const open = to - from + (to < from ? 360 : 0), width = open % 360 || 360, d = ((dir - from) % 360 + 360) % 360;
  if (open >= 360) return 1;
  return d > width ? 0 : Math.min(1, d / edge, (width - d) / edge);
}

// Average direction, as vectors, so that 350 and 10 give 0 and not 180.
export function meanDir(dirs) {
  if (!dirs.length) return null;
  const x = mean(dirs.map(d => Math.cos(d * RAD))), y = mean(dirs.map(d => Math.sin(d * RAD)));
  return (Math.round(Math.atan2(y, x) / RAD) + 360) % 360;
}

export const apart = (a, b) => Math.abs(((a - b) % 360 + 540) % 360 - 180);
// Wind directions say where wind comes from, so wind from the way the beach faces is onshore.
export const windKind = (mph, from, faces) => mph < 5 ? 'light' : apart(from, faces) <= 60 ? 'onshore' : apart(from, faces) >= 120 ? 'offshore' : 'cross-shore';

// Every swell one model reports for one hour. A model with no separate swells gives its whole sea as one.
export function swells(m, i) {
  const at = k => m[k]?.[i] ?? null, out = [];
  // Waves with a height but no period or direction are unknown, not flat.
  const done = keys => !out.length && keys.some(k => at(k) > 0) ? null : out;
  const add = (h, t, d) => { if (h != null && t != null && d != null && h > 0 && t > 0) out.push({ h, t, d }); };
  if (at('swell_wave_height') != null) {
    add(at('swell_wave_height'), at('swell_wave_peak_period') ?? at('swell_wave_period'), at('swell_wave_direction'));
    add(at('secondary_swell_wave_height'), at('secondary_swell_wave_period'), at('secondary_swell_wave_direction'));
    add(at('wind_wave_height'), at('wind_wave_period'), at('wind_wave_direction'));
    return done(['swell_wave_height', 'secondary_swell_wave_height', 'wind_wave_height']);
  }
  if (at('wave_height') == null) return null; // no data, which is not the same as no surf
  add(at('wave_height'), at('wave_peak_period') ?? at('wave_period'), at('wave_direction'));
  return done(['wave_height']);
}

// Corrections found by comparing past forecasts with measurements: one scale and one long-period growth for a spot, and one factor for a model.
const NOT_FITTED = ['mavericks', 'moss-landing', 'la-jolla-shores']; // the nearest nearshore record does not describe these breaks
export const tuned = (spot, region) => {
  const [scale, grow] = T.SPOTS[spot.id] || [spot.exposure * (NOT_FITTED.includes(spot.id) ? 1 : T.REGION[region] ?? T.DEFAULT), 0];
  return { ...spot, scale, grow, factor: T.MODEL[region] || {} };
};
const BEND = 20; // swell wraps, so it reaches a beach from 20 degrees outside the open window on each side
const power = (w, { window: [from, to], grow = 0 }) => breaking(w.h, w.t) * reach(w.d, [from - BEND, to + BEND]) * (Math.min(20, Math.max(5, w.t)) / 12) ** grow;

// Surf height in feet for one model and hour. Swells add by energy.
export function surf(list, spot, model) {
  if (!list) return null;
  return FT * (spot.scale ?? spot.exposure) * (spot.factor?.[model] ?? 1) * Math.sqrt(list.reduce((s, w) => s + power(w, spot) ** 2, 0));
}
// Weighted average. Models that did best at the buoys count more.
const average = m => m.length ? m.reduce((s, x) => s + x.v * x.weight, 0) / m.reduce((s, x) => s + x.weight, 0) : null;

// The main swell across models: the swell that makes the most surf in the model nearest the average,
// averaged only with models whose main swell is clearly the same one.
export function mainSwell(perModel, avg, spot) {
  const tops = perModel.filter(m => m.list?.length).map(m => ({ ft: m.ft, ...[...m.list].sort((a, b) => power(b, spot) - power(a, spot))[0] }));
  if (!tops.length) return null;
  const ref = tops.sort((a, b) => Math.abs(a.ft - avg) - Math.abs(b.ft - avg))[0];
  const same = tops.filter(w => apart(w.d, ref.d) <= 30 && Math.abs(w.t - ref.t) <= 3);
  return { h: mean(same.map(w => w.h)) * FT, t: mean(same.map(w => w.t)), d: meanDir(same.map(w => w.d)) };
}

// Sunrise and sunset as minutes after local midnight (NOAA's short formula). day = local midnight as wall time.
export function sun(day, lat, lon, tz) {
  const n = Math.floor(day / DAY) - Date.UTC(new Date(day).getUTCFullYear(), 0, 1) / DAY, g = 2 * Math.PI / 365 * n;
  const eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const ha = Math.acos(Math.cos(90.833 * RAD) / (Math.cos(lat * RAD) * Math.cos(dec)) - Math.tan(lat * RAD) * Math.tan(dec)) / RAD;
  return [-1, 1].map(s => Math.round((wall(day + (720 - 4 * lon + s * 4 * ha - eq) * 60e3, tz) - day) / 60e3));
}

// Tide height in feet at a minute, along a cosine between the predicted highs and lows. tides = [minute, feet, 'H' or 'L'].
export function tideAt(tides, min) {
  const i = tides.findIndex(t => t[0] > min);
  if (i < 1) return null;
  const [a, x] = tides[i - 1], [b, y] = tides[i];
  return x + (y - x) * (1 - Math.cos(Math.PI * (min - a) / (b - a))) / 2;
}

// ---- Rating. Each part runs 0 to 1 and they multiply. The Sources screen explains these numbers. ----
const ramp = (x, pts) => { // straight lines between [x, y] points
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [a, p] = pts[i - 1], [b, q] = pts[i]; return p + (q - p) * (x - a) / (b - a); }
  return pts.at(-1)[1];
};
export const sizeScore = ft => ramp(ft, [[0.5, 0], [2, 0.5], [3.5, 1], [8, 1], [12, 0.6], [18, 0.2]]);
const WIND = { offshore: [[12, 1], [20, 0.7], [30, 0.3]], 'cross-shore': [[5, 0.9], [10, 0.65], [18, 0.25]], onshore: [[5, 0.8], [10, 0.45], [16, 0.15]] };
export const windScore = (mph, kind) => kind === 'light' ? 1 : ramp(mph, WIND[kind]);
export const tideScore = (level, best) => level == null || best === 'any' ? 1 : 1 - 0.35 * Math.min(1, Math.abs(level - { low: 0, mid: 0.5, high: 1 }[best]) * (best === 'mid' ? 2 : 1));

export const LABELS = [[0.7, 'Good'], [0.45, 'Fair to good'], [0.25, 'Fair'], [0.1, 'Poor'], [0, 'Very poor']];
export const label = s => LABELS.find(([t]) => s >= t)[1];

// Best stretch of 2 to 4 hours, using only whole daylight hours from `after` on. Returns null when none is left.
export function bestWindow(score, day, [rise, set], after = 0) {
  const first = Math.max(day * 24 + Math.ceil(rise / 60), after), last = day * 24 + Math.floor(set / 60); // slot i runs from i to i + 1
  let top = null;
  for (let a = first; a + 2 <= last; a++) for (let n = 2; n <= 4 && a + n <= last; n++) {
    const s = score.slice(a, a + n);
    if (s.some(x => x == null)) continue;
    const v = mean(s) + n * 0.01; // prefer a longer stretch when they are about as good
    if (!top || v > top.v) top = { v, from: a, to: a + n, score: mean(s) };
  }
  return top && { from: top.from, to: top.to, score: round(top.score, 2) };
}

// Daylight average for each day. A day a model covers under 80% of is blank.
export function daily(hourly, suns) {
  return suns.map(([rise, set], d) => {
    const s = hourly.slice(d * 24 + Math.ceil(rise / 60), d * 24 + Math.floor(set / 60) + 1), v = known(s);
    return s.length && v.length >= s.length * 0.8 ? round(mean(v), 1) : null;
  });
}

// ---- Live correction ----

// near = [[hour from local midnight, surf in feet], ...], newest last. Returns the app's log gap to those readings, or null.
export function gap(raw, near) {
  const g = (near || []).filter(([i, ft]) => raw[i] != null && ft != null).map(([i, ft]) => Math.log(Math.max(ft, 0.3) / Math.max(raw[i], 0.3)));
  return g.length ? Math.max(-0.7, Math.min(0.7, mean(g))) : null;
}
// Moves the hours around the latest nearshore reading toward it, fading with time, then redoes the scores and days.
// hours.raw keeps the uncorrected surf, so this can run again on the same file with newer readings. near = { spot id: [[ISO time, feet], ...] }.
export function correct(data, near = {}, now = Date.now()) {
  const start = Date.parse(data.start), hourOf = t => Math.floor((wall(t, data.tz) - start) / HOUR);
  for (const s of data.spots) {
    const h = s.hours;
    if (!h.raw) continue; // a file from before this correction
    // A reading from the future is a mistake at the source, so it is ignored.
    const ok = near[s.id]?.filter(([t]) => Date.parse(t) <= now + HOUR);
    if (ok?.length) s.near = ok;
    const last = s.near?.at(-1), at = last ? hourOf(Date.parse(last[0])) : 0;
    const g = last && now - Date.parse(last[0]) < 12 * HOUR ? gap(h.raw, s.near.map(([t, ft]) => [hourOf(Date.parse(t)), ft])) : null;
    h.surf = h.raw.map((ft, i) => ft == null || g == null ? ft : round(ft * Math.exp(g * T.LIVE.gain * Math.exp(-Math.abs(i - at) / T.LIVE.fade)), 1));
    h.score = h.surf.map((ft, i) => ft == null || h.rest[i] == null ? null : round(sizeScore(ft) * h.rest[i], 2));
    s.live = g == null ? null : { at: last[0], ft: last[1], change: round(Math.exp(g * T.LIVE.gain) - 1, 2) };
    s.days = daily(h.surf, s.sun);
    s.best = s.sun.map((x, d) => bestWindow(h.score, d, x, hourOf(now)));
  }
  return data;
}

// ---- Reading the government text products ----

const WEEK = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
export function zoneList(head) { // "CAZ362-364-252315-" or "CAZ340>346-..." to full zone ids
  const out = []; let pre = '', last;
  for (const m of head.replace(/\d{6}-\s*$/, '').matchAll(/([A-Z]{2}Z)?(\d{3})(?!\d)([->])/g)) {
    pre = m[1] || pre;
    if (last?.range) for (let n = last.n + 1; n < +m[2]; n++) out.push(pre + String(n).padStart(3, '0'));
    out.push(pre + m[2]); last = { n: +m[2], range: m[3] === '>' };
  }
  return out;
}
// Surf zone forecast for one zone. day0 = local midnight today as wall time, issued = wall time.
const SIDES = { north: 0, northeast: 45, east: 90, southeast: 135, south: 180, southwest: 225, west: 270, northwest: 315 };
export function readSRF(text, zone, faces, issued, day0) {
  const block = text.split('$$').find(b => zoneList((b.match(/^[A-Z]{2}Z\d{3}[-\d>A-Z\n]*?\d{6}-/m) || [''])[0]).includes(zone));
  if (!block) return null;
  const periods = [], back = new Date(issued).getUTCDay(), base = Math.floor(issued / DAY) - Math.floor(day0 / DAY);
  const dayOf = s => { const w = WEEK.findIndex(d => s.includes(d)); return base + (w < 0 ? 0 : (w - back + 7) % 7); };
  // Hawaii lists surf in a table: one row per shore, with morning and evening for today and tomorrow.
  const shores = [...block.matchAll(/^(\w+) Facing +(\d+)-(\d+) +(\d+)-(\d+) +(\d+)-(\d+) +(\d+)-(\d+)/gm)].sort((a, b) => apart(SIDES[a[1].toLowerCase()], faces) - apart(SIDES[b[1].toLowerCase()], faces))[0];
  if (shores) return [0, 1].map(d => { const n = shores.slice(2 + d * 4, 6 + d * 4).map(Number), day = base + d; return { name: d ? 'Tomorrow' : 'Today', text: `${shores[1]} facing shores: ${n[0]} to ${n[1]} feet in the morning, ${n[2]} to ${n[3]} feet in the evening.`, lo: Math.min(...n), hi: Math.max(...n), rip: null, water: null, from: day, to: day }; })
    .map(p => ({ ...p, name: WEEK[new Date(day0 + p.from * DAY).getUTCDay()].toLowerCase().replace(/^./, c => c.toUpperCase()) }));
  for (const part of block.split(/^\.(?=[A-Z])/m).slice(1)) {
    const name = part.match(/^([A-Z ]+?)\.\.\./)?.[1];
    if (!name || !/DAY|TODAY|TONIGHT|AFTERNOON|MORNING|EVENING/.test(name)) continue;
    const field = f => { const m = part.match(new RegExp(`^${f}\\*?\\.{2,}(.*(?:\\n {3,}\\S.*)*)`, 'mi')); return m ? m[1].replace(/-\n +/g, '-').replace(/\s+/g, ' ').trim() : null; };
    let height = field('Surf Height') || part.replace(/\s+/g, ' ').match(/\.\.\.Surf height (.*?(?:feet|foot))\b/)?.[1];
    if (!height) continue;
    const sides = [...height.matchAll(/(\w+)(?:[- ]Facing Beaches ?-+| Coast\.{2,}) ?(.*?)(?=\w+[- ]Facing Beaches ?-|\w+ Coast\.\.|$)/gi)];
    const off = s => apart(SIDES[s[1].toLowerCase()] ?? 270, faces); // the listed side nearest the way the beach faces
    const top = s => Math.max(...(s[2].match(/\d+/g) || [0]).map(Number)), best = Math.min(...sides.map(off));
    // A west-facing beach sits about halfway between "Northwest" and "Southwest" and catches both, so near-ties take the bigger surf.
    if (sides.length) height = sides.filter(x => off(x) <= best + 15).sort((a, b) => top(b) - top(a))[0][2].trim();
    const nums = [...height.replace(/\b(local )?(sets|up) (up )?to .*?(feet|foot|ft)\.?/gi, '').matchAll(/(\d+)(?: ?(?:to|-) ?(\d+))? ?(?:feet|foot|ft)/gi)].flatMap(m => m[2] ? [+m[1], +m[2]] : /less|under|below/i.test(height) ? [0, +m[1]] : [+m[1]]);
    const [a, b] = name.split(' THROUGH ').map(dayOf);
    periods.push({ name: name[0] + name.slice(1).toLowerCase(), text: height, lo: nums.length ? Math.min(...nums) : null, hi: nums.length ? Math.max(...nums) : null,
      rip: field('Rip Current Risk')?.match(/\b(Low|Moderate|High)\b/i)?.[0] || null, water: field('Water Temperature')?.match(/\d.*\d/)?.[0] || null, from: a, to: Math.max(a, b ?? a) });
  }
  return periods.length ? periods : null;
}

// Latest reading from a buoy's standard and wave-detail files. Missing values are MM, 99 or -99.
export function readBuoy(txt, spec = '') {
  const rows = t => { const l = t.split('\n').filter(x => x.trim()); if (!/^#YY/.test(l[0] || '')) return []; const k = l[0].slice(1).trim().split(/\s+/); return l.filter(x => x[0] !== '#').map(x => { const v = x.trim().split(/\s+/); return Object.fromEntries(k.map((n, i) => [n, v[i]])); }); };
  const num = (v, bad = 99) => v == null || isNaN(+v) || +v <= -99 || +v >= bad ? null : +v;
  const at = r => Date.UTC(r.YY, r.MM - 1, r.DD, r.hh, r.mm), R = rows(txt), w = R.find(r => num(r.WVHT) != null);
  if (!w) return null;
  const s = rows(spec).find(r => at(r) === at(w) && num(r.SwH) != null), temp = R.find(r => num(r.WTMP) != null);
  return { at: new Date(at(w)).toISOString(), ft: round(num(w.WVHT) * FT, 1), period: num(w.DPD), dir: num(w.MWD, 361),
    swell: s ? round(num(s.SwH) * FT, 1) : null, swellPeriod: s ? num(s.SwP) : null, wind: s && num(s.WWH) != null ? round(num(s.WWH) * FT, 1) : null,
    water: temp && at(w) - at(temp) < 6 * HOUR ? Math.round(num(temp.WTMP) * 9 / 5 + 32) : null };
}

// The last 3 hours of a Scripps nearshore point, as surf in feet: [[ISO time, feet], ...].
export function readNear(txt, factor) {
  const row = k => txt.match(new RegExp(`\\n${k}\\[\\d+\\]\\n(.*)`))?.[1].split(',').map(Number) || [], h = row('waveHs'), p = row('waveTp');
  return row('waveTime').map((t, i) => [new Date(t * 1000).toISOString(), h[i] < 15 && p[i] < 30 ? round(breaking(h[i], p[i]) * FT * factor, 1) : 0]).filter(x => x[1] > 0); // bigger than that is a broken reading
}

// ---- Fetching ----

export const miles = (a, b) => Math.hypot(a.lat - b.lat, (a.lon - b.lon) * Math.cos(a.lat * RAD)) * 69;
const WAVES = ['wave_height', 'wave_peak_period', 'wave_direction', 'swell_wave_height', 'swell_wave_period', 'swell_wave_peak_period', 'swell_wave_direction',
  'secondary_swell_wave_height', 'secondary_swell_wave_period', 'secondary_swell_wave_direction', 'wind_wave_height', 'wind_wave_period', 'wind_wave_direction'];
const AIR = ['wind_speed_10m', 'wind_gusts_10m', 'wind_direction_10m'];
// A combined response names each series variable_model, and a single-model response just variable. Hours are placed by their own time label.
export function pick(hourly, id, vars, start) {
  const slot = hourly.time.map(t => Math.round((Date.parse(t + 'Z') - start) / HOUR));
  return Object.fromEntries(vars.map(v => {
    const a = Array(HOURS).fill(null), src = hourly[`${v}_${id}`] || hourly[v] || [];
    slot.forEach((h, i) => { if (h >= 0 && h < HOURS) a[h] = src[i] ?? null; });
    return [v, a];
  }));
}

// Latest buoy readings for a region: { station: reading or null }.
export async function buoys(region, log = () => {}) {
  const ids = [...new Set(region.spots.flatMap(s => s.buoys))], base = 'https://www.ndbc.noaa.gov/data/realtime2/';
  const got = await pool(ids, 4, async id => {
    try { return readBuoy(await get(`${base}${id}.txt`, 'text'), await get(`${base}${id}.spec`, 'text').catch(() => '')); }
    catch (e) { log(`Buoy ${id}: ${e.message}`); return null; }
  });
  return Object.fromEntries(ids.map((id, i) => [id, got[i]]).filter(x => x[1]));
}

// Latest nearshore waves for a region's spots, which Scripps works out from the live buoys every hour: { spot id: readings }.
export async function nearshore(region, log = () => {}) {
  const base = 'https://thredds.cdip.ucsd.edu/thredds/dodsC/cdip/model/MOP_alongshore/', spots = region.spots.filter(s => T.NEAR[s.id]), out = {};
  await pool(spots, 4, async s => {
    const [point, factor] = T.NEAR[s.id], file = `${base}${point}_nowcast.nc`;
    try {
      const n = +(await get(file + '.dds', 'text')).match(/waveTime = (\d+)/)[1], cut = `[${n - 3}:1:${n - 1}]`;
      const r = readNear(await get(`${file}.ascii?` + encodeURI(['waveTime', 'waveHs', 'waveTp'].map(v => v + cut).join()), 'text'), factor);
      if (r.length) out[s.id] = r;
    } catch (e) { log(`Nearshore ${point}: ${e.message}`); }
  });
  return out;
}

// Weather Service surf zone forecasts for a region's spots: { spot id: { office, issued, periods } }. Days count from start, the forecast's local midnight.
export async function surfZones(region, start, log = () => {}, now = Date.now()) {
  const { tz, spots } = region, out = {}, today = Math.floor((wall(now, tz) - start) / DAY);
  await pool([...new Set(spots.map(s => s.office))], 3, async o => {
    try {
      const l = await get('https://api.weather.gov/products/types/SRF/locations/' + o), p = await get('https://api.weather.gov/products/' + l['@graph'][0].id);
      for (const s of spots.filter(x => x.office === o)) {
        const periods = readSRF(p.productText, s.zone, s.faces, wall(Date.parse(p.issuanceTime), tz), start)?.filter(x => x.to >= today);
        if (periods?.length) out[s.id] = { office: o, issued: p.issuanceTime, periods }; else log(`Surf zone forecast: nothing current for ${s.name}`);
      }
    } catch (e) { log(`Surf zone forecast ${o}: ${e.message}`); }
  });
  if (!Object.keys(out).length) throw new Error('no zone found');
  return out;
}

// Active Weather Service alerts for a region's zones.
export async function warnings(region) {
  const zones = [...new Set(region.spots.map(s => s.alertZone))], j = await get('https://api.weather.gov/alerts/active?zone=' + zones.join());
  return j.features.map(({ properties: p }) => ({ event: p.event, area: p.areaDesc, text: p.description, action: p.instruction, ends: p.ends || p.expires, zones: (p.geocode?.UGC || []).filter(z => zones.includes(z)) }));
}

// Tide times from an older file, moved to count from this file's first midnight.
export const oldTides = (was, start) => Object.fromEntries(Object.entries(was?.tides || {}).map(([id, t]) => [id, t.map(([m, ft, k]) => [m - (start - Date.parse(was.start)) / 60e3, ft, k])]).filter(([, t]) => t.at(-1)?.[0] > 2 * 1440));

// was = the last forecast for this region, which fills in tides and alerts when their source does not answer.
export async function build(region, log = () => {}, now = Date.now(), was = null) {
  const { tz } = region, start = midnight(now, tz), sources = [];
  const attempt = async (id, name, by, url, fn) => {
    try { const v = await fn(); sources.push({ id, name, by, url, ok: true }); return v; }
    catch (e) { log(`${region.id}, ${name}: ${e.message}`); sources.push({ id, name, by, url, ok: false, error: 'No data on this refresh' }); return null; }
  };
  const spots = region.spots, suns = spots.map(s => Array.from({ length: DAYS }, (_, d) => sun(start + d * DAY, s.lat, s.lon, tz)));

  // One request for every model. Open-Meteo counts variables x models / 10 per place, so a spot costs about 6 of the 10,000 free daily calls.
  const ask = async (host, points, vars, ids) => {
    const j = await get(`https://${host}?` + new URLSearchParams({ latitude: points.map(p => p[0]).join(), longitude: points.map(p => p[1]).join(), hourly: vars.join(), models: ids.join(), timezone: tz, forecast_days: String(DAYS), wind_speed_unit: 'mph', cell_selection: 'sea' }));
    return Array.isArray(j) ? j : [j];
  };
  const load = async (host, points, vars, list) => {
    const raw = {}, all = await ask(host, points, vars, list.map(m => m.id)).catch(e => { log(`${region.id}, ${host}: ${e.message}`); return e; });
    await pool(list, 2, m => attempt(m.id, m.name, m.by, 'https://open-meteo.com/', async () => {
      if (all instanceof Error && /daily/i.test(all.message)) throw new Error('daily limit');
      const got = (all instanceof Error ? await ask(host, points, vars, [m.id]) : all).map(x => pick(x.hourly, m.id, vars, start));
      if (!got.some(x => known(x[vars[0]].slice(0, 48)).length >= 24)) throw new Error('no usable values');
      raw[m.id] = got;
    }));
    return raw;
  };
  const waves = load('marine-api.open-meteo.com/v1/marine', spots.map(s => s.off), WAVES, MODELS);
  const winds = load('api.open-meteo.com/v1/forecast', spots.map(s => [s.lat, s.lon]), AIR, WINDS);

  const ymd = t => new Date(t).toISOString().slice(0, 10).replace(/-/g, '');
  const tides = attempt('tides', 'Tide predictions', 'NOAA Tides and Currents', 'https://tidesandcurrents.noaa.gov/', async () => {
    const out = {};
    await pool([...new Set(spots.map(s => s.tide))], 3, async id => {
      try {
        const j = await get('https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?' + new URLSearchParams({ product: 'predictions', station: id, begin_date: ymd(start - DAY), end_date: ymd(start + DAYS * DAY), interval: 'hilo', datum: 'MLLW', units: 'english', time_zone: 'lst_ldt', format: 'json' }));
        if (!j.predictions) throw new Error(j.error?.message || 'no predictions');
        out[id] = j.predictions.map(p => [Math.round((Date.parse(p.t.replace(' ', 'T') + 'Z') - start) / 60e3), round(+p.v, 1), p.type]);
      } catch (e) { log(`Tides ${id}: ${e.message}`); }
    });
    if (!Object.keys(out).length) throw new Error('no station answered');
    return out;
  });
  const readings = attempt('buoys', 'Wave buoys', 'NOAA National Data Buoy Center', 'https://www.ndbc.noaa.gov/', async () => {
    const b = await buoys(region, log);
    if (!Object.keys(b).length) throw new Error('no buoy answered');
    return b;
  });
  const live = !spots.some(s => T.NEAR[s.id]) ? null : attempt('nearshore', 'Live nearshore waves', 'Scripps CDIP, from wave buoys', 'https://cdip.ucsd.edu/', async () => {
    const n = await nearshore(region, log);
    if (!Object.keys(n).length) throw new Error('no point answered');
    return n;
  });
  const srf = attempt('srf', 'Surf zone forecast', 'National Weather Service', 'https://www.weather.gov/beach/', () => surfZones(region, start, log));
  const alerts = attempt('alerts', 'Weather alerts', 'National Weather Service', 'https://www.weather.gov/', () => warnings(region));
  // Windy player links are asked for on every refresh. The key stays here and never reaches the page.
  const key = process.env.WINDY_API_KEY, windy = [...new Set(spots.flatMap(s => s.cams).filter(c => c.type === 'windy').map(c => c.ref))];
  const players = !windy.length ? null : attempt('windy', 'Windy webcams', 'Windy.com', 'https://www.windy.com/webcams', async () => {
    if (!key) throw new Error('no key');
    const out = {};
    for (let i = 0; i < windy.length; i += 50) {
      const j = await get(`https://api.windy.com/webcams/api/v3/webcams?limit=50&include=player,urls&webcamIds=${windy.slice(i, i + 50).join()}`, 'json', { 'x-windy-api-key': key });
      for (const w of j.webcams) if (w.status === 'active') out[w.webcamId] = { play: w.player?.live || w.player?.day, page: w.urls?.detail };
    }
    if (!Object.keys(out).length) throw new Error('none active');
    return out;
  });

  const [W, A, C0, B, F, N0, P, L] = await Promise.all([waves, winds, tides, readings, srf, alerts, players, live]);
  if (!Object.keys(W).length) throw new Error('No wave model could be reached');
  if (!Object.keys(A).length) throw new Error('No wind model could be reached'); // nothing could be rated, so the last forecast is better
  const C = { ...oldTides(was, start), ...C0 }, still = N0 ? [] : (was?.alerts || []).filter(a => Date.parse(a.ends) > now), N = N0 ?? (still.length ? still : null);

  const out = spots.map((s, k) => {
    const t = tuned(s, region.id), weight = Object.fromEntries(MODELS.map(m => [m.id, m.weight]));
    const perModel = Object.entries(W).map(([id, x]) => ({ id, hours: Array.from({ length: HOURS }, (_, i) => { const list = swells(x[k], i); return { list, weight: weight[id], ft: surf(list, t, id) }; }) }));
    const h = { raw: [], rest: [], swell: [], period: [], dir: [], wind: [], gust: [], from: [], score: [] };
    const curve = C[s.tide] || null;
    for (let i = 0; i < HOURS; i++) {
      const m = perModel.map(x => x.hours[i]).filter(x => x.ft != null), ft = average(m.map(x => ({ v: x.ft, weight: x.weight }))), main = ft == null ? null : mainSwell(m, ft, t);
      h.raw.push(round(ft, 1)); h.swell.push(round(main?.h, 1)); h.period.push(round(main?.t, 0)); h.dir.push(main?.d ?? null);
      const air = WINDS.filter(m => A[m.id]).map(m => ({ ...A[m.id][k], weight: m.weight })).filter(x => x.wind_speed_10m[i] != null && x.wind_direction_10m[i] != null);
      const mph = average(air.map(x => ({ v: x.wind_speed_10m[i], weight: x.weight }))), from = meanDir(air.map(x => x.wind_direction_10m[i]));
      h.wind.push(round(mph, 0)); h.gust.push(round(mean(known(air.map(x => x.wind_gusts_10m[i]))), 0)); h.from.push(from);
      let level = null;
      if (curve) { const near = curve.filter(t => Math.abs(t[0] - i * 60) < 1000).map(t => t[1]), v = tideAt(curve, i * 60 + 30); if (v != null && near.length > 1) level = (v - Math.min(...near)) / (Math.max(...near) - Math.min(...near)); }
      h.rest.push(mph == null ? null : round(windScore(mph, windKind(mph, from, s.faces)) * tideScore(level, s.best), 3)); // everything in the rating but size
    }
    const cams = s.cams.map(c => c.type !== 'windy' ? c : P?.[c.ref]?.play ? { ...c, play: P[c.ref].play, page: P[c.ref].page || c.page } : { ...c, type: 'link' });
    // A spot with no cam borrows the nearest one that needs no lookup.
    const near = cams.length ? null : REGIONS.flatMap(g => g.spots).flatMap(o => o.cams.filter(c => c.type !== 'windy' && c.type !== 'link' && !c.shows.startsWith('Nearby')).map(cam => ({ name: o.name, miles: Math.round(miles(s, o)), cam }))).sort((a, b) => a.miles - b.miles)[0] || null;
    return { id: s.id, nearCam: near, name: s.name, lat: s.lat, lon: s.lon, faces: s.faces, window: s.window, exposure: s.exposure, bestTide: s.best, note: s.note, zone: s.zone, alertZone: s.alertZone, buoys: s.buoys, tide: s.tide, cams,
      sun: suns[k], hours: h, models: Object.fromEntries(perModel.map(m => [m.id, daily(m.hours.map(x => x.ft), suns[k])])), srf: F?.[s.id] || null };
  });
  const order = [...MODELS, ...WINDS].map(m => m.id).concat('srf', 'alerts', 'tides', 'buoys', 'nearshore', 'windy');
  sources.sort((x, y) => order.indexOf(x.id) - order.indexOf(y.id));
  return correct({ sig: signature(region), every: region.every, region: region.id, name: region.name, tz, made: new Date(now).toISOString(), start: new Date(start).toISOString().slice(0, 10), models: MODELS.filter(m => W[m.id]).map(({ id, name }) => ({ id, name })), sources, spots: out, tides: C, buoys: B || {}, alerts: N, checked: N0 || !N ? new Date(now).toISOString() : was.checked || was.made }, L || {}, now);
}

// A region is refetched early when its spots, cams or this file's data shape change.
const SHAPE = 4;
export const signature = region => createHash('sha1').update(SHAPE + JSON.stringify([region, T.DEFAULT, T.REGION[region.id], T.MODEL[region.id], region.spots.map(s => T.SPOTS[s.id])])).digest('hex').slice(0, 12);
export const due = (region, old, now = Date.now()) => !old || old.sig !== signature(region) || now - Date.parse(old.made) > (region.every - 0.8) * HOUR;

// Small index for the Regions screen: each spot's surf for the next days and its cams' owner.
export const summary = (region, data) => ({
  id: region.id, name: region.name, area: region.area, start: data?.start || null,
  spots: region.spots.map(s => ({ id: s.id, name: s.name, lat: s.lat, lon: s.lon, days: data?.spots.find(x => x.id === s.id)?.days.slice(0, 8) || [] })),
});

export { REGIONS };
