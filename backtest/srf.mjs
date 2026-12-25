// {spot:{date:{lead0:[lo,hi],lead1:[lo,hi]}}}
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
const {REGIONS}=await import('/home/user/surf/places.mjs'),{readSRF,wall}=await import('/home/user/surf/engine.mjs');
const D=864e5,out={};let bad=0,n=0;const seen={};
for(const f of readdirSync('/tmp/bt/srf').filter(f=>f.startsWith('iem_'))){
 const o=f.slice(4,7),spots=REGIONS.flatMap(g=>g.spots.filter(s=>s.office===o).map(s=>({...s,tz:g.tz})));if(!spots.length)continue;
 const [, y0,m0]=f.match(/_(\d{4})-(\d\d)/);
 const raw=readFileSync('/tmp/bt/srf/'+f,'latin1').replace(/\r/g,'').split(/\x01|\x03|(?=^\d{3} *\n(?:FZ|WH))/m).filter(t=>/^(?:FZ|WH)\w{2}\d\d \w{4} \d{6}/m.test(t));
 const items=raw.map(t=>{const m=t.match(/^\w{6} \w{4} (\d\d)(\d\d)(\d\d)/m),c=t.match(/(?:AM|PM) \w{3,4} \w{3} (\w{3}) +(\d+) (\d{4})/);if(!c)return null;
  const mon='JanFebMarAprMayJunJulAugSepOctNovDec'.indexOf(c[1])/3;let ms=Date.UTC(+c[3],mon,+c[2]);// UTC day may be the next one
  let d=new Date(ms);if(d.getUTCDate()!==+m[1])ms+=D;d=new Date(ms);if(d.getUTCDate()!==+m[1])return null;return {ms:ms+m[2]*36e5+m[3]*6e4,t}}).filter(Boolean).sort((a,b)=>a.ms-b.ms);
 for(const {ms,t} of items){for(const s of spots){const w=wall(ms,s.tz),day=w-w%D;let p;try{p=readSRF(t,s.zone,s.faces,w,day)}catch(e){bad++;continue}
  n++;if(!p)continue;const use=p.filter(x=>x.lo!=null&&!/night|evening/i.test(x.name));
  for(const l of [0,1]){const q=use.find(x=>x.from<=l&&l<=x.to);if(q){if(l===0&&(w-day)/36e5>=12.5&&out[s.id]?.[new Date(day).toISOString().slice(0,10)]?.l0)continue;const dd=new Date(day+l*D).toISOString().slice(0,10);((out[s.id]??={})[dd]??={})['l'+l]=[q.lo,q.hi]}}}}
 const k=spots.map(s=>Object.keys(out[s.id]||{}).length);console.log(o,items.length,'/',raw.length,'days per spot',Math.min(...k),Math.max(...k));
}
writeFileSync('/tmp/bt/nws.json',JSON.stringify(out));console.log('bad',bad);
for(const id of ['lincoln-to-judah-ocean-beach','bolinas','steamer-lane-santa-cruz'])console.log(id,JSON.stringify(Object.entries(out[id]).slice(-12).map(([d,v])=>[d.slice(5),v.l0,v.l1])));
