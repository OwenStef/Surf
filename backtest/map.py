import json,re,subprocess,concurrent.futures as cf,urllib.request,numpy as np,collections
S=json.load(open('spots.json'));U='https://thredds.cdip.ucsd.edu/thredds/dodsC/cdip/model/MOP_alongshore/'
def get(u):
    for _ in range(3):
        try:return urllib.request.urlopen(u,timeout=30).read().decode()
        except Exception as e: err=e
    return ''
def meta(p):
    t=get(U+p+'_nowcast.nc.ascii?metaLatitude,metaLongitude,metaShoreNormal,metaWaterDepth');v=dict(re.findall(r'(meta\w+), (-?[\d.]+)',t))
    return p,[float(v[k]) for k in ['metaLatitude','metaLongitude','metaShoreNormal','metaWaterDepth']] if len(v)==4 else None
pts=open('pts.txt').read().split();by=collections.defaultdict(list)
for p in pts: by[re.match('[A-Z]+',p)[0]].append(p)
smp=[p for l in by.values() for p in l[::18]+[l[-1]]]
ex=cf.ThreadPoolExecutor(8);got={p:m for p,m in ex.map(meta,smp) if m};print(len(smp),len(got))
di=lambda s,m:np.hypot(s['lat']-m[0],(s['lon']-m[1])*np.cos(np.radians(s['lat'])))*69
ix={p:i for l in by.values() for i,p in enumerate(l)};pre=lambda p:re.match('[A-Z]+',p)[0]
near={};want=set()
CA={k:s for k,s in S.items() if s['r'] in ['bay','santacruz','north','central','ventura','la','orange','sandiego']}
for k,s in CA.items():
    p=min(got,key=lambda p:di(s,got[p]));l=by[pre(p)];c=l[max(0,ix[p]-18):ix[p]+19:2];near[k]=c;want|=set(c)
want-=set(got);print('refine',len(want))
got.update({p:m for p,m in ex.map(meta,want) if m})
out={k:min((round(float(di(CA[k],got[p])),2),p,got[p][2],got[p][3]) for p in c if p in got) for k,c in near.items()}
json.dump(out,open('mapped.json','w'))
for k,v in out.items(): print(k,v)
