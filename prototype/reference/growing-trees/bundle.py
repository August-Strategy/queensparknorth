import base64, json, sys
out = sys.argv[1]
font = base64.b64encode(open('/mnt/project-files/fonts/haskoy/webfonts/Haskoy[wght].woff2','rb').read()).decode()
meta = json.load(open('/tmp/gt/out/meta.json'))
rows = [('t139-red-oak','Red oak','Quercus rubra','T139',.989),('t314-red-oak','Red oak','Quercus rubra','T314',.98),
 ('t51-white-oak','White oak','Quercus alba','T51',.996),('t286-white-oak','White oak','Quercus alba','T286',.994),
 ('t269-pin-oak','Pin oak','Quercus palustris','T269',1.0),('t175-european-ash','European ash','Fraxinus excelsior','T175',.956),
 ('t276-butternut','Butternut','Juglans cinerea','T276',.981)]
b64 = lambda p: base64.b64encode(open(p,'rb').read()).decode()
trunk={'t139-red-oak':.5072,'t314-red-oak':.5623,'t51-white-oak':.4766,'t286-white-oak':.5047,'t269-pin-oak':.4613,'t175-european-ash':.5140,'t276-butternut':.4119}
trees = [{'trunk':trunk[n],'species':s,'botanical':b,'tag':t,'rel':r,'aspect':round(meta[n]['w']/meta[n]['h'],4),
  'src':'data:image/webp;base64,'+b64(f'/tmp/gt/out/{n}.webp'),'growSrc':'data:image/png;base64,'+b64(f'/tmp/gt/out/{n}-grow.png')} for n,s,b,t,r in rows]
html = open('/tmp/gt/tools/template.html').read().replace('__FONT__', font).replace('__TREES__', json.dumps(trees))
open(out,'w').write(html); print(len(html)/1e6,'MB')
