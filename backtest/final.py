# Fits the surf height corrections in tuning.mjs. Winter: 10 Nov to 24 Dec 2026, summer: 1 Jul to 14 Aug 2026.
import sys;sys.path.insert(0,'/tmp/bt')
import core;from core import *
from s2 import Q,season,fit,W0
core.P.update(W0)
NOSITE={'fort-point','moss-landing','mavericks','la-jolla-shores'}
SHELTER={'bolinas','surfers-beach-half-moon-bay','cowells-santa-cruz','capitola','doheny-dana-point','south-beach-crescent-city'}
def wide(s): a,b=S[s]['window'];return ((a-20)%360,(b+20)%360)
w=season(W0,T0)
def hourly4(src): # daily by model with period per partition handled in pred()
    pass
def pred(s,m,a,p):
    if not s in P: return {}
    e=0;W=wide(s)
    for h,t,d in PT[s,m]:
        t=np.nan_to_num(t);e=e+(brk(np.nan_to_num(h),t)*reach(np.nan_to_num(d),W)*np.exp(p*np.log(np.clip(t,5,20)/12)))**2
    r=FT*a*np.sqrt(e);r[np.isnan(PT[s,m][0][0])]=np.nan;return daily(s,r)
def restore(src,t0):
    n=len(next(iter(src.values()))['time']);l=[(t0+dt.timedelta(hours=i)).astimezone(ZoneInfo('America/Los_Angeles')) for i in range(n)]
    core.LT['America/Los_Angeles']=(np.array([str(x.date()) for x in l]),np.array([x.hour for x in l]))
    for s in Q:
        core.P[s]=src[s]
        for m in (MD if src is W0 else ['ecmwf_wam','meteofrance_wave']): core.PT[s,m]=parts(s,m)
u=season(Q,dt.datetime(2026,7,1,tzinfo=dt.timezone.utc));T1=dt.datetime(2026,7,1,tzinfo=dt.timezone.utc)
CA=['bay','santacruz','north','central','ventura','la','orange','sandiego']
def build(trainw,trainu):
    """trainw/trainu: day -> bool"""
    T={}
    sel=lambda a,k:[x[k] for x in a]
    for s in Q:
        kw=[d for d in KW[s]];ku=[d for d in KU[s]]
        mw=np.array([trainw(d) for d in kw]);mu=np.array([trainu(d) for d in ku])
        X=[np.concatenate([w[s][20][i][mw],u[s][20][i][mu]]) for i in range(3)]
        a,p=fit(*X,'period');T[s]=[a,p]
    # exact recheck of scale with the period factor inside each swell
    return T
def days(s,src,t0):
    restore(src,t0);D=[pred(s,m,1,0) for m in ['ecmwf_wam','meteofrance_wave']];return [d for d in D[0] if d in D[1] and d in M[s]]
restore(Q,T1);KU={s:[d for d in pred(s,'ecmwf_wam',1,0) if d in pred(s,'meteofrance_wave',1,0) and d in M[s]] for s in Q}
restore(W0,T0);KW={s:[d for d in pred(s,'ecmwf_wam',1,0) if d in pred(s,'meteofrance_wave',1,0) and d in M[s]] for s in Q}
def km(T,tr):
    K={}
    for r in CA:
        y=0;x=np.zeros(4)
        for s in Q:
            if S[s]['r']!=r or s in NOSITE: continue
            D=[pred(s,m,*T[s]) for m in MD]
            for d in D[1]:
                if tr(d) and d in M[s] and all(d in z for z in D): y+=M[s][d];x+=[z[d] for z in D]
        K[r]=y/x
    return K
def test():
    ord_=lambda d:dt.date.fromisoformat(d).toordinal();tot={}
    for f in range(3):
        tr=lambda d:(ord_(d)//8)%3!=f
        T=build(tr,tr);restore(W0,T0);K=km(T,tr)
        for s in Q:
            if s in NOSITE: continue
            D=[pred(s,m,*T[s]) for m in MD];k=K[S[s]['r']]
            for d in D[1]:
                if tr(d) or d not in M[s] or not all(d in z for z in D): continue
                v=np.array([z[d] for z in D]);t=M[s][d]
                a,b=S[s]['window'];tot.setdefault((s,d),[]).append((v.mean(),(v*k).mean(),(v*k)@[.15,.35,.35,.15],(v*k)[1:3].mean(),t))
    G={}
    for (s,d),[v] in tot.items(): G.setdefault(S[s]['r'],[]).append(np.abs(np.array(v[:4])-v[4]))
    print('winter held-out MAE: 4 models | +model factors | weighted | best two')
    for g,v in G.items(): print(g.ljust(10),np.round(np.mean(v,0),2))
    print('ALL',np.round(np.mean([np.mean(v,0) for v in G.values()],0),2))
def nonca():
    F={}
    ref=np.exp(np.median([np.log(FIN[s][0]/S[s]['exp']) for s in Q if s not in NOSITE]))
    print('CA typical',round(ref,2));out={}
    for r in ['pnw','hawaii','newengland','florida','gulf']:
        L=[]
        for s in P:
            if S[s]['r']!=r: continue
            D=[pred(s,m,S[s]['exp'],0) for m in MD];T={d:sum(v['l0'])/2 for d,v in N.get(s,{}).items() if 'l0' in v}
            k=[d for d in D[1] if d in T and all(d in z for z in D)]
            if len(k)>=25: L.append((np.array([np.mean([z[d] for z in D]) for d in k]),np.array([T[d] for d in k]),np.array(k),s))
        def rs(sel): return float(np.exp(np.median([np.log(y[sel(k)].mean()/x[sel(k)].mean()) for x,y,k,s in L])))
        h=lambda k:k<'2026-12-02';g=np.sqrt(rs(h)*ref);full=np.sqrt(rs(lambda k:k>'')*ref)
        now=np.mean([np.abs(np.mean([[daily(s,hourly(s,m))[d] for d in k] for m in MD],0)-y)[~h(k)].mean() for x,y,k,s in L]);e=np.mean([np.abs(x*g-y)[~h(k)].mean() for x,y,k,s in L]);e2=np.mean([np.abs(x*rs(h)-y)[~h(k)].mean() for x,y,k,s in L])
        print(r,'full factor %.2f half %.2f | later-half MAE vs NWS: now %.2f, half-way %.2f, full %.2f'%(rs(lambda k:k>''),full,now,e,e2));out[r]=round(full,2)
    return ref,out
if __name__=='__main__':
    test();yes=lambda d:True;FIN=build(yes,yes);restore(W0,T0);K=km(FIN,yes);print({r:np.round(k,2).tolist() for r,k in K.items()})
    ref,O=nonca()
    json.dump({'T':{s:[round(float(a*(S[s]['exp'] if s in SHELTER else 1)),2),round(float(p),2)] for s,(a,p) in FIN.items() if s not in NOSITE},'K':{r:dict(zip(MD,np.round(k,2).tolist())) for r,k in K.items()},'R':O,'ref':round(float(ref),2)},open('/tmp/bt/tuning.json','w'))
    for s in list(Q)[:28]: print(s[:28],S[s]['exp'],np.round(FIN[s],2))
