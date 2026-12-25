import json,gzip,numpy as np,datetime as dt
from zoneinfo import ZoneInfo
P=json.load(gzip.open('/home/user/surf/backtest/data/spots.json.gz'));MD=['ncep_gfswave016','ecmwf_wam','meteofrance_wave','dwd_gwam']
S=json.load(open('/tmp/bt/spots.json'));N=json.load(open('/tmp/bt/nws.json'));M=json.load(open('/tmp/bt/mopday.json'))
FT=3.28084;G=9.81
def brk(h,t): return np.where((h>0)&(t>0),np.abs(h)**.8*(G*np.abs(t)/(4*np.pi)/np.sqrt(G))**.4,0)
def reach(d,w,edge=20):
    a,b=w;W=(b-a+360)%360 or 360;x=(d-a)%360;return np.where(x>W,0,np.minimum(1,np.minimum(x/edge,(W-x)/edge)))
A=lambda h,k:np.array([np.nan if v is None else v for v in h[k]],float)
def parts(sid,m):
    h=P[sid];f=lambda k:A(h,f'{k}_{m}');sw=f('swell_wave_height');o=lambda a,b:np.where(np.isnan(a),b,a)
    if np.isfinite(sw).mean()>.3:
        return [(sw,o(f('swell_wave_peak_period'),f('swell_wave_period')),f('swell_wave_direction')),(f('secondary_swell_wave_height'),f('secondary_swell_wave_period'),f('secondary_swell_wave_direction')),(f('wind_wave_height'),f('wind_wave_period'),f('wind_wave_direction'))]
    return [(f('wave_height'),o(f('wave_peak_period'),A(h,f'wave_period_{m}') if f'wave_period_{m}' in h else f('wave_peak_period')),f('wave_direction'))]
PT={(s,m):parts(s,m) for s in P for m in MD}
T0=dt.datetime(2026,11,10,tzinfo=dt.timezone.utc)
LT={}
for s in P:
    z=S[s]['tz']
    if z not in LT:
        l=[(T0+dt.timedelta(hours=i)).astimezone(ZoneInfo(z)) for i in range(1080)];LT[z]=(np.array([str(x.date()) for x in l]),np.array([x.hour for x in l]))
def hourly(s,m,win=None,exp=None,edge=20):
    w=win or S[s]['window'];e=0
    for h,t,d in PT[s,m]:
        v=brk(np.nan_to_num(h),np.nan_to_num(t))*reach(np.nan_to_num(d),w,edge);e=e+v*v
    r=FT*(S[s]['exp'] if exp is None else exp)*np.sqrt(e);r[np.isnan(PT[s,m][0][0])]=np.nan;return r
def daily(s,x):
    d,h=LT[S[s]['tz']];k=(h>=7)&(h<=17);return {u:float(np.nanmean(x[k&(d==u)])) for u in np.unique(d) if (k&(d==u)&np.isfinite(x)).sum()>=9}
def pairs(s,target): # days, ours by model (n x 4), target
    D=[daily(s,hourly(s,m)) for m in MD];T=M.get(s) if target=='mop' else {d:sum(v['l0'])/2 for d,v in N.get(s,{}).items() if 'l0' in v}
    k=[d for d in sorted(D[0]) if all(d in x for x in D) and T and d in T];return k,np.array([[x[d] for x in D] for d in k]),np.array([T[d] for d in k])
