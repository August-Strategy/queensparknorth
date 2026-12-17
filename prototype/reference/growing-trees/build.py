import numpy as np, sys, os, json
from PIL import Image
from scipy import ndimage
from skimage.graph import MCP_Geometric
src, out = sys.argv[1], sys.argv[2]
names = ['t139-red-oak','t314-red-oak','t51-white-oak','t286-white-oak','t269-pin-oak','t175-european-ash','t276-butternut']
meta = {}
for n in names:
    im = Image.open(f'{src}/{n}.webp').convert('RGBA')
    # tree image for the page
    big = im.copy(); big.thumbnail((1280,1280), Image.LANCZOS)
    big.save(f'{out}/{n}.webp', 'WEBP', quality=80, method=4)
    # growth field
    sm = im.copy(); sm.thumbnail((512,512), Image.LANCZOS)
    a = np.asarray(sm.getchannel('A')).astype(np.float32)/255
    mask = ndimage.binary_dilation(a > 0.06, iterations=1)
    h, w = mask.shape
    rows = np.where(mask.any(1))[0]; bottom = rows.max()
    seeds = [(y, x) for y in range(bottom-3, bottom+1) for x in np.where(mask[y])[0]]
    cost = np.where(mask, 1.0, 40.0)
    m = MCP_Geometric(cost)
    d, _ = m.find_costs(seeds)
    d = d.astype(np.float64)
    hi = np.percentile(d[mask], 99.5)
    g = np.clip(d / hi, 0, 1)
    g[~mask] = np.clip(g[~mask], 0, 1)
    # soften so the front has no pixel stairs
    g = ndimage.gaussian_filter(g, 0.8)
    v = (g * 65535).astype(np.uint32)
    rgb = np.zeros((h, w, 3), np.uint8)
    rgb[...,0] = v >> 8; rgb[...,1] = v & 255
    Image.fromarray(rgb).save(f'{out}/{n}-grow.png')
    meta[n] = {'w': big.width, 'h': big.height}
    print(n, big.size, sm.size, round(float(hi),1))
json.dump(meta, open(f'{out}/meta.json','w'))
