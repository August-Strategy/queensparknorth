# Running path loop, benches, picnic tables and gateway seat walls from the concept plan colours.
import numpy as np,cv2,json,math
from scipy import ndimage
from PIL import Image
from skimage.morphology import skeletonize
G=json.load(open('/tmp/qpn/site/ground.json'))
im=np.asarray(Image.open('/tmp/qpn/site/plan.jpg').convert('RGB')).astype(int)
H,W=im.shape[:2];WM,HM=625.15,352.24;sx=WM/W
R,Gc,B=im[...,0],im[...,1],im[...,2]
peach=(R>212)&(Gc>198)&(B<212)&(R-B>26)&(R-Gc>3)
cream=(R>205)&(Gc>205)&(B>180)&(abs(R-Gc)<9)&(R-B>10)&(R-B<=30)&~peach
toM=lambda px,py:((px+.5)*sx-WM/2,(py+.5)*sx-HM/2)
# park mask in plan pixels
pk=np.zeros((H,W),np.uint8)
for rg in G['park']:
    r=np.array(rg[0],float).reshape(-1,2)/10
    cv2.fillPoly(pk,[np.round(np.stack([(r[:,0]+WM/2)/sx-.5,(r[:,1]+HM/2)/sx-.5],1)).astype(np.int32)],1)
pk=cv2.morphologyEx(pk,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(161,161)))
din=ndimage.distance_transform_edt(pk)*sx           # metres inside the park edge
band=(din>1)&(din<16)
c=cv2.morphologyEx((cream&band).astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
n,cc,st,_=cv2.connectedComponentsWithStats(c,8);keep=np.zeros(n,bool);keep[1:]=st[1:,4]>150;c=keep[cc]
ys,xs=np.nonzero(c);cy,cx=np.nonzero(pk);CX,CY=cx.mean(),cy.mean()
th=np.arctan2(ys-CY,xs-CX);rr=np.hypot(xs-CX,ys-CY)
NB=720;bi=((th+math.pi)/(2*math.pi)*NB).astype(int)%NB
rm=np.full(NB,np.nan);wd=[]
for b in range(NB):
    v=rr[bi==b]
    if len(v)>12:
        hi=np.percentile(v,88);v=v[v>hi-5.5/sx]      # outer band only: drops spurs that run inward
        rm[b]=np.median(v);wd.append(np.percentile(v,92)-np.percentile(v,8))
ok=~np.isnan(rm);idx=np.arange(NB)
print('bins with path',ok.sum(),'of',NB,'width m',np.median(wd)*sx)
ext=np.concatenate([idx[ok]-NB,idx[ok],idx[ok]+NB]);rv=np.tile(rm[ok],3)
rm=np.interp(idx,ext,rv);rm=ndimage.median_filter(rm,9,mode='wrap');rm=ndimage.gaussian_filter1d(rm,2.2,mode='wrap')
ang=(idx+.5)/NB*2*math.pi-math.pi
tx=CX+rm*np.cos(ang);ty=CY+rm*np.sin(ang)
track=[round(v,2) for x,y in zip(tx,ty) for v in toM(x,y)]
L=sum(math.hypot(track[(2*i+2)%len(track)]-track[2*i],track[(2*i+3)%len(track)]-track[2*i+1]) for i in range(NB))
print('loop length m',round(L))
# furniture
inner=pk.astype(bool)|(ndimage.distance_transform_edt(1-pk)*sx<6)
p=(peach&inner).astype(np.uint8)
def box(x0,y0,x1,y1):p[y0:y1,x0:x1]=0           # plan px regions that are other things
S=1420/1015;o=lambda x,y:(int(1300+x*S),int(80+y*S))
for a in [(85,560,240,900),(445,45,540,130),(400,770,530,880),(440,990,550,1170),(310,1220,420,1320),(440,1350,510,1380)]:
    x0,y0=o(a[0],a[1]);x1,y1=o(a[2],a[3]);box(x0,y0,x1,y1)
p=cv2.morphologyEx(p,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8))
n,cc,st,cen=cv2.connectedComponentsWithStats(p,8)
benches=[];tables=[];walls=[]
for i in range(1,n):
    a=st[i,4]
    if a<28:continue
    pts=np.argwhere(cc==i)[:,::-1].astype(np.float32)
    (mx,my),(w,h),an=cv2.minAreaRect(pts)
    if w<h:w,h=h,w;an+=90
    Lm,Wm=w*sx,h*sx;fill=a/max(w*h,1)
    x,z=toM(mx,my)
    if Lm>2.6 and Wm<1.5 and fill>.45:
        benches.append([round(x,2),round(z,2),round(math.radians(an),3),round(Lm,2)])
    elif 1.2<Lm<3.6 and Wm>1.0 and fill>.55:
        tables.append([round(x,2),round(z,2),round(math.radians(an),3)])
    elif Lm>3.5 and a*sx*sx<40:
        sk=skeletonize(cc[st[i,1]:st[i,1]+st[i,3],st[i,0]:st[i,0]+st[i,2]]==i)
        q=np.argwhere(sk)[:,::-1]+[st[i,0],st[i,1]]
        if len(q)<8:continue
        # order along the curve from one end by nearest neighbour
        d0=q-q.mean(0);e=q[np.argmax((d0**2).sum(1))];left=list(map(tuple,q));cur=tuple(e);left.remove(cur);path=[cur]
        while left:
            j=min(range(len(left)),key=lambda k:(left[k][0]-cur[0])**2+(left[k][1]-cur[1])**2)
            if (left[j][0]-cur[0])**2+(left[j][1]-cur[1])**2>36:break
            cur=left.pop(j);path.append(cur)
        path=np.array(path,float)
        if len(path)<8:continue
        path=np.stack([ndimage.gaussian_filter1d(path[:,0],2),ndimage.gaussian_filter1d(path[:,1],2)],1)[::4]
        walls.append([round(v,2) for x,y in path for v in toM(x,y)])
print('benches',len(benches),'tables',len(tables),'walls',len(walls))
out={'track':track,'w':round(float(np.median(wd)*sx),2),'benches':benches,'tables':tables,'walls':walls}
json.dump(out,open('/tmp/qpn/run/run.json','w'),separators=(',',':'))
# check overlay
v=np.asarray(Image.open('/tmp/qpn/site/plan.jpg').convert('RGB')).copy()
P=lambda x,z:(int((x+WM/2)/sx),int((z+HM/2)/sx))
cv2.polylines(v,[np.array([P(track[i],track[i+1]) for i in range(0,len(track),2)],np.int32)],True,(255,0,160),3)
for x,z,an,Lb in benches:
    dx,dz=math.cos(an)*Lb/2,math.sin(an)*Lb/2;cv2.line(v,P(x-dx,z-dz),P(x+dx,z+dz),(255,0,0),4)
for x,z,an in tables:cv2.circle(v,P(x,z),9,(0,0,255),2)
for wl in walls:cv2.polylines(v,[np.array([P(wl[i],wl[i+1]) for i in range(0,len(wl),2)],np.int32)],False,(0,200,255),4)
Image.fromarray(v[80:2180,1300:2720]).resize((1015,1500)).save('/tmp/qpn/run/check.jpg',quality=85)
