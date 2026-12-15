import json
from shapely.geometry import Point,Polygon,box
from shapely.ops import unary_union
from PIL import Image,ImageDraw
# Shim-Sutcliffe ground + roof plans (deck pp. 40, 43) at 100 dpi: triangular column grid, 4500 mm sides -> 39.5 px/m
S=39.5;AX,AZ=14.7,32.2;PX0,PY0=495,548     # west banquette column anchored on the concept-plan west lobe
import math
TH=math.radians(-12);CT,ST=math.cos(TH),math.sin(TH)
def m(x,y):
    dx,dy=(x-PX0)/S,(y-PY0)/S
    return (round(AX+dx*CT-dy*ST,2),round(AZ+dx*ST+dy*CT,2))
C=lambda x,y,r:Point(*m(x,y)).buffer(r/S,48)
R=lambda x0,y0,x1,y1:Polygon([m(x0,y0),m(x1,y0),m(x1,y1),m(x0,y1)])
cafe=unary_union([C(495,548,128),C(585,722,66),C(760,720,88),C(848,243,116),R(735,243,962,400),C(848,548,128),C(672,548,112),C(760,397,84),C(938,397,80),R(520,455,960,705)])
edu=unary_union([C(848,857,134),C(1115,703,128),C(985,790,112)])
drum=C(1115,400,118);lobby=C(1100,540,62)
glass=unary_union([cafe,edu,lobby]).buffer(.5).buffer(-.5).difference(drum.buffer(-.05))
glass=max(glass.geoms,key=lambda g:g.area) if glass.geom_type=='MultiPolygon' else glass
bld=unary_union([glass,drum])
big=[(848,243),(848,548),(848,857),(1115,703),(495,548)]
small=[(495,243),(667,243),(583,397),(762,397),(938,397),(672,548),(1027,548),(583,703),(762,703),(938,703),(495,857)]
ext=[(495,243),(667,243),(583,397),(495,857)]
roof=unary_union([bld.buffer(1.3)]+[C(x,y,105) for x,y in ext]).buffer(1.6).buffer(-1.6)
terr=unary_union([C(848,243,138),C(848,548,150),C(848,857,140),C(1115,703,100),C(640,548,92),R(740,243,1000,860),R(900,560,1130,760)]).buffer(.8).buffer(-.8).intersection(roof.buffer(-1.15)).difference(drum.buffer(.15))
terr=max(terr.geoms,key=lambda g:g.area) if terr.geom_type=='MultiPolygon' else terr
green=roof.buffer(-.85)
deck=roof.buffer(.5)
def ring(g,tol=.05):return [[round(x,2),round(z,2)] for x,z in g.simplify(tol).exterior.coords[:-1]]
out=dict(glass=ring(glass),roof=ring(roof),terr=ring(terr),green=ring(green),deck=ring(deck),drum=[*m(1115,400),round(118/S,2)],
  big=[m(*p) for p in big],small=[m(*p) for p in small],cols=[m(*p) for p in big+small],bench=[m(848,243),m(848,548),m(848,857)],
  wash=dict(c=[16.4,53.4]),rot=-12)
c=bld.centroid;out['c']=[round(c.x,2),round(c.y,2)]
json.dump(out,open('cafe2.json','w'),separators=(',',':'))
print({k:len(v) for k,v in out.items() if isinstance(v,list)},'glass m2',round(glass.area),'bld',round(bld.area),'roof',round(roof.area),'bounds',[round(v,1) for v in roof.bounds],out['c'],out['drum'])
im=Image.open('/tmp/qpn/site/plan.jpg');s=im.width/625.15
P=lambda x,z:(((x+625.15/2)*s),((z+352.24/2)*s))
x0,z0=2,12;cr=im.crop((int(P(x0,z0)[0]),int(P(x0,z0)[1]),int(P(x0+40,0)[0]),int(P(0,z0+50)[1]))).resize((800,1000));d=ImageDraw.Draw(cr)
for g,col in [(roof,(255,0,0)),(glass,(0,0,255)),(terr,(255,160,0)),(drum,(0,0,0)),(Point(16.4,53.4).buffer(4),(255,0,0)),(Point(16.4,53.4).buffer(2.9),(0,0,255))]:
  d.line([((x-x0)*20,(z-z0)*20) for x,z in g.exterior.coords],fill=col,width=2)
cr.save('check2.jpg')
t=json.load(open('/tmp/qpn/site/data.json'))
hit=[(i,tr[4],round(tr[2],1)) for i,tr in enumerate(t['trees']) if roof.buffer(.5).contains(Point(tr[0],tr[1])) or Point(16.4,53.4).buffer(4.3).contains(Point(tr[0],tr[1]))]
print('trees under roofs',hit,'skip',t.get('skip'))
