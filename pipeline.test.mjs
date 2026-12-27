// What the refresh does when a source fails or sends nonsense. Every answer is made up here; nothing is fetched.
import test from 'node:test'; import assert from 'node:assert/strict';
import { build, correct, get, oldTides, readNear, swells, REGIONS } from './engine.mjs';
const TZ = 'America/Los_Angeles', NOW = Date.parse('2026-12-27T20:00:00Z'), bay = REGIONS.find(g => g.id === 'bay'), region = { ...bay, spots: bay.spots.slice(0, 2) };
const time = Array.from({ length: 240 }, (_, i) => new Date(Date.parse('2026-12-27') + i * 36e5).toISOString().slice(0, 16)), ok = b => new Response(typeof b === 'string' ? b : JSON.stringify(b));
// Answers every wave or wind request; broken(name, hour) can change a value.
const model = (vars, broken = (_, __, v) => v) => Object.fromEntries([['time', time], ...vars.map(v => [v, time.map((_, i) => broken(v, i, /height/.test(v) ? 2 : /period/.test(v) ? 14 : /direction/.test(v) ? 270 : 8))])]);
const run = async (t, { waves = u => ok(u), wind = u => ok(u), other = () => new Response('no', { status: 404 }), was, broken } = {}) => {
  t.mock.method(globalThis, 'fetch', async url => {
    const u = new URL(url), many = f => u.searchParams.get('latitude').split(',').map(() => ({ hourly: model(u.searchParams.get('hourly').split(','), f) }));
    return u.host.startsWith('marine') ? waves(many(broken)) : u.host === 'api.open-meteo.com' ? wind(many()) : other(u);
  });
  return build(region, () => {}, NOW, was);
};
const gone = () => new Response('no', { status: 404 });
test('a normal refresh gives surf, ratings and best times', async t => { const d = await run(t); assert.ok(d.spots[0].hours.surf[12] > 1); assert.ok(d.spots[0].best[1]); assert.equal(d.alerts, null); assert.deepEqual(d.tides, {}); });
test('no wave or no wind models keeps the last forecast', async t => { await assert.rejects(run(t, { waves: gone }), /No wave/); t.mock.restoreAll(); await assert.rejects(run(t, { wind: gone }), /No wind/); });
test('wave heights with no period are unknown, not flat', async t => {
  assert.equal(swells({ wave_height: [2], wave_period: [null], wave_direction: [270] }, 0), null); assert.deepEqual(swells({ wave_height: [0] }, 0), []);
  assert.deepEqual((await run(t, { broken: (v, i, x) => /period/.test(v) ? null : x })).spots[0].hours.surf.filter(x => x != null), []);
});
test('one lone value is not a forecast', t => assert.rejects(run(t, { broken: (v, i, x) => i === 5 ? x : null }), /No wave/));
test('tides and alerts carry over when their source is down', async t => {
  const st = region.spots[0].tide, was = { start: '2026-12-26', tides: { [st]: [[100, 1, 'L'], [1540, 5, 'H'], [9000, 1, 'L']] }, alerts: [{ event: 'High Surf Warning', ends: '2026-12-28T00:00:00Z' }, { event: 'Old', ends: '2026-12-27T00:00:00Z' }] };
  const d = await run(t, { was }); assert.deepEqual(d.tides[st][1], [100, 5, 'H']); assert.deepEqual(d.alerts.map(a => a.event), ['High Surf Warning']);
  assert.deepEqual(oldTides({ start: '2026-12-01', tides: { a: [[100, 1, 'L']] } }, Date.parse('2026-12-27')), {});
});
test('absurd or future live readings are ignored', () => {
  const near = (h, p) => readNear(`\nwaveTime[1]\n1798300800\nwaveHs[1]\n${h}\nwaveTp[1]\n${p}\n`, 1); assert.equal(near(2, 14).length, 1); assert.equal(near(9999, 14).length, 0); assert.equal(near(2, 999).length, 0);
  const s = { id: 'a', sun: [[420, 1020]], hours: { raw: Array(24).fill(4), rest: Array(24).fill(1) } }, d = correct({ start: '2026-12-27', tz: TZ, spots: [s] }, { a: [['2026-12-29T02:00:00Z', 12]] }, NOW);
  assert.equal(d.spots[0].live, null); assert.equal(d.spots[0].hours.surf[12], 4);
});
test('a site that hangs is dropped after 3 tries', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] }); let n = 0; t.mock.method(globalThis, 'fetch', async () => { n++; throw new DOMException('slow', 'TimeoutError'); });
  const p = assert.rejects(get('https://hang.example/a')); for (let i = 0; i < 20; i++) { await new Promise(r => setImmediate(r)); t.mock.timers.tick(60000); } await p;
  await assert.rejects(get('https://hang.example/b')); assert.equal(n, 3);
});
