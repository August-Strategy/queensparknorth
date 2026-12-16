"""Draw the leaf sprig textures for the rebuilt trees: data/leaves/<name>.png.

Each texture is a 2 x 2 atlas (512 px) of four sprig variants, grey on transparent:
the map tints them with its palette, like the EZ-Tree leaf textures. Shapes follow
the species' leaf: red oak (pointed, bristle-tipped lobes), pin oak (deep C-shaped
sinuses), white oak (rounded lobes), European ash (european-ash) and butternut (pinnate compound).

    python3 -I tools/reftree/leaves.py data/leaves
"""
import sys, math, pathlib
import numpy as np
from PIL import Image, ImageDraw

SS = 4            # supersampling
CELL = 256


def outline(kind, n=160, rng=None):
    """Half-outline of one leaf along its midrib, t from base (0) to tip (1); returns (t, w) arrays per side."""
    t = np.linspace(0, 1, n)
    if kind in ('red-oak', 'pin-oak', 'white-oak'):
        lobes = {'red-oak': 4, 'pin-oak': 3, 'white-oak': 4}[kind]
        env = np.sin(np.pi * np.clip(t, 0, 1) ** .85) ** .8 * (1 - .25 * t)
        ph = (t - .12) / .82
        on = (ph > 0) & (ph < 1)
        x = np.where(on, ph * lobes, 0)
        if kind == 'white-oak':
            lobe = .5 - .5 * np.cos(2 * np.pi * x)            # round lobes
            depth = .55
            prof = 1 - depth * (1 - lobe ** .6)
        else:
            lobe = np.abs(np.sin(np.pi * x))                  # pointed lobes
            depth = .62 if kind == 'red-oak' else .82
            prof = 1 - depth * (1 - lobe ** (3.2 if kind == 'red-oak' else 4.5))
        prof = np.where(on, prof, 1)
        w = .42 * env * prof
        w[t > .94] *= np.linspace(1, .2, (t > .94).sum())
        return t, w, w
    # leaflet (lanceolate, finely toothed)
    env = np.sin(np.pi * t ** .7) ** 1.1
    teeth = 1 - .05 * (np.abs(np.sin(t * np.pi * 14)) ** 4)
    w = .17 * env * teeth
    return t, w, w


def leaf_poly(kind, L, cx, cy, ang, rng):
    t, wl, wr = outline(kind, rng=rng)
    asym = rng.uniform(.92, 1.08)
    pts = []
    ca, sa = math.cos(ang), math.sin(ang)
    for tt, w in zip(t, wl * asym):
        x, y = tt * L, w * L
        pts.append((cx + x * ca - y * sa, cy + x * sa + y * ca))
    for tt, w in zip(t[::-1], wr[::-1]):
        x, y = tt * L, -w * L
        pts.append((cx + x * ca - y * sa, cy + x * sa + y * ca))
    return pts


def draw_leaf(img, al, kind, L, cx, cy, ang, tone, rng):
    d, da = ImageDraw.Draw(img), ImageDraw.Draw(al)
    poly = leaf_poly(kind, L, cx, cy, ang, rng)
    d.polygon(poly, fill=int(tone))
    da.polygon(poly, fill=255)
    # one half a touch darker (fold), midrib and veins
    ca, sa = math.cos(ang), math.sin(ang)
    half = [(cx, cy)] + poly[len(poly) // 2:] + [(cx, cy)]
    d.polygon(half, fill=int(tone - 14))
    tip = (cx + L * ca, cy + L * sa)
    d.line([(cx, cy), tip], fill=int(tone + 18), width=max(1, int(L * .018)))
    nv = 6 if 'oak' in kind else 9
    for k in range(1, nv):
        f = k / nv
        bx, by = cx + f * L * ca, cy + f * L * sa
        for s in (1, -1):
            va = ang + s * (.75 if 'oak' in kind else .9)
            vl = L * (.26 if 'oak' in kind else .12) * math.sin(math.pi * min(f + .1, 1))
            d.line([(bx, by), (bx + vl * math.cos(va), by + vl * math.sin(va))], fill=int(tone + 9), width=max(1, int(L * .008)))


def stem(img, al, pts, wdt, tone=150):
    d, da = ImageDraw.Draw(img), ImageDraw.Draw(al)
    d.line(pts, fill=tone, width=wdt, joint='curve')
    da.line(pts, fill=255, width=wdt, joint='curve')


def sprig(kind, rng):
    S = CELL * SS
    img = Image.new('L', (S, S), 0)
    al = Image.new('L', (S, S), 0)
    base = (S * .5, S * .97)
    if 'oak' in kind:
        # twig rising to a whorl of leaves at its tip (oaks cluster leaves at the shoot end)
        tip = (S * rng.uniform(.44, .56), S * .58)
        stem(img, al, [base, tip], int(S * .014))
        n = rng.integers(5, 8)
        L0 = S * {'red-oak': .44, 'pin-oak': .36, 'white-oak': .42}[kind]
        angs = sorted(-math.pi / 2 + rng.uniform(-1.5, 1.5, n))
        for a in angs:
            L = L0 * rng.uniform(.7, 1.0)
            tone = rng.uniform(196, 236)
            draw_leaf(img, al, kind, L, tip[0], tip[1], a, tone, rng)
        # a couple of lower leaves on the twig
        for f in (.35, .6):
            p = (base[0] + (tip[0] - base[0]) * f, base[1] + (tip[1] - base[1]) * f)
            a = -math.pi / 2 + rng.choice([-1, 1]) * rng.uniform(.9, 1.4)
            draw_leaf(img, al, kind, L0 * .55, p[0], p[1], a, rng.uniform(190, 225), rng)
    else:
        # one pinnate leaf: rachis with opposite (ash) or many (butternut) leaflets
        pairs, Lf = (5, .26) if kind == 'european-ash' else (7, .27)
        a0 = -math.pi / 2 + rng.uniform(-.25, .25)
        curve = rng.uniform(-.25, .25)
        length = S * .86
        pts = []
        for k in range(30):
            f = k / 29
            a = a0 + curve * f
            pts.append((base[0] + math.cos(a) * length * f, base[1] + math.sin(a) * length * f))
        stem(img, al, pts, int(S * .01), tone=175)
        for k in range(pairs):
            f = .18 + .8 * k / pairs
            i = int(f * 29)
            p, a = pts[i], a0 + curve * f
            L = S * Lf * (1 - .25 * abs(f - .55)) * rng.uniform(.9, 1.05)
            for s in (1, -1):
                draw_leaf(img, al, kind, L, p[0], p[1], a + s * rng.uniform(1.0, 1.25), rng.uniform(196, 234), rng)
        draw_leaf(img, al, kind, S * Lf * 1.05, pts[-1][0], pts[-1][1], a0 + curve, rng.uniform(200, 232), rng)
    rgba = Image.merge('RGBA', (img, img, img, al)).resize((CELL, CELL), Image.LANCZOS)
    return rgba


def main():
    out = pathlib.Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    for i, kind in enumerate(['red-oak', 'pin-oak', 'white-oak', 'european-ash', 'butternut']):
        rng = np.random.default_rng(100 + i)
        atlas = Image.new('RGBA', (CELL * 2, CELL * 2), (0, 0, 0, 0))
        for c in range(4):
            atlas.paste(sprig(kind, rng), ((c % 2) * CELL, (c // 2) * CELL))
        # bleed colour into transparent pixels so mipmaps don't darken edges
        a = np.array(atlas)
        rgb = a[..., :3].astype(float); m = a[..., 3] > 0
        mean = rgb[m].mean(0)
        a[..., :3][~m] = mean.astype(np.uint8)
        Image.fromarray(a).convert('LA').save(out / f'{kind}.png', optimize=True)
        print(kind, 'mean', mean.round())


if __name__ == '__main__':
    main()
