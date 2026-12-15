import json,subprocess,numpy as np,cv2
from PIL import Image
P="/mnt/project-files/QUEENS PARK NORTH PROJECT/CLIENT FILE/23 November_Councilor Layton project update.pdf"
D=np.array(json.load(open('/tmp/deck/dots.json')))
def dots(a):
    r,g,b=a[...,0].astype(int),a[...,1].astype(int),a[...,2].astype(int)
    m=((r+g+b)/3<125)&(a.max(-1).astype(int)-a.min(-1)<60)
    n,lab,st,cen=cv2.connectedComponentsWithStats(m.astype(np.uint8))
    return np.array([cen[i] for i in range(1,n) if 3<=st[i,2]<=12 and 3<=st[i,3]<=12 and abs(st[i,2]-st[i,3])<=3])
def fit(src,dst):
    ms,md=src.mean(0),dst.mean(0);s0,d0=src-ms,dst-md
    U,S,Vt=np.linalg.svd(d0.T@s0/len(src));R=U@Vt;s=S.sum()/(s0**2).sum()*len(src);return s*R,md-(s*R)@ms
out={}
for pg,name in [(11,'Tree Walk'),(17,'Commemorative Garden'),(21,'The Heart'),(32,'Café and washrooms')]:
    subprocess.run(['pdftoppm','-f',str(pg),'-l',str(pg),'-r','200','-png',P,f'/tmp/deck/zz{pg}'],check=True)
    import glob;f=glob.glob(f'/tmp/deck/zz{pg}*.png')[0]
    a=np.asarray(Image.open(f).convert('RGB'))
    S=dots(a)
    # init from bbox of park-ish dots
    A=np.eye(2)*((D[:,0].max()-D[:,0].min())/(np.percentile(S[:,0],99)-np.percentile(S[:,0],1)));t=D.mean(0)-S.mean(0)@A.T
    for thr in [80,50,30,15,8,8]:
        Q=S@A.T+t;d=np.sqrt(((Q[:,None]-D[None])**2).sum(-1));j=d.argmin(1);ok=d.min(1)<thr
        if ok.sum()<10: break
        A,t=fit(S[ok],D[j[ok]])
    print(pg,len(S),ok.sum(),round(d.min(1)[ok].mean(),2))
    r,g,b=a[...,0].astype(int),a[...,1].astype(int),a[...,2].astype(int)
    red=(r>150)&(g<110)&(b<90)&(r-g>80)
    ys,xs=np.where(red);pts=np.stack([xs,ys],1).astype(np.float32)
    Q=pts@A.T+t
    e=cv2.fitEllipse(Q.astype(np.float32))
    out[name]=dict(cx=e[0][0],cy=e[0][1],w=e[1][0],h=e[1][1],ang=e[2],n=len(pts))
    print(name,out[name])
json.dump(out,open('/tmp/deck/zones.json','w'))
im=np.asarray(Image.open('/tmp/deck/rawrgb.png')).copy()
for k,e in out.items(): cv2.ellipse(im,((e['cx'],e['cy']),(e['w'],e['h']),e['ang']),(255,0,0),6)
Image.fromarray(im).crop((1000,40,2180,1760)).resize((590,860)).save('/tmp/deck/zones_chk.png')
