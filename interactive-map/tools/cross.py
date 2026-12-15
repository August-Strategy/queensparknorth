import numpy as np,cv2,json
from PIL import Image
a=np.asarray(Image.open('/tmp/deck/rawrgb.png').convert('L')).astype(np.float32)
crop=a[1655:1675,1275:1290]; 
# build template from a known cross
y,x=1664,1280
best=None
for dy in range(-6,7):
  for dx in range(-6,7):
    v=a[y+dy-1:y+dy+2,x+dx-1:x+dx+2].mean()
    if best is None or v<best[0]: best=(v,x+dx,y+dy)
print(best); _,cx,cy=best
T=a[cy-6:cy+7,cx-6:cx+7].copy()
print(np.round(T).astype(int))
res=cv2.matchTemplate(a,T,cv2.TM_CCOEFF_NORMED)
pk=(res>0.6)&(res==cv2.dilate(res,np.ones((9,9),np.uint8)))
ys,xs=np.where(pk); pts=[(int(x+6),int(y+6),float(res[y,x])) for x,y in zip(xs,ys)]
print(len(pts)); json.dump(pts,open('/tmp/deck/cross.json','w'))
vis=np.asarray(Image.open('/tmp/deck/rawrgb.png')).copy()
for x,y,s in pts: cv2.circle(vis,(x,y),14,(255,0,255),4)
Image.fromarray(vis).crop((1000,40,2180,1760)).resize((826,1204)).save('/tmp/deck/cross.png')
