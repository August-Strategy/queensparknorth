import numpy as np,cv2,json
from scipy import ndimage
road=np.load('/tmp/deck/road.npy').astype(np.uint8);H,W=road.shape
road=cv2.morphologyEx(road,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))
exec(open('roads2.py').read().split("WM,HM=")[0].split("k=W/1600")[1].join(['','']) if False else '')
k=W/1600
src=open('roads2.py').read();C=eval(src[src.index("C={")+2:src.index("WM,HM=")].strip())
WM,HM=625.15,352.24;s=WM/W
out=[]
for nm,P in C.items():
    pts=np.array([(x*k,y*k) for x,y in P],float)
    L=np.r_[0,np.cumsum(np.hypot(*np.diff(pts,axis=0).T))]
    T=np.arange(0,L[-1]+.1,1.5/s);rows=[]
    for t in T:
        x=np.interp(t,L,pts[:,0]);y=np.interp(t,L,pts[:,1])
        i=min(np.searchsorted(L,t,side='right')-1,len(pts)-2);d=pts[i+1]-pts[i];d/=np.hypot(*d);nr=np.array([-d[1],d[0]])
        offs=np.arange(-14/s,14/s,.5);vals=[]
        for o in offs:
            q=np.array([x,y])+nr*o;qi,qj=int(q[1]),int(q[0])
            vals.append(1 if (0<=qi<H and 0<=qj<W and road[qi,qj]) else 0)
        vals=np.array(vals);c=len(vals)//2
        # nearest road pixel run to the hand centre
        on=np.nonzero(vals)[0]
        if len(on)==0:rows.append(None);continue
        j=on[np.argmin(abs(on-c))];a=j;b=j
        while a>0 and vals[a-1]:a-=1
        while b<len(vals)-1 and vals[b+1]:b+=1
        rows.append((x,y,nr,offs[a],offs[b]))
    # robust widths: 80th percentile of extents in a moving window
    A=np.array([r[3] if r else np.nan for r in rows]);B=np.array([r[4] if r else np.nan for r in rows])
    def roll(v,f):
        o=np.empty_like(v)
        for i in range(len(v)):
            w=v[max(0,i-8):i+9];w=w[~np.isnan(w)];o[i]=f(w) if len(w) else np.nan
        return o
    A2=roll(A,lambda w:np.percentile(w,15));B2=roll(B,lambda w:np.percentile(w,85))
    A2=ndimage.gaussian_filter1d(np.nan_to_num(A2,nan=np.nanmedian(A2)),2);B2=ndimage.gaussian_filter1d(np.nan_to_num(B2,nan=np.nanmedian(B2)),2)
    pc=[];wd=[]
    for r,a,b,t in zip(rows,A2,B2,T):
        x=np.interp(t,L,pts[:,0]);y=np.interp(t,L,pts[:,1])
        i=min(np.searchsorted(L,t,side='right')-1,len(pts)-2);d=pts[i+1]-pts[i];d/=np.hypot(*d);nr=np.array([-d[1],d[0]])
        q=np.array([x,y])+nr*(a+b)/2;pc.append(q);wd.append((b-a)*s)
    pc=np.array(pc);pc=np.stack([ndimage.gaussian_filter1d(pc[:,0],3,mode='nearest'),ndimage.gaussian_filter1d(pc[:,1],3,mode='nearest')],1)
    wd=np.clip(ndimage.gaussian_filter1d(np.array(wd),3),6,22)
    out.append({'name':nm,'p':[[round(float((x+.5)*s-WM/2),2),round(float((y+.5)*s-HM/2),2)] for x,y in pc],'w':[round(float(w),2) for w in wd]})
    print(nm,len(pc),'w median',np.median(wd).round(1),wd.min().round(1),wd.max().round(1))
json.dump({'roads':out},open('/tmp/qpn/site/roads.json','w'),separators=(',',':'))
