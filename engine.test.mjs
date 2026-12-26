import test from 'node:test'; import assert from 'node:assert/strict';
import * as e from './engine.mjs';
const TZ = 'America/Los_Angeles', near = (a, b, d) => assert.ok(Math.abs(a - b) <= d, `${a} is not within ${d} of ${b}`);
test('surf height matches the published examples', () => { near(e.breaking(1.5, 14) * 3.28084, 7.5, .1); near(e.breaking(1.5, 8) * 3.28084, 6, .1); assert.equal(e.breaking(0, 14), 0); });
test('swell outside the window gives no surf, and the edge gives some', () => {
  assert.equal(e.reach(100, [180, 330]), 0); assert.equal(e.reach(270, [180, 330]), 1); assert.equal(e.reach(190, [180, 330]), .5);
  assert.equal(e.reach(5, [300, 60]), 1); assert.equal(e.reach(200, [300, 60]), 0);
});
test('directions average as vectors', () => { assert.equal(e.meanDir([350, 10]), 0); assert.equal(e.meanDir([80, 100]), 90); assert.equal(e.meanDir([]), null); });
test('wind from the land is offshore', () => {
  assert.equal(e.windKind(10, 90, 270), 'offshore'); assert.equal(e.windKind(10, 270, 270), 'onshore'); assert.equal(e.windKind(10, 0, 270), 'cross-shore');
  assert.equal(e.windKind(3, 270, 270), 'light'); assert.equal(e.windKind(10, 350, 10), 'onshore');
});
test('a missing swell is unknown, not zero', () => {
  assert.equal(e.swells({ wave_height: [null] }, 0), null); assert.equal(e.surf(null, {}), null);
  assert.deepEqual(e.swells({ wave_height: [2], wave_peak_period: [14], wave_direction: [270] }, 0), [{ h: 2, t: 14, d: 270 }]);
  assert.equal(e.swells({ swell_wave_height: [1], swell_wave_period: [12], swell_wave_direction: [270], secondary_swell_wave_height: [null] }, 0).length, 1);
});
test('main swell does not mix two different swells', () => {
  const s = { window: [180, 330], exposure: 1 }, m = (h, t, d) => { const list = [{ h, t, d }]; return { list, ft: e.surf(list, s) }; };
  const r = e.mainSwell([m(1, 16, 270), m(1.1, 15, 275), m(1, 7, 310)], e.surf([{ h: 1.05, t: 15.5, d: 270 }], s), s);
  near(r.t, 15.5, .01); near(r.d, 273, 1);
});
test('sunrise and sunset, in winter and summer time', () => {
  const [r, s] = e.sun(Date.UTC(2026, 11, 25), 37.77, -122.42, TZ); near(r, 7 * 60 + 23, 3); near(s, 16 * 60 + 56, 3);
  const [r2, s2] = e.sun(Date.UTC(2026, 5, 21), 37.77, -122.42, TZ); near(r2, 5 * 60 + 48, 3); near(s2, 20 * 60 + 35, 3);
});
test('the day starts at local midnight', () => assert.equal(new Date(e.midnight(Date.parse('2026-12-26T07:30:00Z'), TZ)).toISOString(), '2026-12-25T00:00:00.000Z'));
test('hours are placed by their label when clocks change', () => {
  const start = Date.UTC(2027, 2, 14), p = e.pick({ time: ['2027-03-14T00:00', '2027-03-14T01:00', '2027-03-14T03:00'], x_m: [1, 2, 3] }, 'm', ['x'], start);
  assert.deepEqual(p.x.slice(0, 5), [1, 2, null, 3, null]);
});
test('tide curve passes through highs and lows', () => { const t = [[0, 0, 'L'], [360, 6, 'H'], [720, 1, 'L']]; near(e.tideAt(t, 180), 3, 1e-9); assert.equal(e.tideAt(t, 360), 6); assert.equal(e.tideAt(t, 900), null); });
test('best window stays in daylight and after now', () => {
  const s = Array(24).fill(.5); s[3] = 1; s[4] = 1; s[9] = .9; s[10] = .9;
  const b = e.bestWindow(s, 0, [7 * 60 + 20, 17 * 60]); assert.ok(b.from <= 9 && b.to >= 11 && b.from >= 8);
  assert.ok(e.bestWindow(s, 0, [440, 1020], 12).from >= 12); assert.equal(e.bestWindow(s, 0, [440, 1020], 16), null);
});
test('a day under 80% covered is blank', () => { const h = Array(48).fill(2); h.fill(null, 34); assert.deepEqual(e.daily(h, [[420, 1020], [420, 1020]]), [2, null]); });
const SRF = `CAZ362-364-252315-
Malibu Coast-
158 AM PST Fri Dec 25 2026

.TODAY...
Rip Current Risk*.............High.
Surf Height...................1 to 3 feet increasing to 4 to 6 
                              feet Friday afternoon. Highest on 
                              west-facing beaches.
Water Temperature.............64 to 70 degrees.

.SATURDAY...
Surf Height...................4 to 6 feet. Sets to 9 feet.

$$
CAZ529-260800-
.TODAY...
Surf Height...................West Facing Beaches - 13 to 17 feet.
                              South Facing Beaches - 6 to 10 feet.
.THIS AFTERNOON THROUGH SUNDAY...
Surf Height...................1 foot or less.
$$`;
test('surf zone forecast', () => {
  const d = Date.UTC(2026, 11, 25), a = e.readSRF(SRF, 'CAZ364', 180, d + 2 * 36e5, d);
  assert.deepEqual(a.map(p => [p.lo, p.hi, p.from, p.to, p.rip]), [[1, 6, 0, 0, 'High'], [4, 6, 1, 1, null]]); assert.equal(a[0].water, '64 to 70');
  const b = e.readSRF(SRF, 'CAZ529', 170, d, d); assert.deepEqual([b[0].lo, b[0].hi], [6, 10]); assert.deepEqual([b[1].lo, b[1].hi, b[1].from, b[1].to], [0, 1, 0, 2]);
  assert.equal(e.readSRF(SRF, 'CAZ529', 265, d, d)[0].hi, 17); assert.equal(e.readSRF(SRF, 'CAZ999', 170, d, d), null);
  assert.deepEqual(e.zoneList('CAZ340>342-346-252315-'), ['CAZ340', 'CAZ341', 'CAZ342', 'CAZ346']);
});
test('buoys skip missing readings', () => {
  const t = '#YY  MM DD hh mm WDIR WSPD GST  WVHT   DPD   APD MWD   PRES  ATMP  WTMP\n#yr\n2026 12 25 20 20 MM MM MM MM MM MM MM MM MM 15.0\n2026 12 25 20 00 MM MM MM 2.0 15 8 282 MM MM MM\n';
  const s = '#YY  MM DD hh mm WVHT  SwH  SwP  WWH  WWP SwD WWD\n#yr\n2026 12 25 20 00 2.0 1.5 14.8 MM -99 W N\n';
  const r = e.readBuoy(t, s); assert.deepEqual([r.ft, r.period, r.dir, r.swell, r.water, r.wind], [6.6, 15, 282, 4.9, 59, null]); assert.equal(e.readBuoy('<title>404</title>'), null);
});
test('spots are complete and unique', () => {
  const ids = e.REGIONS.flatMap(g => [g.id, ...g.spots.map(s => s.id)]); assert.equal(new Set(ids).size, ids.length);
  for (const s of e.REGIONS.flatMap(g => g.spots)) {
    assert.ok([s.lat, s.lon, s.faces, s.exposure, ...s.off, ...s.window].every(Number.isFinite), s.name); assert.match(s.zone, /^[A-Z]{2}Z\d{3}$/); assert.match(s.tide, /^\w{7}$/);
    for (const c of s.cams) { assert.ok(['youtube', 'windy', 'image', 'link'].includes(c.type)); assert.match(c.page, /^https:\/\//); assert.match(c.checked, /^\d{4}-\d\d-\d\d$/); assert.ok(c.owner); }
  }
});
test('surf zone forecast, other layouts', () => {
  const d = Date.UTC(2026, 11, 25), hi = `HIZ003-029>031-262000-\nKauai-\n\nNorth Facing       22-26  20-25               20-25  22-26 \nSouth Facing         3-5    2-4                 2-4    2-4 \n\n.REST OF TODAY...\nWeather.....................Sunny.\n$$`;
  const h = e.readSRF(hi, 'HIZ029', 350, d, d); assert.deepEqual(h.map(p => [p.name, p.lo, p.hi, p.from]), [['Friday', 20, 26, 0], ['Saturday', 20, 26, 1]]); assert.equal(e.readSRF(hi, 'HIZ031', 190, d, d)[0].hi, 5);
  const box = `MAZ022-261100-\n.SATURDAY...\nRip Current Risk*...\n   East Coast...............High. \nSurf Height...\n   East Coast...............8 to 11 feet. \n   South Coast..............2 to 3 feet. \nWeather.....................Sunny.\n\n.SUNDAY...Surf height 3 to 5 feet. Partly sunny.\n.NEW YEARS EVE...Surf height 9 feet.\n$$`;
  assert.deepEqual(e.readSRF(box, 'MAZ022', 80, d, d).map(p => [p.lo, p.hi, p.rip, p.from]), [[8, 11, 'High', 1], [3, 5, null, 2]]);
});
test('regions refresh when due, or when their spots change', () => {
  const g = e.REGIONS[0], now = Date.now(), old = { sig: e.signature(g), made: new Date(now - 36e5).toISOString() };
  assert.equal(e.due(g, old, now), false); assert.equal(e.due(g, { ...old, sig: 'x' }, now), true); assert.equal(e.due(g, old, now + g.every * 36e5), true); assert.equal(e.due(g, null), true);
});
test('a west-facing beach between two listed sides takes the bigger surf', () => {
  const t = 'CAZ509-250600-\n\n.TODAY...\nSurf Height...................Northwest Facing Beaches - 8 to 12 feet.\n                              Southwest Facing Beaches - 3 to 5 feet.\n\n$$', at = Date.UTC(2026, 11, 24);
  for (const [faces, hi] of [[268, 12], [270, 12], [300, 12], [200, 5]]) assert.equal(e.readSRF(t, 'CAZ509', faces, at + 8 * 3600e3, at)[0].hi, hi);
});
test('swell wraps 20 degrees past the window, and a very wide window stays open', () => {
  const at = d => e.surf([{ h: 2, t: 12, d }], { window: [180, 300], exposure: 1 });
  assert.ok(at(310) > 0); assert.equal(at(325), 0); assert.equal(e.reach(10, [0, 380]), 1); assert.equal(e.reach(100, [-10, 90]), 0); assert.ok(e.reach(355, [-10, 90]) > 0);
});
test('height corrections name real spots, regions and models, and stay in a sane range', async () => {
  const T = await import('./tuning.mjs'), { MODELS } = await import('./places.mjs'), ids = new Set(e.REGIONS.flatMap(g => g.spots.map(s => s.id))), regions = new Set(e.REGIONS.map(g => g.id));
  for (const [id, [scale, grow]] of Object.entries(T.SPOTS)) { assert.ok(ids.has(id), id); assert.ok(scale > .1 && scale < 2 && Math.abs(grow) <= 1, id); }
  for (const r of [...Object.keys(T.REGION), ...Object.keys(T.MODEL)]) assert.ok(regions.has(r), r);
  for (const m of Object.values(T.MODEL)) assert.deepEqual(Object.keys(m).sort(), MODELS.map(x => x.id).sort());
  for (const g of e.REGIONS) for (const s of g.spots) { const t = e.tuned(s, g.id); assert.ok(t.scale > 0 && Number.isFinite(t.scale), s.id); }
});
test('live correction moves nearby hours, fades out, and can run again', () => {
  const now = Date.parse('2026-12-26T20:00:00Z'), raw = Array(240).fill(4), sun = Array.from({ length: 10 }, () => [440, 1020]); // noon in California
  const make = () => ({ tz: TZ, start: '2026-12-26', spots: [{ id: 'x', sun, hours: { raw, rest: Array(240).fill(1) } }] });
  const read = [['2026-12-26T19:00:00Z', 6]], d = e.correct(make(), { x: read }, now), s = d.spots[0];
  near(s.hours.surf[11], 4 * 1.5 ** .95, .06); assert.ok(s.hours.surf[17] < s.hours.surf[11] && s.hours.surf[17] > 4.5); near(s.hours.surf[90], 4, .1);
  assert.deepEqual(s.hours.raw, raw); assert.ok(s.days[0] > 5); assert.ok(s.live.change > .4); assert.ok(s.best[0].from >= 12);
  assert.deepEqual(e.correct(structuredClone(d), {}, now).spots[0].hours.surf, s.hours.surf); // the kept reading gives the same answer
  assert.deepEqual(e.correct(structuredClone(d), {}, now + 13 * 36e5).spots[0].hours.surf, raw); // an old reading is dropped
  assert.equal(e.gap([4], [[0, 400]]), .7); assert.equal(e.gap([null], [[0, 4]]), null); assert.equal(e.correct(make(), {}, now).spots[0].live, null);
});
test('nearshore readings become surf in feet', () => {
  const t = 'Dataset {\n}\n---\nwaveTime[2]\n1798311600, 1798315200\n\nwaveHs[2]\n1.5, NaN\n\nwaveTp[2]\n14.0, 14.0\n';
  assert.deepEqual(e.readNear(t, 1), [['2026-12-26T19:00:00.000Z', 7.5]]); assert.deepEqual(e.readNear('Error {', 1), []);
});
test('live correction points name real California spots', async () => {
  const T = await import('./tuning.mjs'), ids = new Set(e.REGIONS.filter(g => g.area === 'California').flatMap(g => g.spots.map(s => s.id)));
  for (const [id, [point, factor]] of Object.entries(T.NEAR)) { assert.ok(ids.has(id), id); assert.match(point, /^[A-Z]{1,2}\d{3,4}$/); assert.ok(factor > .2 && factor < 1.5, id); }
});
