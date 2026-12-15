import json,pickle,numpy as np
from shapely import wkb
from shapely.geometry import Polygon,box
G=json.load(open('geo.json'));B=pickle.load(open('ov.pkl','rb'));D=json.load(open('site/data.json'));GR=json.load(open('site/ground.json'))
lat0,lon0=G['lat0'],G['lon0'];kx=111320*np.cos(np.radians(lat0));ky=110574
th,s,t=G['th'],G['s'],np.array(G['t']);c,sn=np.cos(th),np.sin(th);Rm=np.array([[c,sn],[-sn,c]])
def tomap(coords):
  a=np.array(coords);Q=np.c_[(a[:,0]-lon0)*kx,-(a[:,1]-lat0)*ky];return (Q-t)@Rm.T/s
park=Polygon(np.array(GR['park'][0][0]).reshape(-1,2)/10).buffer(0)
W,H=D['W'],D['H'];ext=box(-W/2-160,-H/2-130,W/2+160,H/2+130)
out=[]
for b in B:
  g=wkb.loads(b['geometry']);polys=list(g.geoms) if g.geom_type=='MultiPolygon' else [g]
  for p in polys:
    ring=tomap(p.exterior.coords);P=Polygon(ring)
    if not P.intersects(ext) or P.area<12:continue
    if park.contains(P.centroid):print('inpark',b['names']);continue
    P=P.simplify(.35);ring=np.array(P.exterior.coords)[:-1]
    holes=[(tomap(h.coords)[:-1]).round(2).tolist() for h in p.interiors if Polygon(h).area>20]
    n=(b['names'] or {}).get('primary');cl=b['class']
    h=b['height'] or (b['num_floors'] and b['num_floors']*3.5) or {'university':13,'apartments':20,'office':25,'house':9,'church':14,'library':12}.get(cl,11)
    if h<4:h=max(h,8) if n else 6
    mat=b['facade_material']
    out.append({'p':ring.round(2).tolist(),'holes':holes,'h':round(float(h),1),'n':n,'f':b['num_floors'],'mat':mat,'roof':b['roof_shape'],'cl':cl,'mh':b['min_height']})
print(len(out),sum(1 for o in out if o['n']))
json.dump(out,open('site/bld2.json','w'),separators=(',',':'))
import os;print(os.path.getsize('site/bld2.json'))
# pitched-roof suggestion: inset ring for heritage low-rise
for o in out:
  P=Polygon(o['p']).buffer(0)
  if o['mat'] in('stone','brick') or o['roof']=='gabled':
    if o['h']<26 and P.area>120:
      I=P.buffer(-min(4,max(1.6,(P.area**.5)*.12)),join_style=2)
      if not I.is_empty and I.geom_type=='Polygon' and I.area>30:o['rf']=np.array(I.simplify(.4).exterior.coords)[:-1].round(2).tolist()
fix={'Hart House':15,'Victoria College':16,'Trinity College':14,'University College':16,'Whitney Block':20,'Emmanuel College':13,'Burwash Hall':13,'Wycliffe College':13,'Teefy Hall':13,'Carr Hall':12}
for o in out:
  if o['n'] in fix:o['h']=max(o['h'],fix[o['n']])
json.dump(out,open('site/bld2.json','w'),separators=(',',':'))
print('rf',sum('rf' in o for o in out))
