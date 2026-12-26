import json,gzip,numpy as np,datetime as dt,os
MD=['ncep_gfswave016','ecmwf_wam','meteofrance_wave','dwd_gwam'];W=np.array([.15,.35,.35,.15])
R=json.load(gzip.open('/tmp/bt/backtest/data/recent-waves.json.gz'));T0=dt.datetime(2026,11,10);N=1080
def obs(b):
    s=[[] for _ in range(N)]
    try: L=open(f'/tmp/bt/obs/{b}.txt')
    except: return None
    for l in L:
        if l[0]=='#':continue
        v=l.split()
        if v[8]=='MM':continue
        i=round((dt.datetime(*map(int,v[:5]))-T0).total_seconds()/3600)
        if 0<=i<N:s[i].append(float(v[8])*3.28084)
    return np.array([np.mean(x) if x else np.nan for x in s])
def models(b): return np.array([[np.nan if v is None else v for v in R[b]['wave_height_'+m]] for m in MD],float)*3.28084
O={};H={}
for b in R:
    o=obs(b);
    if o is None or np.isfinite(o).sum()<400: continue
    m=models(b);ok=np.isfinite(m);w=(W[:,None]*ok);
    with np.errstate(all='ignore'): h=np.nansum(np.where(ok,m,0)*w,0)/w.sum(0)
    O[b]=o;H[b]=h
def trail(r,n):
    out=np.full(N,np.nan)
    for i in range(N):
        x=r[max(0,i-n+1):i+1];x=x[np.isfinite(x)]
        if len(x):out[i]=x.mean()
    return out
if __name__=='__main__':
    print(len(O),'buoys')
    LE=[1,3,6,12,18,24,36,48,72]
    for n in [1,3,6]:
        for bias in [0,1]:
            row=[]
            for k in LE:
                num=den=0;e0=[];e1=[];P=[]
                for b in O:
                    r=np.log(O[b]/H[b]);half=N//2
                    mu=np.nanmean(r[:half]) if bias else 0
                    t=trail(r,n)-mu;y=r[k:]-mu;x=t[:-k];ok=np.isfinite(x)&np.isfinite(y);ok[:half]=False
                    num+=(x*y)[ok].sum();den+=(x*x)[ok].sum();P.append((b,k,x,y,mu,ok))
                g=num/den
                for b,k,x,y,mu,ok in P:
                    h=H[b][k:]*np.exp(mu);e0.append(np.abs(h-O[b][k:])[ok].mean());e1.append(np.abs(h*np.exp(g*x)-O[b][k:])[ok].mean())
                row.append(f'{k}h g{g:.2f} {np.mean(e0):.2f}->{np.mean(e1):.2f}')
            print('trail',n,'bias removed' if bias else 'raw',' | '.join(row))
