import sys;sys.path.insert(0,'/tmp/bt')
import core;from core import *
Q=json.load(gzip.open('/home/user/surf/backtest/data/summer.json.gz'))
M2=['ecmwf_wam','meteofrance_wave'];Z=ZoneInfo('America/Los_Angeles')
def season(src,t0):
    n=len(next(iter(src.values()))['time']);l=[(t0+dt.timedelta(hours=i)).astimezone(Z) for i in range(n)]
    core.LT['America/Los_Angeles']=(np.array([str(x.date()) for x in l]),np.array([x.hour for x in l]));out={}
    for s in Q:
        core.P[s]=src[s]
        for m in M2: core.PT[s,m]=parts(s,m)
        r={}
        for bend in(0,20):
            a,b=S[s]['window'];w=((a-bend)%360,(b+bend)%360);D=[];TT=[]
            for m in M2:
                h=hourly(s,m,w,1);D.append(daily(s,h))
                e=0;et=0
                for H,T,d in core.PT[s,m]:
                    v=(brk(np.nan_to_num(H),np.nan_to_num(T))*reach(np.nan_to_num(d),w))**2;e=e+v;et=et+v*np.nan_to_num(T)
                TT.append(daily(s,et/np.maximum(e,1e-9)))
            k=[d for d in D[0] if d in D[1] and d in M[s]]
            r[bend]=(np.array([(D[0][d]+D[1][d])/2 for d in k]),np.array([(TT[0][d]+TT[1][d])/2 for d in k]),np.array([M[s][d] for d in k]))
        out[s]=r
    return out
W0={s:P[s] for s in Q};w=season(W0,T0);u=season(Q,dt.datetime(2026,7,1,tzinfo=dt.timezone.utc))
def fit(x,t,y,kind,lam=3):
    lx=np.log(np.maximum(x,.2));ly=np.log(np.maximum(y,.2));z=lx if kind=='size' else np.log(np.clip(t,5,20)/12)
    if kind=='none': return y.sum()/x.sum(),0
    c=(z-z.mean());p=(c*(ly-lx)).sum()/((c*c).sum()+lam*c.var()) ;p=np.clip(p,-1,1)
    f=x*np.exp(p*(z-(np.log(6) if kind=='size' else 0)));return y.sum()/f.sum(),p
def app(x,t,kind,a,p):
    if kind=='none': return a*x
    z=np.log(np.maximum(x,.2)/6) if kind=='size' else np.log(np.clip(t,5,20)/12);return a*x*np.exp(p*z)
def ev():
    R={}
    for s in Q:
        r=[]
        for name in('w','u'):
            x,t,y=(w if name=='w' else u)[s][0];r.append(np.abs(x*S[s]['exp']-y).mean())
        for kind in('none','size','period'):
            X=[np.concatenate([w[s][20][i],u[s][20][i]]) for i in range(3)];nw=len(w[s][20][2]);n=len(X[2]);f=np.r_[np.arange(nw)*5//nw,np.arange(n-nw)*5//(n-nw)];pr=np.zeros(n)
            for i in range(5):
                q=f!=i;a,p=fit(X[0][q],X[1][q],X[2][q],kind);pr[~q]=app(X[0][~q],X[1][~q],kind,a,p)
            e=np.abs(pr-X[2]);r+=[e[:nw].mean(),e[nw:].mean()]
        R.setdefault(S[s]['r'],[]).append((s,r,w[s][20][2].mean(),u[s][20][2].mean()))
    return R
if __name__=='__main__':
    R=ev();print('MAE winter,summer: now | scalar | size | period')
    for g,v in R.items(): print(g.ljust(10),len(v),np.round(np.mean([x[1] for x in v],0),2),'of %.1f %.1f'%(np.mean([x[2] for x in v]),np.mean([x[3] for x in v])))
    A=[x for v in R.values() for x in v];print('ALL',np.round(np.mean([x[1] for x in A],0),2))
