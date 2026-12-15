from PIL import Image;import numpy as np,cv2,json
im=np.array(Image.open('site/plan.jpg').convert('RGB'))
W,H=625.15,352.24;s=3200/W
x0,y0,x1,y1=1369,824,1779,1183
c=im[y0:y1,x0:x1].astype(int)
hsv=cv2.cvtColor(c.astype(np.uint8),cv2.COLOR_RGB2HSV).astype(int)
V=hsv[...,2];S=hsv[...,1]
line=(V<165)&(S<70)
line=cv2.dilate(line.astype(np.uint8),np.ones((2,2),np.uint8))
n,lab,st,cen=cv2.connectedComponentsWithStats((1-line).astype(np.uint8),connectivity=4)
out=[];vis=c.copy().astype(np.uint8)
for i in range(1,n):
    a=st[i,4]
    if a<10 or a>500: continue
    w,h=st[i,2],st[i,3]
    if max(w,h)>3.2*min(w,h)+2: continue
    m=lab==i;col=c[m].mean(0);hh=hsv[m].mean(0)
    # stones: pale (V>185), not green-saturated
    if col.mean()<180: continue
    if hh[1]>60 and not (col[2]>col[0]+15): continue  # allow blue water slabs
    # require surrounded by line pixels: ring check
    mm=cv2.dilate(m.astype(np.uint8),np.ones((5,5),np.uint8)).astype(bool)&~m
    if line[mm].mean()<.55: continue
    cnts,_=cv2.findContours(m.astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
    cnt=max(cnts,key=cv2.contourArea)
    hull=cv2.convexHull(cnt).reshape(-1,2)
    poly=[[round((x0+px)/s-W/2,2),round((y0+py)/s-H/2,2)] for px,py in hull]
    blue=bool(col[2]>col[0]+15)
    out.append({'p':poly,'b':blue})
    cv2.drawContours(vis,[cnt],-1,(255,0,0) if not blue else (0,0,255),1)
print(len(out),sum(o['b'] for o in out))
json.dump(out,open('rocks.json','w'))
Image.fromarray(vis).resize((1230,1077)).save('rockvis.png')
