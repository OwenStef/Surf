import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { bestWindow } from './engine.mjs';
const read = f => readFileSync(new URL('./public/' + f, import.meta.url), 'utf8'), core = read('widget-core.js'), surfNow = new Function(core + '\nreturn surfNow')();
const N = 240, fill = v => Array(N).fill(v), score = Array.from({ length: N }, (_, i) => i % 24 === 9 || i % 24 === 10 ? 0.8 : 0.2);
const file = { tz: 'America/Los_Angeles', start: '2026-12-26', made: '2026-12-26T17:00:00Z', tides: { 1: [[-60, 1, 'L'], [630, 5, 'H'], [1000, 0, 'L']] },
  spots: [{ id: 'a', name: 'Test Beach, Town', faces: 270, tide: '1', sun: Array(10).fill([440, 1015]), days: Array(10).fill(6), hours: { surf: fill(6), wind: fill(12), from: fill(90), score } }] };
const at = t => surfNow(file, 'a', Date.parse(t));
test('the widget shows the hour, wind side, tide and best time in beach time', () => {
  const s = at('2026-12-26T17:30:00Z'); // 9:30 AM
  assert.deepEqual([s.name, s.size, s.word, s.wind, s.tide, s.old], ['Test Beach', '5–7 ft', 'Good now', '12 mph offshore', 'High tide 10:30 AM', '']);
  assert.equal(s.line, 'Good now, 12 mph offshore, high tide 10:30 AM');
  const b = bestWindow(score, 0, [440, 1015], 9); assert.deepEqual([b.from, b.to], [9, 11]);
  assert.deepEqual([s.best.time, s.best.day, s.best.word], ['9–11 AM', 'today', 'Good']); assert.deepEqual(s.days.map(d => d.name), ['Today', 'Sun', 'Mon', 'Tue', 'Wed']);
});
test('after dark it points to tomorrow, and an old forecast says so', () => {
  assert.equal(at('2026-12-27T03:00:00Z').best.day, 'tomorrow'); assert.equal(at('2026-12-27T03:00:00Z').word, 'Dark now');
  assert.equal(at('2026-12-29T03:00:00Z').old, 'Forecast is 2 days old'); assert.equal(surfNow(file, 'gone', Date.now()), null);
});
// Stand-ins for Scriptable's own classes. An unknown name throws, as it would in the app.
async function run(widgetFamily, load) {
  const out = [], strict = (o, name) => new Proxy(o, { get: (t, k) => { if (k in t || typeof k === 'symbol' || k === 'then') return t[k]; throw Error(name + '.' + String(k)); }, set: (t, k, v) => { if (!(k in t)) throw Error(name + '.' + k); t[k] = v; return true; } });
  const text = s => { out.push(s); return strict({ font: 0, textColor: 0, lineLimit: 0, minimumScaleFactor: 0, centerAlignText() {} }, 'text'); };
  const stack = () => strict({ addText: text, addSpacer() {}, addStack: stack, layoutVertically() {} }, 'stack');
  let shown = null;
  const g = { config: { widgetFamily, runsInWidget: true }, Color: Object.assign(class {}, { white: () => 1 }), Font: { systemFont: n => n, boldSystemFont: n => n }, LinearGradient: class {}, Script: { setWidget: w => { shown = w; }, complete() {} }, console: { error() {} },
    ListWidget: class { constructor() { return strict({ url: 0, refreshAfterDate: 0, backgroundGradient: 0, addAccessoryWidgetBackground: false, setPadding() {}, addText: text, addSpacer() {}, addStack: stack }, 'widget'); } },
    Request: class { loadString() { return load(); } }, FileManager: { local: () => ({ joinPath: (a, b) => a + b, cacheDirectory: () => '/', writeString() {}, fileExists: () => false }) } };
  const Async = (async () => {}).constructor;
  await new Async(...Object.keys(g), `const SITE='https://x/',REGION='r',SPOT='a';\n` + core + read('scriptable.js'))(...Object.values(g));
  assert.ok(shown); return out;
}
test('the Scriptable widget draws in every size, and offline', async () => {
  for (const f of ['small', 'medium', 'large', 'accessoryInline', 'accessoryCircular', 'accessoryRectangular']) {
    assert.ok((await run(f, async () => JSON.stringify(file))).length);
    assert.ok((await run(f, async () => { throw Error('offline'); })).length);
  }
});
