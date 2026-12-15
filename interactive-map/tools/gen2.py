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
Image.fromarray(im3).resize((3200,round(3200*H/W)),Image.LANCZOS).save('/tmp/qpn/site/plan.jpg',quality=84)
Image.fromarray(im3).resize((1280,round(1280*H/W)),Image.LANCZOS).save('/tmp/qpn/site/plan-small.jpg',quality=80)
# ---- buildings (manual, raw px rects/polys) with heights in m
R_=lambda x0,y0,x1,y1:[(x0,y0),(x1,y0),(x1,y1),(x0,y1)]
B=[(R_(230,0,495,185),15),(R_(105,180,195,400),18),(R_(200,200,600,262),12),(R_(275,585,760,700),18),(R_(705,560,765,700),14),
(R_(255,720,470,840),15),(R_(680,730,770,800),12),(R_(320,880,905,1350),22),(R_(0,1210,120,1260),12),(R_(0,1395,95,1600),14),
(R_(0,1600,200,1690),12),(R_(385,1390,480,1485),9),(R_(840,0,1000,150),20),(R_(2200,440,2300,730),15),(R_(2310,765,2570,830),12),
(R_(2440,0,2500,275),15),(R_(2380,215,2500,275),15),(R_(2160,0,2240,170),18),(R_(2600,245,2650,340),10),(R_(2610,0,2710,200),14),
([(2770,140),(2880,50),(2950,120),(3000,190),(3000,295),(2770,295)],20),(R_(2750,295,2980,390),14),(R_(2880,410,3020,490),10),
(R_(3080,100,3157,160),12),([(3100,170),(3207,180),(3207,450),(3060,440)],25),(R_(2640,550,2720,660),10),(R_(2620,690,2730,800),12),
(R_(2900,570,2990,840),14),(R_(3020,530,3150,840),16),(R_(2180,950,2330,1100),12),(R_(2200,1170,2330,1250),10),(R_(2370,960,2540,1330),18),
(R_(2580,950,2860,1410),24),(R_(2920,950,3157,1430),20),(R_(2790,1490,3060,1750),14),(R_(2490,1380,2570,1460),10),(R_(2560,1460,2720,1630),16),
(R_(2370,1520,2710,1710),12),(R_(2220,1440,2340,1560),12),(R_(2230,1340,2330,1430),10),(R_(3060,1480,3157,1600),12)]
BL=[dict(p=[w(x,y) for x,y in poly],h=h) for poly,h in B]
hot=json.load(open('/tmp/qpn/site/data.json'))['hot']
json.dump(dict(W=round(W/PPM,2),H=round(H/PPM,2),trees=T,outside=O,bld=BL,hot=hot),open('/tmp/qpn/site/data.json','w'),separators=(',',':'))
Image.fromarray(im3).resize((1600,902)).save('/tmp/deck/ground.png')
