import json
from shapely.geometry import Point
from shapely.ops import unary_union
from PIL import Image,ImageDraw
# lobes measured on the concept plan (p4) dashed outline, metres in map coords (x east, z south)
L=[(27.3,28.2,2.9),(22.6,23.5,3.0),(29.6,23.75,2.9),(15.5,31.5,3.1),(26.0,33.0,3.5),(23.25,38.25,2.6),(21.0,30.5,5.0)]
glass=unary_union([Point(x,z).buffer(r,64) for x,z,r in L]).buffer(.8).buffer(-.8)
roof=glass.buffer(1.1)
plinth=glass.buffer(.55)
green=roof.buffer(-.4)
def ring(g,tol=.04):return [[round(x,2),round(z,2)] for x,z in g.simplify(tol).exterior.coords[:-1]]
W=dict(c=[16.4,53.4],r=3.4)
out=dict(lobes=L,roof=ring(roof),glass=ring(glass),plinth=ring(plinth),green=ring(green),wash=W,area=round(glass.area,1),width=[round(v,1) for v in roof.bounds])
json.dump(out,open('cafe.json','w'))
print(len(out['roof']),len(out['glass']),out['area'],out['width'],round(roof.area,1))
im=Image.open('/tmp/qpn/site/plan.jpg');s=im.width/625.15
P=lambda x,z:(((x+625.15/2)*s),((z+352.24/2)*s))
x0,z0=2,15;c=im.crop((int(P(x0,z0)[0]),int(P(x0,z0)[1]),int(P(x0+34,0)[0]),int(P(0,z0+45)[1]))).resize((680,900));d=ImageDraw.Draw(c)
for g,col in [(roof,(255,0,0)),(glass,(0,0,255))]:
  d.line([((x-x0)*20,(z-z0)*20) for x,z in g.exterior.coords],fill=col,width=2)
cx,cz=W['c'];r=W['r'];d.ellipse([((cx-r-x0)*20),((cz-r-z0)*20),((cx+r-x0)*20),((cz+r-z0)*20)],outline=(255,0,0),width=2)
c.save('check.jpg')
