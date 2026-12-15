import json,pickle,numpy as np,re
from shapely import wkb
R=json.load(open('site/roads.json'));S=pickle.load(open('ovr.pkl','rb'))
lat0,lon0=43.6640,-79.3925;kx=111320*np.cos(np.radians(lat0));ky=110574
def proj(lon,lat):return np.c_[(np.asarray(lon)-lon0)*kx,-(np.asarray(lat)-lat0)*ky]  # x east, z south
norm=lambda s:s.replace('’',"'").replace('St. ','St ')
pairs={"Queen's Park Crescent West":"Queen's Park Crescent West","Queen's Park Crescent East":"Queen's Park Crescent East","Hoskin Avenue":"Hoskin Avenue","St Joseph Street":"St Joseph Street","Wellesley Street West":"Wellesley Street West"}
real={}
for s in S:
  n=(s['names'] or {}).get('primary')
  if not n:continue;n=norm(n)
  if n in pairs.values() and s['class'] in('primary','tertiary','unclassified','residential','secondary'):
    g=wkb.loads(s['geometry']);c=np.array(g.coords);real.setdefault(n,[]).append(proj(c[:,0],c[:,1]))
def dens(P,step=3):
  out=[]
  for a,b in zip(P[:-1],P[1:]):
    n=max(1,int(np.hypot(*(b-a))/step));out+= [a+(b-a)*t/n for t in range(n)]
  return np.array(out)
real={k:np.vstack([dens(p) for p in v]) for k,v in real.items()}
ours={}
for r in R['roads']:
  n=norm(r['name'])
  if n in pairs:ours[n]=np.array(r['p'])
print({k:len(v) for k,v in real.items()},list(ours))
# ICP similarity (ours -> real)
from scipy.spatial import cKDTree
trees={k:cKDTree(v) for k,v in real.items()}
best=None
for a0 in np.radians(np.arange(-40,41,5)):
  th=a0;s=1.0;t=np.zeros(2)
  for it in range(60):
    A=[];B=[]
    for k,P in ours.items():
      if k not in trees:continue
      c,sn=np.cos(th),np.sin(th);Q=s*P@np.array([[c,sn],[-sn,c]])+t
      d,i=trees[k].query(Q);m=d<np.percentile(d,85)
      A.append(P[m]);B.append(real[k][i[m]])
    A=np.vstack(A);B=np.vstack(B)
    ma,mb=A.mean(0),B.mean(0);A0,B0=A-ma,B-mb
    U,Sv,Vt=np.linalg.svd(A0.T@B0);Rm=U@Vt
    if np.linalg.det(Rm)<0:Vt[-1]*=-1;Rm=U@Vt
    s=Sv.sum()/(A0**2).sum();th=np.arctan2(Rm[0,1],Rm[0,0]);t=mb-s*ma@Rm
  c,sn=np.cos(th),np.sin(th);Q=s*A@np.array([[c,sn],[-sn,c]])+t;err=np.sqrt(((Q-B)**2).sum(1)).mean()
  if best is None or err<best[0]:best=(err,th,s,t)
print('err %.2f m, rot %.2f deg, scale %.3f'%(best[0],np.degrees(best[1]),best[2]),best[3])
json.dump({'th':best[1],'s':best[2],'t':list(best[3]),'lat0':lat0,'lon0':lon0},open('geo.json','w'))
