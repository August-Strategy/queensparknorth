import numpy as np,cv2,json
from PIL import Image
im=np.array(Image.open('/tmp/deck/im3.png'));b=cv2.medianBlur(im,7);b=cv2.medianBlur(b,5)
P=[('base',[(255,255,255),(246,246,243),(240,240,238)]),
   ('outlawn',[(232,250,215),(225,244,210)]),
   ('lawn',[(180,203,148),(176,199,150)]),
   ('meadow',[(159,192,136)]),
   ('forest',[(138,173,118),(128,160,110)]),
   ('paving',[(211,231,206),(219,230,226),(225,232,230)]),
   ('sand',[(205,198,168),(215,200,160)]),
   ('gravel',[(203,215,215),(195,205,208)]),
   ('khaki',[(188,193,165)]),
   ('water',[(163,255,239),(150,220,235)])]
names=[p[0] for p in P]
protos=[];cls=[]
for i,(n,cs) in enumerate(P):
  for c in cs:protos.append(c);cls.append(i)
pl=cv2.cvtColor(np.array(protos,np.uint8).reshape(1,-1,3),cv2.COLOR_RGB2LAB).reshape(-1,3).astype(np.float32)
L=cv2.cvtColor(b,cv2.COLOR_RGB2LAB).astype(np.float32)
d=((L[:,:,None,:]-pl[None,None])**2).sum(-1)
lab=np.array(cls)[d.argmin(-1)].astype(np.uint8)
# mode filter
K=len(names);acc=np.zeros(lab.shape+(K,),np.float32)
for k in range(K):acc[...,k]=cv2.boxFilter((lab==k).astype(np.float32),-1,(9,9))
lab=acc.argmax(-1).astype(np.uint8)
np.save('/tmp/deck/lab.npy',lab)
cols=np.array([(250,250,248),(225,240,205),(170,195,140),(150,180,120),(110,140,90),(215,215,210),(220,190,140),(180,200,215),(190,170,110),(80,200,230)],np.uint8)
Image.fromarray(cols[lab]).resize((1600,902),Image.NEAREST).save('/tmp/qpn/lab.png')
Image.fromarray(cols[lab]).crop((1100,500,2200,1300)).save('/tmp/qpn/labc.png')
print(np.bincount(lab.ravel(),minlength=K))
