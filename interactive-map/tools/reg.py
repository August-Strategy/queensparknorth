import json,numpy as np
S=np.array([s for s in json.load(open('/tmp/deck/stems.json')) if s[1]<1235])
D=np.array(json.load(open('/tmp/deck/dots.json')))
D=D[(D[:,0]>1040)&(D[:,0]<2120)]
print(len(S),len(D))
P=S[:,:2]
# initial bbox mapping
def bb(X): return X.min(0),X.max(0)
(a0,a1),(b0,b1)=bb(P),bb(D)
sc=(b1-b0)/(a1-a0); print('bbox scale',sc)
A=np.array([[sc.mean(),0],[0,sc.mean()]]); t=b0-a0@A.T
def fit(src,dst):  # similarity (Umeyama)
    ms,md=src.mean(0),dst.mean(0); s0,d0=src-ms,dst-md
    U,Sg,Vt=np.linalg.svd(d0.T@s0/len(src)); R=U@Vt
    if np.linalg.det(R)<0: Vt[-1]*=-1; R=U@Vt
    s=Sg.sum()/ (s0**2).sum()*len(src)
    return s*R, md-(s*R)@ms
for thr in [60,40,25,15,10,8,8,8]:
    Q=P@A.T+t
    d=np.sqrt(((Q[:,None]-D[None])**2).sum(-1)); j=d.argmin(1); dm=d.min(1); ok=dm<thr
    A,t=fit(P[ok],D[j[ok]])
    print(thr,ok.sum(),round(dm[ok].mean(),2))
Q=P@A.T+t
d=np.sqrt(((Q[:,None]-D[None])**2).sum(-1))
print('scale',np.sqrt(abs(np.linalg.det(A))),'rot',np.degrees(np.arctan2(A[1,0],A[0,0])))
for thr in [6,8,10,12,15]: print(thr,(d.min(1)<thr).sum(),(d.min(0)<thr).sum())
json.dump(dict(A=A.tolist(),t=t.tolist()),open('/tmp/deck/reg.json','w'))
