import numpy as np,cv2,json
from skimage.morphology import skeletonize
from scipy import ndimage
m=np.load('/tmp/deck/walkmask.npy');x0,y0=1110,670
m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))
sk=skeletonize(m>0)
ys,xs=np.nonzero(sk);pts=set(zip(xs,ys))
nb=lambda p:[(p[0]+dx,p[1]+dy) for dx in(-1,0,1) for dy in(-1,0,1) if (dx or dy) and (p[0]+dx,p[1]+dy) in pts]
ends=[p for p in pts if len(nb(p))==1]
print('ends',ends)
# longest path via BFS from an endpoint (tree diameter)
from collections import deque
def bfs(s):
    prev={s:None};q=deque([s]);last=s
    while q:
        u=q.popleft();last=u
        for v in nb(u):
            if v not in prev:prev[v]=u;q.append(v)
    return last,prev
a,_=bfs(ends[0]);b,prev=bfs(a)
path=[];u=b
while u is not None:path.append(u);u=prev[u]
path=np.array(path,float)
# start at the north end
if path[0][1]>path[-1][1]:path=path[::-1]
path[:,0]=ndimage.gaussian_filter1d(path[:,0],4,mode='nearest');path[:,1]=ndimage.gaussian_filter1d(path[:,1],4,mode='nearest')
# extend ends to mask boundary a bit
W,H=3207,1807;WM,HM=625.15,352.24;s=WM/W
P=np.stack([(path[:,0]+x0+.5)*s-WM/2,(path[:,1]+y0+.5)*s-HM/2],1)
d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];print('length m',d[-1])
# resample every 1 m
L=d[-1];t=np.linspace(0,L,int(L)+1)
R=np.stack([np.interp(t,d,P[:,0]),np.interp(t,d,P[:,1])],1)
# width from distance transform
dt=cv2.distanceTransform(m,cv2.DIST_L2,5)
wid=[]
for x,z in R:
    px=int(round((x+WM/2)/s-.5-x0));py=int(round((z+HM/2)/s-.5-y0))
    px=min(max(px,0),m.shape[1]-1);py=min(max(py,0),m.shape[0]-1)
    wid.append(float(dt[py,px])*2*s)
wid=ndimage.gaussian_filter1d(np.array(wid),3)
print('width min/med/max',wid.min(),np.median(wid),wid.max(),'argmax',wid.argmax())
json.dump({'p':[[round(x,2),round(z,2)] for x,z in R],'w':[round(float(w),2) for w in wid]},open('/tmp/qpn/walk.json','w'))
