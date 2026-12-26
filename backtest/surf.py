import sys;sys.path[:0]=['/tmp/bt/backtest','/tmp/bt']
import warnings;warnings.filterwarnings('ignore')
from core import *;import live
B=json.load(open('/tmp/bt/backtest/buoys.json'))
NO={'fort-point','moss-landing','mavericks','la-jolla-shores'}
AN={}
for b in live.O:
    r=np.log(live.O[b]/live.H[b]);AN[b]=(r,np.nanmedian(r))
wt=[.15,.35,.35,.15]
def pred(s):
    q=S[s];a,b=q['window'];w=((a-20)%360,(b+20)%360);X=[]
    for m in MD:
        e=0
        for h,t,d in PT[s,m]:
            t=np.nan_to_num(t);e=e+(brk(np.nan_to_num(h),t)*reach(np.nan_to_num(d),w)*np.exp(q['grow']*np.log(np.clip(t,5,20)/12)))**2
        r=FT*q['scale']*q['factor'].get(m,1)*np.sqrt(e);r[np.isnan(PT[s,m][0][0])]=np.nan;X.append(r)
    return np.average(X,0,wt)
mi=lambda s,b:np.hypot(S[s]['lat']-B[b][0],(S[s]['lon']-B[b][1])*np.cos(np.radians(S[s]['lat'])))*69
def run(k,mode,bias,g0,tau,exp=.8,maxmi=999,only=None):
    # issue 14 UTC, k=0 today, 1 tomorrow
    res={}
    for s in P:
        if s not in M or s in NO or S[s]['tz']!='America/Los_Angeles' : continue
        if only and S[s]['r'] not in only: continue
        p=pred(s);bs=[b for b in S[s]['buoys'] if b in AN and mi(s,b)<maxmi][:3]
        if not bs: continue
        ds,hr=LT[S[s]['tz']]
        for u in np.unique(ds):
            if u not in M[s]: continue
            sel=np.where((ds==u)&(hr>=7)&(hr<=17)&np.isfinite(p))[0]
            if len(sel)<9: continue
            i0=np.where((ds==u)&(hr==6))[0][0]-24*k
            if i0<6: continue
            an=[]
            for b in bs:
                r,mu=AN[b];x=r[i0-2:i0+1];x=x[np.isfinite(x)]
                if len(x): an.append((x.mean()-(mu if bias else 0),1/max(5,mi(s,b))))
            if not an: continue
            a=an[0][0] if mode=='near' else np.average([x[0] for x in an],weights=[x[1] for x in an]) if mode=='idw' else np.mean([x[0] for x in an])
            f=np.exp(exp*np.clip(a,-.7,.7)*g0*np.exp(-(sel-i0)/tau));res.setdefault(s,[]).append((p[sel].mean(),(p[sel]*f).mean(),M[s][u]))
    G={}
    for s,v in res.items(): v=np.array(v);G.setdefault(S[s]['r'],[]).append((np.abs(v[:,0]-v[:,2]).mean(),np.abs(v[:,1]-v[:,2]).mean(),(np.abs(v[:,1]-v[:,2])<np.abs(v[:,0]-v[:,2])).mean()))
    A=np.array([np.mean(x,0) for x in G.values()]);return G,A.mean(0)
if __name__=='__main__':
    for k in [0,1]:
        for mode in ['near','idw','mean']:
            for bias in [0,1]:
                G,a=run(k,mode,bias,.85,20);print('day',k,mode,'bias removed' if bias else 'raw',np.round(a,3))
    for g0,tau in [(.6,20),(.85,12),(.85,20),(.85,30),(1,20),(1,30)]: print(g0,tau,[np.round(run(k,'idw',1,g0,tau)[1],3).tolist() for k in [0,1]])
    for mx in [30,60]: print('max',mx,np.round(run(0,'idw',1,.85,20,maxmi=mx)[1],3))
    for k in [0,1]:
        G,_=run(k,'idw',1,.85,20)
        print(k,{r:np.round(np.mean(v,0),2).tolist() for r,v in G.items()})
    print({b:round(float(np.exp(m)),2) for b,(r,m) in AN.items()})
