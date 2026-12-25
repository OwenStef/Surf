import json,gzip,numpy as np,datetime as dt,sys
D='/home/user/surf/backtest/data/'
L=lambda n:json.load(gzip.open(D+n+'.json.gz'))
W=L('recent-waves');MD=['ncep_gfswave016','ecmwf_wam','meteofrance_wave','dwd_gwam']
grp=lambda b:'HI' if b[0]=='5' else {'46':'W','44':'NE','41':'SE','42':'GULF'}[b[:2]]
obs={}
for b in W:
    d={}
    for s,t,hs,tp,di,ws,wd in json.load(open(f'/tmp/bt/ndbc/{b}.json')):
        if s=='r' and hs is not None:
            u=dt.datetime.strptime(t,'%Y %m %d %H %M'); r=(u+dt.timedelta(minutes=30)).replace(minute=0)
            d.setdefault(r.strftime('%Y-%m-%dT%H:%M'),[]).append((hs,tp,di))
    obs[b]={k:v for k,v in d.items()}
rows={}
for b,h in W.items():
    X=[];tt=h['time']
    for i,t in enumerate(tt):
        o=obs[b].get(t)
        if not o: continue
        m=[(h.get(f'wave_height_{x}')or[None]*len(tt))[i] for x in MD]
        if any(v is None for v in m): m=[np.nan if v is None else v for v in m]
        X.append([i,np.mean([a[0] for a in o])]+m)
    if len(X)>300: rows[b]=np.array(X,float)
print(len(rows),'buoys')
def show(name,bs,f=lambda x:x):
    A=np.vstack([f(rows[b]) for b in bs]);o=A[:,1];m=A[:,2:6];out=[]
    for j in range(5):
        p=np.nanmean(m,1) if j==4 else m[:,j];k=~np.isnan(p)
        out.append('%.2f/%.2f/%.2f'%(p[k].mean()/o[k].mean(),np.sqrt(np.mean((p[k]-o[k])**2)),np.corrcoef(p[k],o[k])[0,1]) if k.sum()>50 else '-')
    print(name.ljust(10),len(bs),' '.join(out))
if __name__=='__main__':
    print('ratio/rmse m/r:',MD,'mean')
    for g in['W','HI','NE','SE','GULF']: show(g,[b for b in rows if grp(b)==g])
    for b in rows: show(b,[b])
