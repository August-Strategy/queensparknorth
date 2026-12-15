import numpy as np,cv2,json
from scipy import ndimage
lab=np.load('/tmp/deck/lab.npy');H,W=lab.shape
names=['base','outlawn','lawn','meadow','forest','paving','sand','gravel','khaki','water']
N={n:i for i,n in enumerate(names)}
# park mask
inner=~np.isin(lab,[N['base'],N['outlawn']])
pm=cv2.morphologyEx(inner.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((41,41),np.uint8))
pm=ndimage.binary_fill_holes(pm)
n,cc,st,_=cv2.connectedComponentsWithStats(pm.astype(np.uint8));big=1+np.argmax(st[1:,4]);park=cc==big
park=cv2.morphologyEx(park.astype(np.uint8),cv2.MORPH_OPEN,np.ones((15,15),np.uint8)).astype(bool)
lab=lab.copy()
lab[(~park)&~np.isin(lab,[N['base'],N['outlawn']])]=N['base']
lab[park&(lab==N['base'])]=N['paving']
lab[park&(lab==N['outlawn'])]=N['lawn']
lab[lab==N['sand']]=N['khaki']  # one warm surface
wm=np.load('/tmp/deck/walkmask.npy');wm=cv2.dilate(wm,np.ones((9,9),np.uint8))>0
sub=lab[670:670+wm.shape[0],1110:1110+wm.shape[1]];sub[wm&np.isin(sub,[N['khaki'],N['paving'],N['gravel']])]=N['forest']
WM,HM=625.15,352.24;sx=WM/W
def poly_out(mask,minA,eps=.3,sig=2.4):
    mask=mask.astype(np.uint8)
    n,cc,st,_=cv2.connectedComponentsWithStats(mask,connectivity=8)
    keep=np.zeros(n,bool);keep[1:]=st[1:,4]>=minA;mask=keep[cc].astype(np.uint8)
    # fill tiny holes
    inv=(1-mask);n2,cc2,st2,_=cv2.connectedComponentsWithStats(inv,connectivity=4)
    small=np.zeros(n2,bool);small[1:]=st2[1:,4]<minA;mask[small[cc2]&(inv>0)]=1
    cs,hier=cv2.findContours(mask,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
    if hier is None:return []
    hier=hier[0];out=[]
    def sm(c):
        c=c.reshape(-1,2).astype(np.float32)
        if len(c)>8:
            c=np.stack([ndimage.gaussian_filter1d(c[:,0],sig,mode='wrap'),ndimage.gaussian_filter1d(c[:,1],sig,mode='wrap')],1)
        a=cv2.approxPolyDP(c.reshape(-1,1,2),eps,True).reshape(-1,2)
        return a
    def m(a):return [int(round((x+.5)*sx*10-WM*5)) for p in a for x in ([p[0]]) ]
    for i,c in enumerate(cs):
        if hier[i][3]!=-1:continue
        if cv2.contourArea(c)<minA:continue
        o=sm(c)
        if len(o)<3:continue
        holes=[];j=hier[i][2]
        while j!=-1:
            if cv2.contourArea(cs[j])>=minA:
                h=sm(cs[j])
                if len(h)>=3:holes.append(h)
            j=hier[j][0]
        enc=lambda a:[v for p in a for v in (int(round(((p[0]+.5)*sx-WM/2)*10)),int(round(((p[1]+.5)*sx-HM/2)*10)))]
        out.append([enc(o)]+[enc(h) for h in holes])
    return out
layers={}
# lawn base under the whole park
layers['park']=poly_out(park,200)
for nm,minA in [('outlawn',60),('meadow',60),('forest',60),('khaki',25),('gravel',25),('paving',25),('water',6)]:
    msk=lab==N[nm]
    msk=cv2.morphologyEx(msk.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
    layers[nm]=poly_out(msk,minA)
tot=sum(len(r) for L in layers.values() for p in L for r in p)//2
print({k:len(v) for k,v in layers.items()},'pts',tot)
json.dump(layers,open('/tmp/qpn/site/ground.json','w'),separators=(',',':'))
import os;print(os.path.getsize('/tmp/qpn/site/ground.json'))
np.save('/tmp/deck/lab2.npy',lab)
