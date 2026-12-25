// Checks that every YouTube cam is live and may be embedded, and that every still image is fresh. Usage: node check-cams.mjs
import { REGIONS } from './engine.mjs';
for (const s of REGIONS.flatMap(g => g.spots)) for (const c of s.cams) {
  let says = 'open by hand';
  try {
    if (c.type === 'youtube') {
      const t = (await (await fetch(`https://www.youtube.com/embed/${c.ref.replace('channel:', 'live_stream?channel=')}`, { headers: { Referer: 'https://owenstef.github.io/' } })).text()).replace(/\\"/g, '"');
      says = `${/"playableInEmbed":true/.test(t) ? 'embeds' : 'DOES NOT EMBED'}, ${/"liveStreamability"/.test(t) ? 'live' : 'NOT LIVE'}, ${t.match(/"previewPlayabilityStatus":\{"status":"(\w+)"/)?.[1]}`;
    } else if (c.type === 'image') { const r = await fetch(c.ref, { method: 'HEAD' }); says = `HTTP ${r.status}, changed ${r.headers.get('last-modified')}`; }
  } catch (e) { says = e.message; }
  console.log(`${s.name} | ${c.type} ${c.ref || c.page} | ${says}`);
}
