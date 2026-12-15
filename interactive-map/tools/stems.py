import json,sys,numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
im=Image.open('/tmp/deck/tpz.png'); a=np.asarray(im).astype(int)
r,g,b=a[...,0],a[...,1],a[...,2]
m=(r>190)&(r-g>55)&(b<160)
m=ndimage.binary_closing(ndimage.binary_dilation(m),iterations=1)
lab,n=ndimage.label(m)
out=[]
for i,s in enumerate(ndimage.find_objects(lab)):
    h=s[0].stop-s[0].start; w=s[1].stop-s[1].start
    area=(lab[s]==i+1).sum()
    if area<3: continue
    if max(h,w)>40: continue
    cy,cx=ndimage.center_of_mass(lab==i+1) if False else ((s[0].start+s[0].stop)/2,(s[1].start+s[1].stop)/2)
    out.append([cx,cy,max(h,w),int(area)])
print(len(out))
d=ImageDraw.Draw(im)
for x,y,sz,ar in out: d.ellipse((x-sz/2-2,y-sz/2-2,x+sz/2+2,y+sz/2+2),outline=(0,0,255))
im.save('/tmp/deck/stems.png'); json.dump(out,open('/tmp/deck/stems.json','w'))
import collections; print(collections.Counter(int(o[2]) for o in out).most_common(20))
# merge close
out.sort(key=lambda o:-o[2]); keep=[]
for o in out:
    if all((o[0]-k[0])**2+(o[1]-k[1])**2>(max(4,k[2]/2))**2 for k in keep): keep.append(o)
print('merged',len(keep)); json.dump(keep,open('/tmp/deck/stems.json','w'))
im2=Image.open('/tmp/deck/tpz.png'); d=ImageDraw.Draw(im2)
for x,y,sz,ar in keep: d.ellipse((x-sz/2-2,y-sz/2-2,x+sz/2+2,y+sz/2+2),outline=(0,0,255))
im2.crop((250,350,550,650)).resize((900,900),Image.NEAREST).save('/tmp/deck/stz.png')
im2.save('/tmp/deck/stems.png')
