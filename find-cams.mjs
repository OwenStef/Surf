// Lists Windy webcams near each spot, to help pick cams for places.mjs. Needs WINDY_API_KEY.
import { REGIONS, miles } from './engine.mjs';
const key = process.env.WINDY_API_KEY;
if (!key) { console.log('WINDY_API_KEY is not set'); process.exit(0); }
for (const s of REGIONS.flatMap(g => g.spots)) {
  const r = await fetch(`https://api.windy.com/webcams/api/v3/webcams?limit=20&include=location,player,urls&nearby=${s.lat},${s.lon},5`, { headers: { 'x-windy-api-key': key } });
  if (!r.ok) { console.log(s.name, r.status, (await r.text()).slice(0, 200)); continue; }
  console.log(`\n${s.name}`);
  for (const w of (await r.json()).webcams.filter(w => !/\b(I|SR|US|HWY|ROUTE)[- ]?\d|TV\d|\bC ?\d{3}/i.test(w.title))) console.log([w.webcamId, w.title, w.status, miles(s, { lat: w.location.latitude, lon: w.location.longitude }).toFixed(1) + ' mi', w.player?.live ? 'live' : 'day', w.urls?.detail, w.player?.live || w.player?.day, w.lastUpdatedOn].join(' | '));
}
