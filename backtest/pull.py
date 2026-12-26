import json,re,concurrent.futures as cf,time,numpy as np
from map0 import get,U
m=json.load(open('mapped.json'));N0=15237
t=get(U+'SF025_nowcast.nc.dds');n=int(re.search(r'waveTime = (\d+)',t)[1])
def one(k):
    p=m[k][1];n=int(re.search(r'waveTime = (\d+)',get(U+p+'_nowcast.nc.dds'))[1]);a=max(0,n-1250)
    t=get(U+f'{p}_nowcast.nc.ascii?waveTime[{a}:1:{n-1}],waveHs[{a}:1:{n-1}],waveTp[{a}:1:{n-1}],waveTa[{a}:1:{n-1}],waveDm[{a}:1:{n-1}]')
    o={}
    for v in ['waveTime','waveHs','waveTp','waveTa','waveDm']:
        x=re.search(r'\n'+v+r'\[\d+\]\n(.*)',t);o[v]=[float(z) for z in x[1].split(',')] if x else None
    return k,o
out=dict(cf.ThreadPoolExecutor(6).map(one,m));json.dump(out,open('mop.json','w'))
for k in list(out)[:8]+['pescadero','steamer-lane-santa-cruz','point-arena','el-porto']:
    o=out[k];w=o['waveTime'];print(k,len(w),'latest min ago',round((time.time()-w[-1])/60),'start d ago',round((time.time()-w[0])/86400,1),o['waveHs'][-1],o['waveTp'][-1])
