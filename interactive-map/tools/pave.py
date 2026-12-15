# pave.png: for every point on the paved paths, the path's axis (double-angle in R,G, length = how path-like it is) and the distance to the path edge (B, 0..6 m).
import numpy as np,cv2,json
from scipy import ndimage
G=json.load(open('/tmp/qpn/site/ground.json'));WM,HM=625.15,352.24;S=8;W,H=int(WM*S),int(HM*S)
m=np.zeros((H,W),np.uint8)
for rg in G['paving']:
    P=lambda r:np.round((np.array(r,float).reshape(-1,2)/10+[WM/2,HM/2])*S).astype(np.int32)
    cv2.fillPoly(m,[P(rg[0])],1)
    for h in rg[1:]:cv2.fillPoly(m,[P(h)],0)
d=ndimage.distance_transform_edt(m)/S
ds=cv2.resize(d.astype(np.float32),(W//4,H//4),interpolation=cv2.INTER_AREA);ms=cv2.resize(m.astype(np.float32),(W//4,H//4),interpolation=cv2.INTER_AREA)
dg=cv2.GaussianBlur(ds,(0,0),1.2);gy,gx=np.gradient(dg)
sig=7                                    # 3.5 m
wgt=(ms>.5).astype(np.float32)
J=lambda a:cv2.GaussianBlur(a*wgt,(0,0),sig)/np.maximum(cv2.GaussianBlur(wgt,(0,0),sig),1e-4)
jxx,jyy,jxy=J(gx*gx),J(gy*gy),J(gx*gy)
ang=.5*np.arctan2(2*jxy,jxx-jyy)+np.pi/2          # path axis = across-direction + 90
coh=np.sqrt((jxx-jyy)**2+4*jxy**2)/np.maximum(jxx+jyy,1e-6)
out=np.zeros((H//4,W//4,3),np.uint8)
out[...,0]=np.clip((np.cos(2*ang)*coh*.5+.5)*255,0,255);out[...,1]=np.clip((np.sin(2*ang)*coh*.5+.5)*255,0,255)
out[...,2]=np.clip(ds/6*255,0,255)
out[ms<.02]=(128,128,0)
cv2.imwrite('/tmp/qpn/site/pave.png',out[...,::-1],[cv2.IMWRITE_PNG_COMPRESSION,9])
import os;print(out.shape,os.path.getsize('/tmp/qpn/site/pave.png'))
v=np.zeros_like(out);v[...,0]=coh*255*(ms>.5);v[...,1]=np.clip(ds/3,0,1)*255;cv2.imwrite('/tmp/qpn/run/pavevis.jpg',cv2.resize(v[:, 500:1100][...,::-1],(1200,1408)))
