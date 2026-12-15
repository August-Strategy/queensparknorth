import sys, json, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
im=Image.open(sys.argv[1]); a=np.asarray(im).astype(int)
r,g,b=a[...,0],a[...,1],a[...,2]
lum=(r+g+b)/3; sat=a.max(-1)-a.min(-1)
m=(lum<125)&(sat<60)
lab,n=ndimage.label(m)
objs=ndimage.find_objects(lab)
sizes=ndimage.sum(m,lab,range(1,n+1))
pts=[]
for i,s in enumerate(objs):
    h=s[0].stop-s[0].start; w=s[1].stop-s[1].start
    if 3<=h<=10 and 3<=w<=10 and abs(h-w)<=3 and sizes[i]>=0.5*h*w:
        pts.append(((s[1].start+s[1].stop)/2,(s[0].start+s[0].stop)/2))
print(len(pts))
d=ImageDraw.Draw(im)
for x,y in pts: d.ellipse((x-6,y-6,x+6,y+6),outline=(255,0,0),width=3)
im.resize((1600,902)).save(sys.argv[2])
json.dump(pts,open(sys.argv[3],'w'))
