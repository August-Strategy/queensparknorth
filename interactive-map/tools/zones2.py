import numpy as np,cv2,json
from scipy import ndimage
lab=np.load('/tmp/deck/lab2.npy');H,W=lab.shape
names=['base','outlawn','lawn','meadow','forest','paving','sand','gravel','khaki','water']
N={n:i for i,n in enumerate(names)}
WM,HM=625.15,352.24;s=WM/W
d=json.load(open('site/data.json'))
park=~np.isin(lab,[N['base'],N['outlawn']])
park=ndimage.binary_fill_holes(park)
paving=(lab==N['paving'])
# main path network only: thick-ish paving lines
yy,xx=np.mgrid[0:H,0:W]
X=(xx+.5)*s-WM/2;Z=(yy+.5)*s-HM/2
vis=np.zeros((H,W,3),np.uint8);vis[park]=(170,195,140);vis[paving]=(225,225,220)
out=[]
rng=np.random.default_rng(3)
heart=np.zeros((H,W),bool)
order=sorted(range(len(d['zones'])),key=lambda i:d['zones'][i]['name']!='The Heart')
for i in order:
    z=d['zones'][i]
    a=np.deg2rad(z['ang']);dx=X-z['c'][0];dz=Z-z['c'][1]
    u=dx*np.cos(a)+dz*np.sin(a);v=-dx*np.sin(a)+dz*np.cos(a)
    # organic radius: wobble the ellipse a little
    th=np.arctan2(v/z['rz'],u/z['rx'])
    wob=1+.07*np.sin(3*th+i)+.05*np.sin(5*th+2*i)
    ell=(u/z['rx'])**2+(v/z['rz'])**2<=(1.12*wob)**2
    pd=cv2.dilate(paving.astype(np.uint8),np.ones((3,3),np.uint8)).astype(bool)
    nm=z['name']
    if nm=='The Heart':
        m=((u/z['rx'])**2+(v/z['rz'])**2<=(1.0*wob)**2)&park
    elif nm=='Commemorative Garden':
        m=ell&park&~heart
    else:
        m=ell&park&~pd&~heart
    m=m.astype(np.uint8)
    n,cc,st,cen=cv2.connectedComponentsWithStats(m)
    big=1+np.argmax(st[1:,4]);m=(cc==big).astype(np.uint8)
    m=ndimage.binary_fill_holes(m).astype(np.uint8)
    m=(cv2.GaussianBlur(m.astype(np.float32),(0,0),5)>.5).astype(np.uint8)
    if nm in('Tree Walk','Café and washrooms'):m&=(~pd).astype(np.uint8)
    if nm!='The Heart':m&=(~heart).astype(np.uint8)
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
    n,cc,st,cen=cv2.connectedComponentsWithStats(m);big=1+np.argmax(st[1:,4]);m=(cc==big).astype(np.uint8)
    if nm=='The Heart':heart=cv2.dilate(m,np.ones((9,9),np.uint8)).astype(bool)
    cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    polys=[]
    for c in sorted(cs,key=cv2.contourArea,reverse=True):
        if cv2.contourArea(c)<.1*m.sum():continue
        c=c.reshape(-1,2).astype(np.float32)
        c=np.stack([ndimage.gaussian_filter1d(c[:,0],2.5,mode='wrap'),ndimage.gaussian_filter1d(c[:,1],2.5,mode='wrap')],1)
        c=cv2.approxPolyDP(c.reshape(-1,1,2),.4,True).reshape(-1,2)
        polys.append([[round(float((p[0]+.5)*s-WM/2),2),round(float((p[1]+.5)*s-HM/2),2)] for p in c])
        cv2.polylines(vis,[np.round(c).astype(np.int32)],True,(200,40,40),3)
    z['poly']=polys
    print(z['name'],len(polys),[len(p) for p in polys])
json.dump(d,open('site/data.json','w'),separators=(',',':'))
cv2.imwrite('/tmp/qpn/zvis.png',cv2.cvtColor(vis[500:1400,1000:2200],cv2.COLOR_RGB2BGR))
