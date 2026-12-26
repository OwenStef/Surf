import {REGIONS,tuned} from '/home/user/surf/engine.mjs';import {writeFileSync} from 'fs';
const o={};for(const g of REGIONS)for(const s of g.spots){const t=tuned(s,g.id);o[s.id]={r:g.id,tz:g.tz,window:s.window,exp:s.exposure,scale:t.scale,grow:t.grow,factor:t.factor,buoys:s.buoys,lat:s.lat,lon:s.lon}}
writeFileSync('/tmp/bt/spots.json',JSON.stringify(o));
