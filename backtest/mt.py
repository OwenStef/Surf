from surf import *
mop=json.load(open('mop.json'));LE=[1,2,3,6,9,12,18,24,36,48]
def ser(s):
    o=mop[s];y=np.full(1080,np.nan);t0=T0.timestamp()
    for t,h,p in zip(o['waveTime'],o['waveHs'],o['waveTp']):
        i=round((t-t0)/3600)
        if 0<=i<1080 and h>0 and p>0:y[i]=FT*float(brk(np.array(h),np.array(p)))
    return y
D={}
for s in mop:
    if s in NO or s not in P: continue
    p=pred(s);y=ser(s)
    d=daily(s,y);k=[u for u in d if u in M.get(s,{})]
    D[s]=(p,y,np.corrcoef([d[u] for u in k],[M[s][u] for u in k])[0,1] if len(k)>5 else None,np.mean([d[u]/M[s][u] for u in k]) if k else None)
print('my MOP vs earlier targets (corr, ratio):',{s[:14]:(round(v[2],2),round(v[3],2)) for s,v in list(D.items())[:20] if v[2]})
def trail(x,i,n): 
    v=x[max(0,i-n+1):i+1];v=v[np.isfinite(v)];return v.mean() if len(v) else np.nan
def table(n=3,clip=.6):
    A={}
    for s,(p,y,_,_) in D.items():
        r=np.log(np.maximum(y,.3)/np.maximum(p,.3));mu=np.nanmedian(r[:540]);mu2=np.nanmedian(r[540:])
        a=np.array([trail(r,i,n) for i in range(1080)]);A[s]=(p,y,r,a,mu,mu2)
    return A
A=table()
R={}
for s in A:R.setdefault(S[s]['r'],[]).append(s)
def fitg(ss,rng,k,bias=0):
    xy=xx=0
    for s in ss:
        p,y,r,a,m1,m2=A[s];i=np.arange(*rng);i=i[i+k<1080];x=a[i]-bias*m1;z=r[i+k]-bias*m1;ok=np.isfinite(x)&np.isfinite(z);xy+=(x*z)[ok].sum();xx+=(x*x)[ok].sum()
    return xy/xx
def mae(ss,rng,k,f):
    e=[]
    for s in ss:
        p,y,r,a,_,_=A[s];i=np.arange(*rng);i=i[i+k<1080];q=p[i+k]*np.exp(f(k)*np.clip(a[i],-.7,.7));ok=np.isfinite(q)&np.isfinite(y[i+k]);e.append((np.abs(p[i+k]-y[i+k])[ok].mean(),np.abs(q-y[i+k])[ok].mean()))
    return np.mean(e,0)
al=list(A)
print('gain by lead, first half ',[f'{k}h {fitg(al,(3,540),k):.2f}' for k in LE]);print('gain by lead, second half',[f'{k}h {fitg(al,(540,1080),k):.2f}' for k in LE])
g1=dict((k,fitg(al,(3,540),k)) for k in LE)
for r,ss in R.items(): print(r.ljust(10),' '.join('%dh %.2f>%.2f'%(k,*mae(ss,(540,1080),k,lambda k:g1[k])) for k in LE))
print('ALL       ',' '.join('%dh %.2f>%.2f'%(k,*mae(al,(540,1080),k,lambda k:g1[k])) for k in LE))
for g0,tau in [(1,12),(1,18),(1,24),(.9,24),(.9,36),(.9,48)]: print(g0,tau,' '.join('%dh %.2f>%.2f'%(k,*mae(al,(3,1080),k,lambda k:g0*np.exp(-k/tau))) for k in LE))
print('bay gain',[round(fitg(R['bay'],(3,1080),k),2) for k in LE])
