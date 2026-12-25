import test from 'node:test'; import assert from 'node:assert/strict';
import { record, trim } from './heights.mjs';
import { REGIONS } from './engine.mjs';
const hrs = v => Array(240).fill(v), P = (name, lo, hi, from, to = from) => ({ name, lo, hi, from, to });
const region = (start, made, ours, periods) => ({ region: 'bay', tz: 'America/Los_Angeles', start, made, spots: [{ id: 'a', days: ours, models: { x: ours }, sun: [[420, 1020], [420, 1020]], exposure: 1, window: [180, 330], hours: { swell: hrs(6), period: hrs(14), dir: hrs(290) }, srf: periods && { issued: made, periods } }] });
test('the record pairs both heights and replaces tomorrow with the day itself', () => {
  const log = record({}, region('2026-12-31', '2026-12-31T16:00:00Z', [10, 11], [P('Today', 12, 16, 0), P('Friday', 10, 14, 1)]));
  assert.deepEqual(log['2026-12-31'].a.nws, [12, 16]); assert.equal(log['2027-01-01'].a.ours, 11); assert.equal(log['2027-01-01'].a.ahead, 1);
  record(log, region('2027-01-01', '2027-01-01T16:00:00Z', [12, 9], [P('Today', 11, 15, 0)]));
  assert.equal(log['2027-01-01'].a.ours, 12); assert.equal(log['2027-01-01'].a.ahead, 0); assert.deepEqual(log['2027-01-01'].a.nws, [11, 15]);
});
test('a night-only or missing forecast leaves the earlier entry alone', () => {
  const log = record({}, region('2026-12-31', '2026-12-31T16:00:00Z', [10, 11], [P('Today', 12, 16, 0)])), was = structuredClone(log);
  record(log, region('2026-12-31', '2026-12-31T17:00:00Z', [20, 21], [P('Tonight', 8, 9, 0)])); record(log, region('2026-12-31', '2026-12-31T18:00:00Z', [20, 21], null));
  assert.deepEqual(log, was);
});
test('an afternoon forecast does not replace the morning height', () => {
  const log = record({}, region('2026-12-31', '2026-12-31T16:00:00Z', [10, 11], [P('Today', 12, 16, 0)]));
  record(log, region('2026-12-31', '2026-12-31T23:00:00Z', [10, 11], [P('This afternoon through friday', 3, 5, 0, 1)]));
  assert.deepEqual(log['2026-12-31'].a.nws, [12, 16]); assert.deepEqual(log['2027-01-01'].a.nws, [3, 5]);
});
test('the record keeps the newest 66 days', () => {
  const log = Object.fromEntries(Array.from({ length: 70 }, (_, i) => [new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10), {}])), k = Object.keys(trim(log));
  assert.equal(k.length, 66); assert.equal(k.at(-1), '2026-03-11');
});
test('spot ids are unique across regions', () => { const ids = REGIONS.flatMap(g => g.spots.map(s => s.id)); assert.equal(new Set(ids).size, ids.length); });
test('early forecasts are kept when the day itself arrives', () => {
  const days = [10, 11, 12, 13, 14, 15, 16], log = record({}, region('2026-12-28', '2026-12-28T16:00:00Z', days, null));
  assert.deepEqual(log['2026-12-31'].a.early, { 3: { x: 13 } });
  record(log, region('2026-12-31', '2026-12-31T16:00:00Z', days, [P('Today', 12, 16, 0)]));
  assert.equal(log['2026-12-31'].a.ours, 10); assert.deepEqual(log['2026-12-31'].a.early, { 3: { x: 13 } });
});
