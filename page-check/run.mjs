// Opens the page in a real browser at phone size and tries to break it. Run: npm run check-page   (add part of a name to run only those checks)
// Everything runs on this computer: forecasts come from saved-forecast.json, accounts from a small stand-in for Firebase,
// and every other request is blocked, so the live site, real accounts and forecast sources are never touched.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const SAVED = JSON.parse(await readFile(new URL('saved-forecast.json', import.meta.url)));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const START = '2026-12-27T05:00:00Z', NOON = '2026-12-27T20:00:00Z'; // 9pm on the forecast's first day, and noon the next day
const server = createServer(async (q, s) => {
  try {
    const f = new URL(q.url, 'http://x').pathname.replace(/^\/Surf\//, '') || 'index.html', id = f.match(/^data\/(\w+)\.json$/)?.[1];
    if (/\.\./.test(f) || (id && !SAVED[id])) throw 0;
    const body = id ? JSON.stringify(SAVED[id]) : await readFile(new URL('../public/' + f, import.meta.url));
    s.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'text/plain' }).end(body);
  } catch { s.writeHead(404).end('Not found'); }
}).listen(0, '127.0.0.1');
await new Promise(r => server.once('listening', r));
const URL0 = `http://127.0.0.1:${server.address().port}/Surf/`, browser = await chromium.launch(), copy = x => structuredClone(x);

// The stand-in for Firebase: users by email, and one saved document each.
function cloud() {
  const c = { users: {}, docs: {}, down: false, writes: 0 };
  c.on = ctx => ctx.route(/identitytoolkit|securetoken|firestore/, async r => {
    const q = r.request(), u = q.url(), cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
    const send = (status, body = {}) => r.fulfill({ status, headers: cors, json: body }), no = (status, message) => send(status, { error: { message } });
    if (q.method() === 'OPTIONS') return send(200);
    if (c.down) return no(500, 'INTERNAL');
    const body = q.postData()?.startsWith('{') ? q.postDataJSON() : {}, who = id => Object.values(c.users).find(x => x.id === id);
    const pass = x => send(200, { localId: x.id, email: x.email, idToken: x.id, refreshToken: x.id, expiresIn: '3600' });
    if (u.includes('signUp')) return c.users[body.email] ? no(400, 'EMAIL_EXISTS') : pass(c.users[body.email] = { ...body, id: 'u' + Object.keys(c.users).length });
    if (u.includes('signInWithPassword')) return c.users[body.email]?.password === body.password ? pass(c.users[body.email]) : no(400, 'INVALID_LOGIN_CREDENTIALS');
    if (u.includes('accounts:delete')) { delete c.users[who(body.idToken).email]; return send(200); }
    if (u.includes('securetoken')) { const id = new URLSearchParams(q.postData()).get('refresh_token'); return who(id) ? send(200, { refresh_token: id, id_token: id, expires_in: '3600' }) : no(400, 'USER_NOT_FOUND'); }
    const id = u.match(/users\/(\w+)/)[1];
    if (q.method() === 'DELETE') { delete c.docs[id]; return send(200); }
    if (q.method() === 'PATCH') { c.writes++; c.docs[id] = body; return send(200, body); }
    return c.docs[id] ? send(200, c.docs[id]) : no(404, 'NOT_FOUND');
  });
  c.saved = () => JSON.parse(Object.values(c.docs)[0].fields.prefs.stringValue);
  return c;
}

// Opens the page. data changes the saved forecasts, before runs in the page first.
const opened = [];
async function phone({ at = START, hash = '', data = d => d, before, width = 390, accounts, ctx, workers = 'block', ...o } = {}) {
  if (!ctx) {
    ctx = await browser.newContext({ viewport: { width, height: 844 }, isMobile: true, hasTouch: true, timezoneId: 'America/New_York', serviceWorkers: workers, ...o });
    opened.push(ctx);
    await ctx.route(u => u.hostname !== '127.0.0.1', r => r.abort());
    await accounts?.on(ctx);
    if (before) await ctx.addInitScript(before);
    const d = data(copy(SAVED)) || {};
    if (workers === 'block') await ctx.route('**/data/*.json', r => { const x = d[r.request().url().match(/(\w+)\.json/)[1]]; return x ? r.fulfill({ json: x }) : r.fulfill({ status: 404, body: '' }); });
  }
  const page = await ctx.newPage();
  page.setDefaultTimeout(8000);
  page.errors = [];
  page.on('pageerror', e => page.errors.push(e.message));
  if (at) await page.clock.install({ time: at });
  await page.goto(URL0 + hash);
  await page.waitForFunction(() => !/Loading the latest/.test(document.body.innerText));
  page.text = () => page.innerText('#app');
  page.go = async h => { await page.evaluate(x => { location.hash = x; }, h); await page.waitForTimeout(250); };
  page.fav = id => page.click(`[data-fav="${id}"]`);
  page.favs = () => page.evaluate(() => JSON.parse(localStorage.getItem('surf-prefs')).fav);
  page.save = () => page.clock.runFor(1000).then(() => page.waitForTimeout(250));
  return page;
}
async function sign(p, kind = 'in', password = 'secret12') {
  await p.go('account');
  if (kind === 'up') await p.click('[data-mode=up]');
  await p.fill('input[name=email]', 'one@example.com'); await p.fill('input[name=password]', password);
  await p.click('.do'); await p.waitForTimeout(300);
}
const SCREENS = ['', 'week', 'regions', 'more', 'alerts', 'sources', 'account', 'widget', 'noriega-to-taraval-ocean-beach', 'pipeline-oahu'];
const JUNK = /undefined|NaN|\[object|\bnull\b|Invalid Date/;
const eachHour = f => d => { for (const g of ['bay', 'la', 'hawaii']) for (const s of d[g].spots) f(s, d[g]); return d; };
const has = (t, re) => assert.match(t.replace(/\s+/g, ' '), re), hasNot = (t, re) => assert.doesNotMatch(t.replace(/\s+/g, ' '), re);
const noSpill = p => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);

const CHECKS = {
  async 'every screen shows, fits the phone and has no junk text'() {
    for (const width of [320, 390]) { const p = await phone({ width }); for (const h of SCREENS) { await p.go(h || 'forecast'); const t = (await p.text()).replace(/async function[\s\S]*/, ''); assert.ok(t.length > 80, h + ' is empty'); if (h !== 'widget') hasNot(t, JUNK); assert.ok(await noSpill(p) <= 0, `${h} scrolls sideways at ${width}`); } assert.deepEqual(p.errors, []); }
  },
  async 'random tapping never breaks it'() {
    const p = await phone({ accounts: cloud() }); let n = 7; const rnd = m => (n = n * 48271 % 2147483647) % m;
    for (let i = 0; i < 150; i++) {
      await p.evaluate(k => { const a = [...document.querySelectorAll('#app button:not([disabled]),nav a,#app a[href^="#"]')].filter(e => e.offsetParent && !/reload/.test(e.getAttribute('onclick'))); a[k % a.length]?.click(); }, rnd(1e6));
      if (i % 9 === 8) await p.goBack({ timeout: 1000 }).catch(() => {});
      await p.waitForTimeout(25);
      if (i % 5 === 0) { const t = await p.text(); assert.ok(t.length > 60, 'blank screen'); if (!/#widget/.test(p.url())) hasNot(t, JUNK); }
    }
    assert.deepEqual(p.errors, []);
  },
  async 'heights stay inside their squares, even huge ones'() {
    const p = await phone({ hash: '#week', data: eachHour(s => { for (const k of ['surf', 'raw']) s.hours[k] = s.hours[k].map(() => 13); }) });
    const over = () => p.evaluate(() => [...document.querySelectorAll('.week td button,.hrs td.tag')].filter(b => { const r = document.createRange(); r.selectNodeContents(b.childNodes[0]); return r.getBoundingClientRect().width > b.getBoundingClientRect().width + .5; }).length);
    assert.equal(await over(), 0); await p.go('bolinas'); assert.equal(await over(), 0);
  },
  async 'the star never covers a name or a height'() {
    const p = await phone({ width: 320 });
    assert.equal(await p.evaluate(() => [...document.querySelectorAll('.row')].filter(r => { const s = r.querySelector('.star').getBoundingClientRect(), g = r.querySelector('.go').getBoundingClientRect(); return s.right > g.left + 1; }).length), 0);
  },
  async 'experts-only spots are labelled and never the headline'() {
    const p = await phone({ data: eachHour(s => { s.hours.rest = s.hours.rest.map(() => /fort-point|mavericks/.test(s.id) ? 1 : .5); }) });
    hasNot(await p.innerText('h1'), /Fort Point|Mavericks/); has(await p.innerText('.row:has([data-go=fort-point])'), /Experts only/);
    await p.go('week'); hasNot(await p.innerText('h1'), /Fort Point|Mavericks/);
  },
  async 'big surf and surf alerts carry a warning'() {
    const p = await phone({ data: eachHour(s => { s.hours.surf = s.hours.surf.map(() => 9); }) });
    has(await p.innerText('.row:has([data-go=linda-mar-pacifica])'), /Big surf, for experienced/); has(await p.text(), /High Surf Advisory.*Dangerous waves or currents/);
  },
  async 'a poor day is not called the best'() {
    const p = await phone({ data: eachHour(s => { s.hours.rest = s.hours.rest.map(() => .15); }) });
    has(await p.text(), /Nothing looks good Sunday.*Least bad/); await p.go('week'); has(await p.text(), /Nothing looks good this week/);
  },
  async 'missing wind says so instead of claiming it is dark'() {
    const p = await phone({ at: NOON, data: eachHour(s => { for (const k of ['rest', 'score', 'wind', 'from']) s.hours[k] = s.hours[k].map(() => null); s.best = s.best.map(() => null); }) });
    has(await p.text(), /No ratings for today/); hasNot(await p.text(), /daylight left|nearly over/);
    await p.go('week'); has(await p.text(), /No ratings this week/); await p.go('bolinas'); has(await p.text(), /No rating today, some data is missing/);
  },
  async 'missing alerts, tides, buoys and models are survivable'() {
    const p = await phone({ data: d => { for (const g of ['bay', 'la', 'hawaii']) Object.assign(d[g], { alerts: null, tides: {}, buoys: {} }); return eachHour(s => { s.srf = null; s.live = null; s.nearCam = null; s.cams = []; })(d); } });
    has(await p.text(), /Weather alerts could not be checked/);
    for (const h of SCREENS) { await p.go(h || 'forecast'); if (h !== 'widget') hasNot(await p.text(), JUNK); } assert.deepEqual(p.errors, []);
  },
  async 'a missing area leaves a way out'() {
    const p = await phone({ data: d => ({ ...d, bay: null }) });
    has(await p.text(), /could not be loaded.*Other areas/); await p.click('[data-go=la]'); await p.waitForSelector('.row'); has(await p.text(), /Los Angeles/);
  },
  async 'a missing list shows an honest error'() { const p = await phone({ data: d => ({ ...d, regions: null }) }); has(await p.text(), /could not be loaded/); },
  async 'tapping a tab while loading shows no false error'() {
    const ctx = await browser.newContext({ serviceWorkers: 'block' }); opened.push(ctx); await ctx.route(u => u.hostname !== '127.0.0.1', r => r.abort());
    await ctx.route('**/regions.json', async r => { await new Promise(s => setTimeout(s, 900)); await r.continue(); });
    const p = await ctx.newPage(); await p.goto(URL0); await p.click('nav a[href="#week"]'); await p.waitForTimeout(300); hasNot(await p.innerText('#app'), /could not/); await p.waitForSelector('.week');
  },
  async 'text from data can not run as code'() {
    const x = '<img src=x onerror="window.bad=1">', p = await phone({ data: d => { d.bay.name = x; d.bay.alerts[0].event = 'High Surf ' + x; d.regions[0].name = x; return eachHour(s => { s.name += x; s.note = x; })(d); } });
    for (const h of SCREENS) { await p.go(h || 'forecast'); assert.equal(await p.evaluate(() => window.bad), undefined, h); }
  },
  async 'after dark it opens on tomorrow, by the beach clock'() { has(await (await phone()).innerText('h1'), /Sunday/); has(await (await phone({ at: NOON })).innerText('h1'), /today/); },
  async 'an old copy never passes for today'() {
    const p = await phone({ at: '2027-01-09T18:00:00Z' }); has(await p.text(), /This forecast has run out/); await p.go('alerts'); has(await p.text(), /too old to tell/);
    const q = await phone({ at: '2026-12-31T20:00:00Z', hash: '#bolinas' }); has(await q.text(), /This forecast was made 5 days ago/); hasNot(await q.text(), /live buoys at/);
  },
  async 'a phone left open overnight moves to the new day'() {
    const p = await phone({ at: NOON }); await p.context().route('**/data/*.json', r => r.abort()); await p.clock.setFixedTime('2026-12-28T16:00:00Z');
    await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await p.waitForTimeout(200); has(await p.innerText('.chips button:first-child'), /Today\s+Dec 28/);
  },
  async 'a far day keeps its date on the list'() {
    const p = await phone({ hash: '#bolinas' }); await p.click('.chips button:last-child'); await p.click('[data-back]'); await p.waitForTimeout(250);
    has(await p.text(), /Monday, Jan 4/); has(await p.innerText('.chips [aria-pressed=true]'), /Jan 4/);
  },
  async 'going back returns to the area you came from'() {
    const p = await phone({ before: () => { localStorage['surf-prefs'] ??= '{"fav":["zuma-beach"]}'; } }); await p.click('[data-go=zuma-beach]'); await p.waitForTimeout(300); has(await p.innerText('h1'), /Zuma/);
    await p.click('[data-back]'); await p.waitForTimeout(300); has(await p.text(), /San Francisco Bay Area/);
  },
  async 'biggest surf sort follows the number shown'() {
    const p = await phone(); await p.selectOption('#sort', 'size'); const n = await p.$$eval('.go .n', a => a.map(e => parseInt(e.textContent) || 0)); assert.deepEqual(n, [...n].sort((a, b) => b - a));
  },
  async 'search understands the way people type'() {
    const p = await phone({ hash: '#regions' });
    for (const [q, re] of [['MALIBU', /Malibu/], ['linda-mar', /Linda Mar/], ['lindamar', /Linda Mar/], ['Bolínas', /Bolinas/], ['OB', /Noriega/], ['san francisco', /Noriega/], ['SF', /Bolinas/], ['north shore', /Pipeline/], ['beginner', /Waikiki/], ['zzzz', /No spot matches/], ['<b>', /No spot|spot/]]) { await p.fill('#find', q); has(await p.innerText('#found'), re); }
  },
  async 'size choices always make sense'() {
    const p = await phone(); await p.click('[data-size]'); await p.click('[data-level="1-3"]'); has(await p.text(), /Waves: 1 to 3 ft/);
    for (const lo of ['10', '1', '6']) for (const hi of ['2', '20', '5']) { await p.selectOption('#lo', lo); await p.selectOption('#hi', hi); assert.ok(await p.evaluate(() => { const s = JSON.parse(localStorage['surf-prefs']); return s.lo < s.hi; })); }
  },
  async 'damaged saved settings are repaired'() {
    for (const v of ['{"fav":null}', '{"fav":5,"lo":12,"hi":2}', '{"lo":"x","hi":null,"region":7}', 'null', '[]', '{bad', '5']) { const p = await phone({ before: `localStorage['surf-prefs']=${JSON.stringify(v)}` }); has(await p.text(), /Waves: 3.5 to 8 ft/); assert.deepEqual(p.errors, [], v); }
  },
  async 'two tabs keep both favorites'() {
    const a = await phone(), b = await phone({ ctx: a.context() }); await a.fav('bolinas'); await b.waitForTimeout(200); await b.fav('fort-point'); assert.deepEqual(await b.favs(), ['bolinas', 'fort-point']);
  },
  async 'keyboard focus is not lost'() {
    const p = await phone({ hash: '#account' }); await p.focus('[data-mode=up]'); await p.keyboard.press('Enter'); await p.waitForTimeout(100); assert.notEqual(await p.evaluate(() => document.activeElement.tagName), 'BODY');
  },
  async 'account: errors are plain and passwords can autofill'() {
    const c = cloud(), p = await phone({ accounts: c }); c.users['one@example.com'] = { id: 'u0', email: 'one@example.com', password: 'secret12' };
    await p.go('account'); assert.equal(await p.getAttribute('input[name=email]', 'autocomplete'), 'username'); assert.equal(await p.getAttribute('input[name=password]', 'autocomplete'), 'current-password'); assert.equal(await p.locator('form').count(), 1);
    await sign(p, 'in', 'wrong123'); has(await p.text(), /do not match/); assert.equal(await p.inputValue('input[name=email]'), 'one@example.com');
    await p.click('[data-mode=up]'); assert.equal(await p.getAttribute('input[name=password]', 'autocomplete'), 'new-password');
  },
  async 'account: two phones keep each other\'s changes'() {
    const c = cloud(), a = await phone({ accounts: c }); await a.fav('bolinas'); await sign(a, 'up'); assert.deepEqual(c.saved().fav, ['bolinas']);
    const b = await phone({ accounts: c }); await b.fav('fort-point'); await sign(b); assert.deepEqual(c.saved().fav.sort(), ['bolinas', 'fort-point']);
    await a.go('forecast'); await a.fav('mavericks'); await a.save(); assert.deepEqual(c.saved().fav.sort(), ['bolinas', 'fort-point', 'mavericks']);
    await b.go('forecast'); await b.fav('bolinas'); await b.click('[data-size]'); await b.click('[data-level="1-3"]'); await b.save(); assert.deepEqual(c.saved().fav.sort(), ['fort-point', 'mavericks']);
    await a.fav('linda-mar-pacifica'); await a.save(); assert.deepEqual(c.saved().fav.sort(), ['fort-point', 'linda-mar-pacifica', 'mavericks']); assert.equal(c.saved().hi, 3);
  },
  async 'account: a failed save is kept and sent later'() {
    const c = cloud(), p = await phone({ accounts: c }); await sign(p, 'up'); c.down = true; await p.go('forecast'); await p.fav('bolinas'); await p.save(); await p.go('account'); has(await p.text(), /will be saved to your account when/);
    c.down = false; await p.evaluate(() => dispatchEvent(new Event('online'))); await p.waitForTimeout(400); assert.deepEqual(c.saved().fav, ['bolinas']); has(await p.text(), /are saved to your account/);
  },
  async 'account: saving works when the browser blocks storage'() {
    const c = cloud(), p = await phone({ accounts: c, before: () => { Storage.prototype.getItem = Storage.prototype.setItem = () => { throw Error('blocked'); }; } }); await sign(p, 'up'); await p.go('forecast'); await p.fav('bolinas'); await p.save(); assert.deepEqual(c.saved().fav, ['bolinas']);
  },
  async 'account: signing out clears the phone, not the account'() {
    const c = cloud(), p = await phone({ accounts: c }); await sign(p, 'up'); await p.go('forecast'); await p.fav('bolinas'); await p.go('account'); await p.click('[data-out]'); await p.waitForTimeout(400);
    has(await p.text(), /You are signed out/); assert.deepEqual(await p.favs(), []); assert.deepEqual(c.saved().fav, ['bolinas']);
  },
  async 'account: deleting works, and other phones do not bring it back'() {
    const c = cloud(), a = await phone({ accounts: c }); await a.fav('bolinas'); await sign(a, 'up'); const b = await phone({ accounts: c }); await sign(b);
    await a.go('forecast'); await a.go('account'); c.down = true; await a.click('[data-mode=del]'); await a.fill('input[name=password]', 'secret12'); await a.click('.do'); await a.waitForTimeout(300); has(await a.text(), /went wrong/); assert.deepEqual(await a.favs(), ['bolinas']);
    c.down = false; await a.click('.do'); await a.waitForTimeout(400); has(await a.text(), /Your account was deleted/); assert.deepEqual(c.docs, {});
    await b.go('forecast'); await b.fav('fort-point'); await b.save(); assert.deepEqual(c.docs, {}); await b.go('more'); has(await b.text(), /You were signed out/); await b.click('[data-go=account]'); await b.waitForTimeout(200); has(await b.text(), /You have been signed out/); assert.deepEqual((await b.favs()).sort(), ['bolinas', 'fort-point']);
  },
  async 'weak signal: one visit is enough to open it offline'() {
    const p = await phone({ workers: 'allow', at: null }); await p.waitForFunction(async () => { const c = await caches.open('sandbar-1'); return (await c.keys()).filter(k => k.url.includes('/data/')).length >= 2; });
    await p.context().setOffline(true); await p.reload(); await p.waitForTimeout(800); hasNot(await p.innerText('#app'), /could not be loaded|Loading the latest/);
    await p.evaluate(() => { location.hash = 'zuma-beach'; }); await p.waitForTimeout(600); has(await p.innerText('#app'), /not saved on your phone.*Other areas/);
  },
};

const only = process.argv[2], list = Object.entries(CHECKS).filter(([n]) => !only || n.includes(only)); let bad = 0, i = 0;
await Promise.all(Array.from({ length: 4 }, async () => { while (i < list.length) { const [n, f] = list[i++]; try { await f(); console.log('ok    ' + n); } catch (e) { bad++; console.log(`FAIL  ${n}\n      ${String(e.message).slice(0, 700)}\n      ${e.stack.match(/run\.mjs:\d+/)?.[0] || ''}`); } } }));
await Promise.all(opened.map(c => c.close())); await browser.close(); server.close();
console.log(`${list.length - bad} of ${list.length} checks passed`); process.exitCode = bad ? 1 : 0;
