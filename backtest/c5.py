import sys;sys.path.insert(0,'/tmp/bt')
from core import *
from collections import defaultdict
CA=['bay','santacruz','north','central','ventura','la','orange','sandiego']
def ds(bend=20):
    R=defaultdict(dict)
    for s in P:
        a,b=S[s]['window'];w=((a-bend)%360,(b+bend)%360);T=M.get(s) if S[s]['r'] in CA else {d:sum(v['l0'])/2 for d,v in N.get(s,{}).items() if 'l0' in v}
        D=[daily(s,hourly(s,m,w,1)) for m in MD]
        if not T: continue
        k=[d for d in sorted(D[1]) if all(d in x for x in D) and d in T]
        if len(k)>=25: R[S[s]['r']][s]=(np.array([[x[d] for x in D] for d in k]),np.array([T[d] for d in k]))
    return R
if __name__=='__main__':
    R=ds();print('held-out MAE: now | spot scalar | +region-model factors | +weights | region scalar x exposure | same+model factors')
    N0=ds(0)
    for r,Sp in R.items():
        res=[]
        P_={s:np.zeros((len(y),6)) for s,(X,y) in Sp.items()}
        for i in range(5):
            tr={s:(np.arange(len(y))*5//len(y))!=i for s,(X,y) in Sp.items()}
            sc={s:Sp[s][1][tr[s]].mean()/Sp[s][0][tr[s]].mean() for s in Sp}
            Xa=np.vstack([X[tr[s]]*sc[s] for s,(X,y) in Sp.items()]);ya=np.concatenate([y[tr[s]] for s,(X,y) in Sp.items()])
            km=ya.mean()/Xa.mean(0);e=((Xa*km-ya[:,None])**2).mean(0);w=(1/e)/(1/e).sum()
            rs=np.exp(np.median([np.log(sc[s]/S[s]['exp']) for s in Sp]))
            for s,(X,y) in Sp.items():
                t=~tr[s];k2=y[tr[s]].mean()/(X[tr[s]]*km).mean();k3=y[tr[s]].mean()/((X[tr[s]]*km)@w).mean()
                P_[s][t]=np.c_[N0[r][s][0][t].mean(1)*S[s]['exp'],X[t].mean(1)*sc[s],(X[t]*km).mean(1)*k2,(X[t]*km)@w*k3,X[t].mean(1)*S[s]['exp']*rs,(X[t]*km).mean(1)*S[s]['exp']*rs]
        m=np.mean([np.abs(P_[s]-Sp[s][1][:,None]).mean(0) for s in Sp],0);print(r.ljust(11),np.round(m,2),'of %.1f'%np.mean([y.mean() for X,y in Sp.values()]),'km',np.round(km,2),'w',np.round(w,2),'rs %.2f'%rs)
