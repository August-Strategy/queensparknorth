import numpy as np,cv2,json
from scipy import ndimage
road=np.load('/tmp/deck/road.npy').astype(np.uint8);H,W=road.shape
k=W/1600
C={'Queen’s Park Crescent West':[(507,212),(507,400),(506,600),(505,800),(505,902)],
   'Queen’s Park Crescent':[(507,212),(512,170),(530,128),(565,88),(615,50),(680,22),(760,10),(840,14),(915,35),(975,68),(1022,112),(1050,165),(1060,220)],
   'Queen’s Park Crescent East':[(1060,220),(1060,400),(1060,600),(1060,800),(1060,902)],
   'Hoskin Avenue':[(0,228),(250,228),(507,228)],
   'St Joseph Street':[(1060,462),(1300,462),(1600,462)],
   'Wellesley Street West':[(507,860),(780,862),(1060,860)],
   'Wellesley Street East':[(1060,835),(1300,835),(1600,835)]}
WM,HM=625.15,352.24;s=WM/W
def m2(p):return [round(float((p[0]+.5)*s-WM/2),2),round(float((p[1]+.5)*s-HM/2),2)]
corr=np.zeros_like(road)
for nm,P in C.items():
    pts=np.array([(x*k,y*k) for x,y in P],np.int32)
    cv2.polylines(corr,[pts],False,1,int(26*k))
rm=(road&corr).astype(np.uint8)
rm=cv2.morphologyEx(rm,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))
rm=cv2.morphologyEx(rm,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
n,cc,st,_=cv2.connectedComponentsWithStats(rm);keep=np.zeros(n,bool);keep[1:]=st[1:,4]>3000;rm=keep[cc].astype(np.uint8)
rm=ndimage.binary_fill_holes(rm).astype(np.uint8)
cs,hier=cv2.findContours(rm,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
polys=[];hier=hier[0]
def sm(c):
    c=c.reshape(-1,2).astype(np.float32)
    c=np.stack([ndimage.gaussian_filter1d(c[:,0],2.5,mode='wrap'),ndimage.gaussian_filter1d(c[:,1],2.5,mode='wrap')],1)
    return cv2.approxPolyDP(c.reshape(-1,1,2),.35,True).reshape(-1,2)
enc=lambda a:[v for p in a for v in (int(round(((p[0]+.5)*s-WM/2)*10)),int(round(((p[1]+.5)*s-HM/2)*10)))]
for i,c in enumerate(cs):
    if hier[i][3]!=-1:continue
    rings=[enc(sm(c))];j=hier[i][2]
    while j!=-1:
        if cv2.contourArea(cs[j])>40:rings.append(enc(sm(cs[j])))
        j=hier[j][0]
    polys.append(rings)
# centrelines: sample the hand polyline every ~1.5 m, recentre across the road mask
dt=cv2.distanceTransform(rm,cv2.DIST_L2,5)
lines=[]
for nm,P in C.items():
    pts=np.array([(x*k,y*k) for x,y in P],float)
    seg=[];L=np.r_[0,np.cumsum(np.hypot(*np.diff(pts,axis=0).T))]
    for t in np.arange(0,L[-1],8):
        x=np.interp(t,L,pts[:,0]);y=np.interp(t,L,pts[:,1])
        i=min(np.searchsorted(L,t,side='right')-1,len(pts)-2);d=pts[i+1]-pts[i];d/=np.hypot(*d);nrm=np.array([-d[1],d[0]])
        best=None
        for o in np.arange(-40,40.5,.5):
            q=np.array([x,y])+nrm*o;qi,qj=int(q[1]),int(q[0])
            if 0<=qi<H and 0<=qj<W and rm[qi,qj]:
                if best is None or dt[qi,qj]>best[0]:best=(dt[qi,qj],q)
        if best is not None and best[0]*s>3.5:seg.append(best[1])
        elif len(seg)>3:lines.append({'name':nm,'p':[m2(q) for q in seg]});seg=[]
        else:seg=[]
    if len(seg)>3:lines.append({'name':nm,'p':[m2(q) for q in seg]})
for L in lines:
    a=np.array(L['p']);
    if len(a)>5:a=np.stack([ndimage.gaussian_filter1d(a[:,0],1.5,mode='nearest'),ndimage.gaussian_filter1d(a[:,1],1.5,mode='nearest')],1)
    L['p']=[[round(float(x),2),round(float(z),2)] for x,z in a]
json.dump({'poly':polys,'centre':lines},open('/tmp/qpn/site/roads.json','w'),separators=(',',':'))
print(len(polys),[ (l['name'],len(l['p'])) for l in lines])
vis=np.dstack([rm*200]*3).astype(np.uint8)
for l in lines:
    q=np.array([((x+WM/2)/s,(z+HM/2)/s) for x,z in l['p']],np.int32);cv2.polylines(vis,[q],False,(255,0,0),3)
cv2.imwrite('/tmp/qpn/roads2.jpg',cv2.resize(vis,(1600,902)))
