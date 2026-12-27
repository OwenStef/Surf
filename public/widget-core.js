// Turns one region file into the few lines a widget shows. Shared by the iPhone widget (scriptable.js) and glance.html.
// The rules match the main page: a range 15% either side, the wind side, and the best 2 to 4 hours of daylight.
function surfNow(file, id, now) {
  const s = file.spots.find(x => x.id === id);
  if (!s) return null;
  const p = {};
  for (const x of new Intl.DateTimeFormat('en-US', { timeZone: file.tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(new Date(now))) p[x.type] = +x.value;
  const first = Date.parse(file.start + 'T00:00:00Z'), min = (Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - first) / 60000; // minutes since the file's first midnight, beach time
  const hour = Math.floor(min / 60), today = Math.floor(hour / 24), h = s.hours, avg = a => a.reduce((x, y) => x + y, 0) / a.length;
  const range = ft => { if (ft == null) return '–'; if (ft < 0.5) return 'Flat'; const a = Math.round(ft * 0.85); return a + '–' + Math.max(a + 1, Math.round(ft * 1.15)); };
  const feet = ft => { const r = range(ft); return /\d/.test(r) ? r + ' ft' : r; };
  const word = v => v == null ? 'No rating' : v >= 0.7 ? 'Good' : v >= 0.45 ? 'Fair to good' : v >= 0.25 ? 'Fair' : v >= 0.1 ? 'Poor' : 'Very poor';
  const clock = (m, bare) => { const q = Math.floor(m / 60) % 24, x = m % 60; return (q % 12 || 12) + (x ? ':' + String(x).padStart(2, '0') : '') + (bare ? '' : q < 12 ? ' AM' : ' PM'); };
  const best = day => {
    if (!s.sun[day]) return null;
    const from = Math.max(day * 24 + Math.ceil(s.sun[day][0] / 60), hour), to = day * 24 + Math.floor(s.sun[day][1] / 60);
    let top = null;
    for (let a = from; a + 2 <= to; a++) for (let n = 2; n <= 4 && a + n <= to; n++) {
      const c = h.score.slice(a, a + n);
      if (c.length < n || c.some(x => x == null)) continue;
      const v = avg(c) + n * 0.01; // prefer a longer stretch when they are about as good
      if (!top || v > top.v) top = { v, a, b: a + n, score: avg(c) };
    }
    return top && { score: top.score, word: word(top.score), time: clock(top.a * 60, (top.a % 24 < 12) === (top.b % 24 < 12)) + '–' + clock(top.b * 60) };
  };
  const mph = h.wind[hour], from = h.from[hour];
  let wind = 'Wind unknown';
  if (mph != null && from != null) { const a = Math.abs(((from - s.faces) % 360 + 540) % 360 - 180); wind = mph < 5 ? 'Light wind' : Math.round(mph) + ' mph ' + (a <= 60 ? 'onshore' : a >= 120 ? 'offshore' : 'cross-shore'); }
  const day = n => n === today ? 'Today' : new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'UTC' }).format(new Date(first + n * 864e5));
  const t = ((file.tides || {})[s.tide] || []).find(x => x[0] > min), now0 = best(today), next = now0 || best(today + 1), light = s.sun[today], age = Math.floor((now - Date.parse(file.made)) / 36e5);
  const lit = light && (min % 1440 < light[0] - 30 || min % 1440 > light[1] + 30) ? 'Dark now' : word(h.score[hour]) + ' now', tide = t ? (t[2] === 'H' ? 'High' : 'Low') + ' tide ' + clock(t[0]) : '';
  return {
    name: s.name.split(',')[0], size: feet(h.surf[hour]), word: lit, wind, tide,
    line: [lit, wind, tide].filter(Boolean).map((x, i) => i ? x[0].toLowerCase() + x.slice(1) : x).join(', '),
    best: next && { ...next, day: now0 ? 'today' : 'tomorrow' },
    days: [0, 1, 2, 3, 4].map(i => today + i).filter(n => s.days[n] != null).map(n => { const b = best(n); return { name: day(n), size: range(s.days[n]), score: b ? b.score : null }; }),
    old: age < 30 ? '' : 'Forecast is ' + (age < 48 ? age + ' hours' : Math.floor(age / 24) + ' days') + ' old',
  };
}
