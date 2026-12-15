import json,numpy as np,cv2,colorsys
from PIL import Image
from scipy import ndimage
PPM=5.13
im=np.asarray(Image.open('/tmp/deck/rawrgb.png')).copy(); H,W=im.shape[:2]
def w(x,y): return [round((x-W/2)/PPM,2), round((y-H/2)/PPM,2)]
# ---- park trees
S=np.array([s for s in json.load(open('/tmp/deck/stems.json')) if s[1]<1235])
D=np.array(json.load(open('/tmp/deck/dots.json'))); D=D[(D[:,0]>1040)&(D[:,0]<2120)&(D[:,1]>60)]
C=np.array([c[:2] for c in json.load(open('/tmp/deck/cross.json'))])
R=json.load(open('/tmp/deck/reg.json')); A=np.array(R['A']); t=np.array(R['t'])
Q=S[:,:2]@A.T+t
d=np.sqrt(((Q[:,None]-D[None])**2).sum(-1)); ms=d.min(1)<9; md=d.min(0)<9
cafe=np.array([1727,1104])
trees=[]
for (x,y),sz,m in zip(Q,S[:,2],ms):
    szm=sz*1.462/PPM
    if m: st='preserved'
    else:
        st='relocated' if (np.hypot(*(np.array([x,y])-cafe))<140 and szm<1.6) else 'removed'
    trees.append(dict(x=x,y=y,szm=szm,st=st))
newpts=[tuple(p) for p in D[~md]]+[tuple(p) for p in C]
for x,y in newpts:
    if not (1040<x<2130 and 60<y<1700): continue
    if any(np.hypot(x-tr['x'],y-tr['y'])<11 and tr['st']!='removed' for tr in trees): continue
    trees.append(dict(x=x,y=y,szm=0.6,st='new'))
# numbering: 25 m bands north->south, west->east
band=25*PPM
trees.sort(key=lambda tr:(int(tr['y']//band),tr['x'] if int(tr['y']//band)%2==0 else -tr['x']))
from collections import Counter; print(Counter(tr['st'] for tr in trees), len(trees))
T=[]
for i,tr in enumerate(trees):
    s=tr['szm']
    r=float(np.clip(2.6+1.25*s,2.4,11)); h=float(np.clip(6+2.7*s,5.5,24))
    if tr['st']=='new': r,h=2.6,6.5
    T.append(w(tr['x'],tr['y'])+[round(r,2),round(h,2),['preserved','removed','relocated','new'].index(tr['st'])])
# ---- outside trees from light-green canopy discs
a=im.astype(np.int16)
can=(np.abs(a[...,0]-192)<22)&(np.abs(a[...,1]-232)<18)&(np.abs(a[...,2]-152)<26)
park=np.zeros((H,W),np.uint8)
cv2.ellipse(park,(1590,560),(540,520),0,180,360,1,-1); cv2.rectangle(park,(1050,560),(2130,1700),1,-1)
can&=park==0
can=cv2.morphologyEx(can.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
dt=cv2.distanceTransform(can,cv2.DIST_L2,5)
mx=ndimage.maximum_filter(dt,size=15)
ys,xs=np.where((dt==mx)&(dt>=9))
pts=sorted(zip(xs,ys,dt[ys,xs]),key=lambda p:-p[2]); keep=[]
for x,y,rr in pts:
    if all(np.hypot(x-k[0],y-k[1])>max(rr,k[2])*0.8 for k in keep): keep.append((x,y,rr))
O=[w(x,y)+[round(float(rr)/PPM*1.05,2)] for x,y,rr in keep]
print('outside',len(O))
# ---- clean ground: remove painted canopies, tree shadows and building shading outside park
grey=(np.abs(a[...,0]-a[...,1])<10)&(np.abs(a[...,1]-a[...,2])<14)&((a.sum(-1)/3)<232)&((a.sum(-1)/3)>150)
grey=cv2.morphologyEx(grey.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
shade=(a[...,2]>=a[...,0]+4)&(a.sum(-1)/3>140)&(a.sum(-1)/3<232)&(np.abs(a[...,0]-a[...,1])<14)
shade=cv2.morphologyEx(shade.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
kill=((can>0)|(grey>0)|(shade>0))&(park==0)
kill=cv2.dilate(kill.astype(np.uint8),np.ones((7,7),np.uint8))>0
im2=im.copy(); im2[kill]=(246,246,243)
# ---- natural greens everywhere
hsv=cv2.cvtColor(im2,cv2.COLOR_RGB2HSV).astype(np.float32)  # H 0-180
g=(hsv[...,0]>25)&(hsv[...,0]<75)&(hsv[...,1]>40)
hsv[...,0]=np.where(g,hsv[...,0]*0.9+38*0.1+2,hsv[...,0])
hsv[...,1]=np.where(g,hsv[...,1]*0.52,hsv[...,1])
hsv[...,2]=np.where(g,hsv[...,2]*0.80,hsv[...,2])
im3=cv2.cvtColor(hsv.astype(np.uint8),cv2.COLOR_HSV2RGB)
# slight warm paper tint for whites
from PIL import ImageFilter
big=Image.fromarray(im3).resize((4096,round(4096*H/W)),Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1.6,percent=70,threshold=2))
print(big.size);big.save('/tmp/qpn/site/plan.jpg',quality=90,subsampling=0)
