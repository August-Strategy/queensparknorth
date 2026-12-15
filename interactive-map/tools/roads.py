import numpy as np,cv2,json
from PIL import Image
im=np.array(Image.open('/tmp/deck/im_orig.png'));H,W=im.shape[:2]
hsv=cv2.cvtColor(im,cv2.COLOR_RGB2HSV)
V=hsv[...,2].astype(int);S=hsv[...,1].astype(int)
line=(V<200)&(S<40)
white=(V>236)&(S<14)&~cv2.dilate(line.astype(np.uint8),np.ones((3,3),np.uint8)).astype(bool)
lab=np.load('/tmp/deck/lab2.npy')
park=~np.isin(lab,[0,1])
white&=~cv2.dilate(park.astype(np.uint8),np.ones((9,9),np.uint8)).astype(bool)
n,cc,st,_=cv2.connectedComponentsWithStats(white.astype(np.uint8),connectivity=4)
dt=cv2.distanceTransform(white.astype(np.uint8),cv2.DIST_L2,5)
s=625.15/W
big=np.zeros(n,bool)
wide=np.bincount(cc.ravel(),weights=(dt>2.6/s).ravel(),minlength=n)
for i in range(1,n):
    if st[i,4]>4000 and wide[i]>.15*st[i,4]:big[i]=True
road=big[cc]
print('comps',big.sum())
vis=im.copy();vis[road]=(90,90,90);vis[line]=(255,0,0)
Image.fromarray(vis).resize((1600,902)).save('/tmp/qpn/roadvis.jpg',quality=85)
np.save('/tmp/deck/road.npy',road);np.save('/tmp/deck/line.npy',line)
