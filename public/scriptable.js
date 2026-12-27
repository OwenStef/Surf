
// Draws the widget. SITE, REGION and SPOT are set at the top.
const PAGE = SITE + '#' + SPOT, size = config.widgetFamily || 'medium', WHITE = Color.white(), SOFT = new Color('#ffffff', 0.85), SUN = new Color('#ffd15c');
const files = FileManager.local(), saved = files.joinPath(files.cacheDirectory(), 'sandbar-' + REGION + '.json');
let s = null;
try {
  const q = new Request(SITE + 'data/' + REGION + '.json');
  q.timeoutInterval = 15;
  const text = await q.loadString();
  s = surfNow(JSON.parse(text), SPOT, Date.now());
  files.writeString(saved, text);
} catch (e) { // offline: use the last forecast that loaded
  console.error(e);
  if (files.fileExists(saved)) s = surfNow(JSON.parse(files.readString(saved)), SPOT, Date.now());
}

const w = new ListWidget();
w.url = PAGE;
w.refreshAfterDate = new Date(Date.now() + 36e5);
const put = (to, text, font, color = WHITE) => { const t = to.addText(text); t.font = font; t.textColor = color; t.lineLimit = 1; t.minimumScaleFactor = 0.7; return t; };
const plain = n => Font.systemFont(n), bold = n => Font.boldSystemFont(n), bestLine = s && s.best ? (s.best.day === 'today' ? 'Best ' : 'Tomorrow ') + s.best.time : 'Best time not known';

if (size.startsWith('accessory')) { // Lock Screen
  if (size === 'accessoryInline') put(w, s ? 'Surf ' + s.size + ', ' + s.word.toLowerCase() : 'No surf forecast', plain(13));
  else if (size === 'accessoryCircular') { w.addAccessoryWidgetBackground = true; const a = put(w, 'Surf', plain(11)), b = put(w, s ? s.size.replace(' ft', '') : '–', bold(16)); a.centerAlignText(); b.centerAlignText(); }
  else { put(w, s ? s.name : 'Surf', bold(14)); put(w, s ? s.size + ', ' + s.word.toLowerCase() : 'No forecast yet', plain(14)); if (s) put(w, bestLine, plain(13)); }
} else {
  const sky = new LinearGradient();
  sky.colors = [new Color('#12749a'), new Color('#08425c')];
  sky.locations = [0, 1];
  w.backgroundGradient = sky;
  w.setPadding(14, 16, 14, 16);
  if (!s) { put(w, 'Surf forecast', bold(17)); put(w, 'Could not load. It will try again soon.', plain(13), SOFT).lineLimit = 3; }
  else if (size === 'small') {
    put(w, s.name, plain(14), SOFT); put(w, s.size, bold(30)); put(w, s.old || s.word, bold(13)); put(w, s.wind, plain(13), SOFT);
    w.addSpacer(); put(w, bestLine, bold(13), SUN);
  } else {
    const top = w.addStack(), left = top.addStack(); top.addSpacer(); const right = top.addStack();
    left.layoutVertically(); right.layoutVertically();
    put(left, s.name, plain(15), SOFT); put(left, s.size, bold(30));
    put(right, s.best ? s.best.word + ' ' + s.best.day : 'Best time', plain(15), SOFT); put(right, s.best ? s.best.time : 'Not known', bold(20), SUN);
    put(w, s.old || s.line, plain(13), SOFT);
    w.addSpacer();
    const high = Math.max(...s.days.map(d => d.score == null ? -1 : d.score)), row = w.addStack();
    s.days.forEach((d, i) => {
      if (i) row.addSpacer();
      const c = row.addStack(), on = d.score != null && d.score === high; c.layoutVertically();
      put(c, d.size, bold(size === 'medium' ? 15 : 18), on ? SUN : WHITE); put(c, d.name, plain(size === 'medium' ? 12 : 14), on ? SUN : SOFT);
    });
  }
}
if (config.runsInWidget) Script.setWidget(w); else await w.presentMedium();
Script.complete();
