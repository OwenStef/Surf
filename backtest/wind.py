import json,gzip,numpy as np,datetime as dt
W=json.load(gzip.open('/home/user/surf/backtest/data/recent-winds.json.gz'));MD=['gfs_seamless','ecmwf_ifs025','icon_seamless'];R={}
for b,h in W.items():
    o={}
    for s,t,hs,tp,di,ws,wd in json.load(open(f'/tmp/bt/ndbc/{b}.json')):
        if s=='r' and ws is not None and wd is not None:
            u=dt.datetime.strptime(t,'%Y %m %d %H %M')
            if u.minute in(0,50): o[(u+dt.timedelta(minutes=10)).strftime('%Y-%m-%dT%H:00')]=(ws*2.237*1.09,wd)
    for i,t in enumerate(h['time']):
        if t in o:
            m=[h['wind_speed_10m_'+x][i] for x in MD];d=[h['wind_direction_10m_'+x][i] for x in MD]
            if None in m or None in d: continue
            R.setdefault('W' if b[:2]=='46' else 'HI' if b[0]=='5' else 'E',[]).append([*o[t],*m,*d])
for g,v in R.items():
    a=np.array(v);s=a[:,0];M=a[:,2:5];M=np.c_[M,M.mean(1)];dd=np.abs((a[:,5:8]-a[:,1:2]+540)%360-180)[s>8]
    print(g,len(a),'ratio',np.round(M.mean(0)/s.mean(),2),'rmse mph',np.round(np.sqrt(((M-s[:,None])**2).mean(0)),1),'dir err',np.round(np.median(dd,0)))
print('weighted .5/.3/.2')
for g,v in R.items():
    a=np.array(v);print(g,np.round(np.sqrt((((a[:,2:5]@[.5,.3,.2])-a[:,0])**2).mean()),2))
