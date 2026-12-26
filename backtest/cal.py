import mt,io
from mt import *
SH={'bolinas','surfers-beach-half-moon-bay','cowells-santa-cruz','capitola','doheny-dana-point','south-beach-crescent-city'}
F={}
print('-----')
for s,(p,y,c,q) in D.items():
    f=(1/q if q else 1)*(S[s]['exp'] if s in SH else 1);F[s]=round(float(f),2)
    mt.D[s]=(p,y*f,c,q)
mt.A=A=table();mt.D=D
json.dump({s:[json.load(open('mapped.json'))[s][1],F[s]] for s in F},open('near.json','w'))
print('odd',{s:(F[s],round(D[s][2],2)) for s in F if D[s][2] is None or D[s][2]<.95 or not .8<F[s]<1.25})
K=LE
print('gain all',[round(fitg(al,(3,1080),k),2) for k in K]);print('gain bay',[round(fitg(R['bay'],(3,1080),k),2) for k in K])
for g0,tau in [(1,18),(1,24),(.95,24),(.95,30),(.9,36),(.9,48)]: print(g0,tau,'ALL',' '.join('%dh %.2f>%.2f'%(k,*mae(al,(3,1080),k,lambda k:g0*np.exp(-k/tau))) for k in K[2:]),'| BAY',' '.join('%dh %.2f>%.2f'%(k,*mae(R['bay'],(3,1080),k,lambda k:g0*np.exp(-k/tau))) for k in K[2:]))
for r,ss in R.items(): print(r.ljust(10),' '.join('%dh %.2f>%.2f'%(k,*mae(ss,(3,1080),k,lambda k:.95*np.exp(-k/30))) for k in K[2:]+[72]))
w=[(s,[round(x,2) for x in mae([s],(3,1080),6,lambda k:.95*np.exp(-k/30))]) for s in al];print('worse at 6h:',[x for x in w if x[1][1]>=x[1][0]])
