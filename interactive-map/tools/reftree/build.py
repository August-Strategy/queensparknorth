"""Rebuild one tree from a client reference elevation (a point-cloud scan of a tagged tree).

The reference is a single front elevation, white background, winter (no leaves).
What we take from it:
  1. The scaffold: trunk and limbs, traced as a skeleton of the light-grey limb fill,
     with each limb's radius measured from the image.
  2. The twig cloud: every dark pixel of the crown, used as attraction points for
     space colonisation, so fine branches grow where the scan has them.
Depth is not in the image. Each limb off the trunk is swung around the trunk by an
angle (seeded, alternating front and back) and carries its twig cloud with it, so the
front view keeps the reference's silhouette and the tree reads round from any side.
Leaves (summer) are cards of the species' leaf sprigs at the twig ends, with a baked
crown-shading value per vertex.

    python3 -I tools/reftree/build.py <reference.jpg> <spec-key> <out.npz>

Writes an .npz consumed by pack.py. Units: image pixels, y up, root at the origin.
"""
import sys, json, math, pathlib
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
from scipy.spatial import cKDTree
from skimage.morphology import closing, opening, disk, skeletonize, remove_small_holes

HERE = pathlib.Path(__file__).resolve().parent
SPECS = json.load(open(HERE / 'specs.json'))


def load(path, crop):
    a = np.array(Image.open(path).convert('L'))[:crop]
    m = closing(a < 240, disk(1))                     # anything that is tree
    L = closing((a > 135) & (a < 242), disk(1))       # light limb fill
    L = opening(L, disk(1)) & m
    L = remove_small_holes(L, 24) & m
    return a, m, L


def skeleton_tree(m, L, sp):
    # skeleton of the whole tree (connected through the twigs), radii from the limb fill only:
    # where the light limb fill breaks for a few pixels the path still connects
    M = m | L
    lab, n = ndi.label(M)
    rows = np.nonzero((L.sum(1) >= 15))[0]
    yb0 = rows.max()
    base_lab = np.bincount(lab[yb0 - 30:yb0][L[yb0 - 30:yb0]]).argmax()
    M = lab == base_lab
    sk = skeletonize(M)
    dt = ndi.distance_transform_edt(L)
    ys, xs = np.nonzero(sk)
    # root: bottom of the trunk
    yb = min(ys.max(), yb0)
    lowL = np.nonzero(L[yb - 25:yb - 8])
    rx = lowL[1].mean()
    idx = -np.ones(sk.shape, np.int64)
    idx[ys, xs] = np.arange(len(ys))
    rows, cols, w = [], [], []
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            if dy == 0 and dx == 0:
                continue
            y2, x2 = ys + dy, xs + dx
            ok = (y2 >= 0) & (x2 >= 0) & (y2 < sk.shape[0]) & (x2 < sk.shape[1])
            j = np.full(len(ys), -1)
            j[ok] = idx[y2[ok], x2[ok]]
            g = j >= 0
            r = np.maximum(dt[ys[g], xs[g]], .3)
            rows.append(np.nonzero(g)[0]); cols.append(j[g]); w.append(math.hypot(dx, dy) / r ** 1.5)
    G = coo_matrix((np.concatenate(w), (np.concatenate(rows), np.concatenate(cols))), shape=(len(ys), len(ys))).tocsr()
    root = int(np.argmin((ys - yb) ** 2 * 4 + (xs - rx) ** 2))
    dist, pred = dijkstra(G, indices=root, return_predecessors=True)
    reach = np.isfinite(dist)
    order = np.argsort(dist)
    order = order[reach[order]]
    parent = pred.copy(); parent[root] = -1
    # downstream length (px) per node
    down = np.zeros(len(ys))
    for n in order[::-1]:
        p = parent[n]
        if p >= 0:
            step = math.hypot(xs[n] - xs[p], ys[n] - ys[p])
            down[p] = max(down[p], down[n] + step)
    kids = [[] for _ in ys]
    for n in order:
        if parent[n] >= 0:
            kids[parent[n]].append(n)
    # radius by the pipe model: area grows with the skeleton length it carries,
    # calibrated so the trunk matches its measured width, and never wider than the scan
    cnt = np.ones(len(ys))
    for n in order[::-1]:
        if parent[n] >= 0:
            cnt[parent[n]] += cnt[n]
    dtm = ndi.distance_transform_edt(closing(M, disk(2)))
    yy = int(yb - .06 * (yb - ys.min()))
    row = np.nonzero(M[yy])[0]
    row = row[np.abs(row - rx) < 200]
    r_trunk = (row.max() - row.min()) / 2 if len(row) else 30
    r = r_trunk * (cnt / cnt[root]) ** sp['pipe_k']
    r = np.minimum(r, dtm[ys, xs] * 1.15 + .5)
    # smooth radius along each node's ancestors (median of 9)
    rs = r.copy()
    for n in order:
        chain, p = [r[n]], parent[n]
        k = 0
        while p >= 0 and k < 4:
            chain.append(r[p]); p = parent[p]; k += 1
        rs[n] = np.median(chain)
    # walk: keep the main child always, side children only if long and thick enough
    keep = np.zeros(len(ys), bool); keep[root] = True
    rout = np.zeros(len(ys))
    rout[root] = max(r[root], rs[root])
    stack = [root]
    spur, rcut = sp['spur'], sp['rcut']
    while stack:
        n = stack.pop()
        ch = kids[n]
        if not ch:
            continue
        main = max(ch, key=lambda c: down[c] + 3 * rs[c])
        for c in ch:
            rc = min(rs[c], rout[n] * 1.01)
            if c != main and (down[c] < spur or rc < rcut):
                continue
            if rc < rcut * .8:
                continue
            keep[c] = True; rout[c] = rc; stack.append(c)
    return dict(xs=xs, ys=ys, parent=parent, kids=kids, keep=keep, r=rout, root=root, order=order, down=down)


def resample(S, step):
    """Collapse kept skeleton pixels into nodes about `step` px apart (junctions and tips kept)."""
    xs, ys, parent, kids, keep, r = S['xs'], S['ys'], S['parent'], S['kids'], S['keep'], S['r']
    root = S['root']
    yb = ys[root]
    P, R, PAR = [], [], []
    stack = [(root, -1, 0.0)]
    while stack:
        n, pnode, acc = stack.pop()
        ch = [c for c in kids[n] if keep[c]]
        is_j = len(ch) != 1
        if pnode < 0 or is_j or acc >= step:
            P.append((xs[n] - xs[root], yb - ys[n])); R.append(r[n]); PAR.append(pnode)
            me = len(P) - 1; acc = 0.0
        else:
            me = pnode
        for c in ch:
            stack.append((c, me, acc + math.hypot(xs[c] - xs[n], ys[c] - ys[n])))
    return np.array(P, float), np.array(R, float), np.array(PAR, int)


def lift(P2, R, PAR, sp, rng):
    """Give the planar scaffold depth. Each limb leaving the trunk keeps its profile (reach and
    height, as traced) but is turned to its own azimuth: the two biggest stay near the image
    plane, so the front view keeps the reference's character; the rest spread around the trunk
    by the golden angle. Sub-limbs turn a little more, so every fan opens in 3D."""
    n = len(P2)
    kids = [[] for _ in range(n)]
    for i in range(1, n):
        kids[PAR[i]].append(i)
    size = np.ones(n)
    for i in range(n - 1, 0, -1):
        size[PAR[i]] += size[i] * (1 + R[i] / 20)
    alpha = np.zeros(n); gen = np.zeros(n, int)
    P3 = np.zeros((n, 3))
    # first pass: find limbs off the main stem and rank them
    order = [0]; k = 0; main_of = {}
    while k < len(order):
        i = order[k]; k += 1
        ch = sorted(kids[i], key=lambda c: -size[c])
        for j, c in enumerate(ch):
            main_of[c] = (j == 0 and R[c] >= R[i] * .5)
            gen[c] = gen[i] + (0 if main_of[c] else 1)
            order.append(c)
    first = [c for c in order if gen[c] == 1 and gen[PAR[c]] == 0]
    ranked = sorted(first, key=lambda c: -size[c])
    golden = math.radians(137.5)
    turn = {}
    for r_, c in enumerate(ranked):
        if r_ < sp['keep_plane']:
            turn[c] = math.radians(rng.uniform(-18, 18))
        else:
            turn[c] = (r_ * golden + rng.uniform(-.3, .3)) % (2 * math.pi)
    for i in order[1:]:
        p = PAR[i]
        if i in turn:
            alpha[i] = alpha[p] + turn[i]
        elif main_of[i]:
            alpha[i] = alpha[p] + rng.normal(0, math.radians(2))
        else:
            alpha[i] = alpha[p] + rng.choice([-1, 1]) * math.radians(rng.uniform(*sp['swing2']))
        dx, dy = P2[i] - P2[p]
        P3[i] = P3[p] + (dx * math.cos(alpha[i]), dy, -dx * math.sin(alpha[i]))
    return P3, alpha, kids


def colonise(m, L, P2, P3, R, PAR, psi, sp, rng, yb, rootx):
    """Grow twigs from the scaffold toward the scan's twig cloud (space colonisation, in 3D)."""
    ys, xs = np.nonzero(m)
    px = np.stack([xs - rootx, yb - ys], 1).astype(float)
    # drop pixels on kept limbs
    tr2 = cKDTree(P2)
    d, nn = tr2.query(px)
    on_limb = d < R[nn] + 2.5
    cand = np.nonzero(~on_limb)[0]
    N = min(sp['attractors'], len(cand))
    pick = rng.choice(cand, N, replace=False)
    A2 = px[pick]; a_n = nn[pick]
    off = A2 - P2[a_n]
    ang = psi[a_n] + rng.normal(0, math.radians(sp['cloud_swing']), N)
    dist = np.hypot(off[:, 0], off[:, 1])
    A3 = P3[a_n] + np.stack([off[:, 0] * np.cos(ang), off[:, 1], -off[:, 0] * np.sin(ang)], 1)
    A3[:, 2] += rng.normal(0, 1, N) * (sp['depth_jitter'] * dist + 4)
    # grow
    nodes = [p for p in P3]; par = list(PAR); rad = list(R); src = list(np.arange(len(P3)))
    can_grow = R < sp['grow_r']
    alive = np.ones(N, bool)
    Di, Dk, D = sp['di'], sp['dk'], sp['step']
    grow_mask = list(can_grow)
    for it in range(sp['iters']):
        Pn = np.array(nodes)
        ok_idx = np.nonzero(np.array(grow_mask))[0]
        if not len(ok_idx) or not alive.any():
            break
        tr = cKDTree(Pn[ok_idx])
        Aa = A3[alive]
        d, j = tr.query(Aa, distance_upper_bound=Di)
        hit = np.isfinite(d)
        if not hit.any():
            break
        tgt = ok_idx[j[hit]]
        v = Aa[hit] - Pn[tgt]
        v /= np.linalg.norm(v, axis=1, keepdims=True) + 1e-9
        acc = np.zeros((len(nodes), 3)); cnt = np.zeros(len(nodes))
        np.add.at(acc, tgt, v); np.add.at(cnt, tgt, 1)
        new = np.nonzero(cnt > 0)[0]
        for i in new:
            dvec = acc[i] / np.linalg.norm(acc[i])
            # a little upward pull and memory of the parent direction
            if par[i] >= 0:
                prev = Pn[i] - Pn[par[i]]; nr = np.linalg.norm(prev)
                if nr > 0:
                    dvec = dvec + sp['inertia'] * prev / nr
            dvec = dvec + np.array([0, sp['tropism'], 0])
            dvec /= np.linalg.norm(dvec)
            q = Pn[i] + D * dvec
            nodes.append(q); par.append(i); rad.append(0); grow_mask.append(True)
        # kill reached attractors
        tr_all = cKDTree(np.array(nodes))
        dd, _ = tr_all.query(A3[alive])
        idx_alive = np.nonzero(alive)[0]
        alive[idx_alive[dd < Dk]] = False
    return np.array(nodes), np.array(par), np.array(rad, float), len(P3)


def smooth(Pn, par, nscaf, iters):
    """Relax the grown twigs (not the traced scaffold) so they bend rather than kink."""
    P = Pn.copy(); n = len(P)
    main = -np.ones(n, int)
    for i in range(n - 1, 0, -1):
        if main[par[i]] < 0:
            main[par[i]] = i
    idx = np.arange(nscaf, n)
    has = main[idx] >= 0
    for _ in range(iters):
        Q = P.copy()
        i = idx[has]
        Q[i] = .5 * P[i] + .25 * (P[par[i]] + P[main[i]])
        P = Q
    return P


def round_out(bp, bn, lp, target):
    """Real crowns are roughly round from above. A scan is one elevation, so the rebuilt crown can
    come out longer one way than the other: stretch its narrow axis (measured on the leaves) about
    the trunk until the plan is at least `target` round. The trunk is left alone."""
    for _ in range(4):
        h = lp[:, [0, 2]]
        ev, vec = np.linalg.eigh(np.cov((h - h.mean(0)).T))
        ratio = math.sqrt(ev[0] / ev[1])
        if ratio >= target:
            break
        k, minor = target / ratio, vec[:, 0]
        y0 = np.percentile(lp[:, 1], 5)
        for P, N in ((bp, bn), (lp, None)):
            w = np.clip(P[:, 1] / y0, 0, 1)
            d = P[:, [0, 2]] @ minor
            P[:, [0, 2]] += np.outer(d * (k - 1) * w, minor)
            if N is not None:
                dn = N[:, [0, 2]] @ minor
                N[:, [0, 2]] += np.outer(dn * (1 / (1 + (k - 1) * w) - 1), minor)
                N /= np.linalg.norm(N, axis=1, keepdims=True)
    return bp, bn, lp


def pipe_radii(Pn, par, rad, nscaf, sp):
    n = len(Pn)
    kids = [[] for _ in range(n)]
    for i in range(1, n):
        kids[par[i]].append(i)
    r = np.zeros(n)
    tipdepth = np.zeros(n, int)
    e = sp['pipe']
    for i in range(n - 1, -1, -1):
        if not kids[i]:
            r[i] = sp['r_tip']; tipdepth[i] = 0
        else:
            r[i] = sum(r[c] ** e for c in kids[i]) ** (1 / e)
            tipdepth[i] = min(tipdepth[c] for c in kids[i]) + 1
    r[:nscaf] = np.maximum(r[:nscaf], rad[:nscaf])
    # never thicker than the parent
    for i in range(1, n):
        r[i] = min(r[i], r[par[i]])
    return r, kids, tipdepth


def tubes(Pn, par, r, kids, sp):
    """Generalised cylinders along paths; returns positions, normals, indices."""
    n = len(Pn)
    # path decomposition: continue into the thickest child
    pos, nor, idx = [], [], []
    starts = [(0, -1)]
    while starts:
        s, p0 = starts.pop()
        path = [p0] if p0 >= 0 else []
        i = s
        while True:
            path.append(i)
            ch = sorted(kids[i], key=lambda c: -r[c])
            if not ch:
                break
            for c in ch[1:]:
                starts.append((c, i))
            i = ch[0]
        rmax = max(r[j] for j in path[1:] if True) if len(path) > 1 else r[path[0]]
        if rmax < sp['r_mesh']:
            continue
        seg = 14 if rmax > 40 else 10 if rmax > 14 else 7 if rmax > 5 else 5 if rmax > 2 else 3
        pts = Pn[path]
        # parallel-transport frames
        T = np.gradient(pts, axis=0) if len(pts) > 2 else np.repeat((pts[-1] - pts[0])[None], len(pts), 0)
        T /= np.linalg.norm(T, axis=1, keepdims=True) + 1e-9
        a = np.array([1., 0, 0]) if abs(T[0, 0]) < .9 else np.array([0, 0, 1.])
        Nn = np.cross(T[0], a); Nn /= np.linalg.norm(Nn)
        base = len(pos)
        for k, j in enumerate(path):
            if k > 0:
                b = np.cross(T[k - 1], T[k]); bl = np.linalg.norm(b)
                if bl > 1e-6:
                    b /= bl; ang = math.acos(np.clip(np.dot(T[k - 1], T[k]), -1, 1))
                    Nn = Nn * math.cos(ang) + np.cross(b, Nn) * math.sin(ang) + b * np.dot(b, Nn) * (1 - math.cos(ang))
            B = np.cross(T[k], Nn)
            rr = r[j] if k > 0 or p0 < 0 else min(r[j], r[path[1]] * 1.15)
            if k == len(path) - 1 and not kids[j]:
                rr *= .5
            for q in range(seg):
                t = 2 * math.pi * q / seg
                dvec = Nn * math.cos(t) + B * math.sin(t)
                pos.append(pts[k] + rr * dvec); nor.append(dvec)
        for k in range(len(path) - 1):
            for q in range(seg):
                a0 = base + k * seg + q; a1 = base + k * seg + (q + 1) % seg
                b0 = a0 + seg; b1 = a1 + seg
                idx += [a0, b0, a1, a1, b0, b1]
    return np.array(pos), np.array(nor), np.array(idx, np.int64)


def leaves(Pn, par, r, kids, tipdepth, sp, rng):
    n = len(Pn)
    cand = np.nonzero((tipdepth <= sp['leaf_depth']) & (r < sp['leaf_rmax']))[0]
    cand = cand[cand > 0]
    Nc = min(len(cand), sp['cards'])
    pick = rng.choice(cand, Nc, replace=False)
    H = Pn[:, 1].max()
    size = sp['card'] * H
    pos, uv, col, idx = [], [], [], []
    C = Pn[pick]
    cen = np.array([np.median(C[:, 0]), np.percentile(C[:, 1], 50), np.median(C[:, 2])])
    ext = np.maximum(np.percentile(np.abs(C - cen), 95, axis=0), 1)
    for k, i in enumerate(pick):
        p = Pn[i]
        if par[i] >= 0:
            dirv = Pn[i] - Pn[par[i]]; dirv /= np.linalg.norm(dirv) + 1e-9
        else:
            dirv = np.array([0, 1., 0])
        out = (p - cen) / ext; out[1] *= .6
        nrm = np.array([0, 1., 0]) * sp['leaf_up'] + out * .6 + rng.normal(0, .55, 3)
        nrm /= np.linalg.norm(nrm)
        u = dirv - nrm * np.dot(dirv, nrm)
        if np.linalg.norm(u) < 1e-3:
            u = np.cross(nrm, [1, 0, 0])
        u /= np.linalg.norm(u)
        v = np.cross(nrm, u)
        s = size * rng.uniform(.75, 1.2)
        c = p + dirv * s * .35
        cell = rng.integers(0, 4); cu, cv = (cell % 2) * .5, (cell // 2) * .5
        b = len(pos)
        for du, dv, tu, tv in ((-.5, -.15, 0, 0), (.5, -.15, 1, 0), (.5, .85, 1, 1), (-.5, .85, 0, 1)):
            pos.append(c + v * du * s + u * dv * s)
            uv.append((cu + tu * .5, cv + tv * .5))
        e = np.linalg.norm(((p - cen) / ext) * [1, .8, 1])
        topv = np.clip((p[1] - cen[1]) / ext[1], -1, 1)
        shade = np.clip(.6 + .34 * np.clip((e - .25) / .8, 0, 1) + .1 * topv + rng.normal(0, .04), .5, 1)
        col += [shade] * 4
        idx += [b, b + 1, b + 2, b, b + 2, b + 3]
    return np.array(pos), np.array(uv), np.array(col), np.array(idx, np.int64)


def main():
    path, key, out = sys.argv[1], sys.argv[2], sys.argv[3]
    sp = SPECS['defaults'] | SPECS['trees'][key]
    rng = np.random.default_rng(sp['seed'])
    a, m, L = load(path, sp.get('crop', 1525))
    S = skeleton_tree(m, L, sp)
    yb = S['ys'][S['root']]; rootx = S['xs'][S['root']]
    m[yb - 2:] = False
    P2, R, PAR = resample(S, sp['resample'])
    P3, psi, _ = lift(P2, R, PAR, sp, rng)
    Pn, par, rad, nscaf = colonise(m, L, P2, P3, R, PAR, psi, sp, rng, yb, rootx)
    Pn = smooth(Pn, par, nscaf, sp['smooth'])
    r, kids, tipdepth = pipe_radii(Pn, par, rad, nscaf, sp)
    # wood budget: raise the smallest drawn radius until the mesh fits
    for _ in range(12):
        bp, bn, bi = tubes(Pn, par, r, kids, sp)
        if len(bp) <= sp['wood_verts']:
            break
        sp['r_mesh'] *= 1.18
    lp, luv, lc, li = leaves(Pn, par, r, kids, tipdepth, sp, rng)
    bp, bn, lp = round_out(bp, bn, lp, sp['round'])
    np.savez_compressed(out, bp=bp, bn=bn, bi=bi, lp=lp, luv=luv, lc=lc, li=li, nodes=Pn, par=par, r=r, nscaf=nscaf)
    h = lp[:, [0, 2]] - lp[:, [0, 2]].mean(0); ev = np.linalg.eigvalsh(np.cov(h.T))
    print(key, 'round %.2f' % math.sqrt(ev[0] / ev[1]), 'r_mesh', round(sp['r_mesh'], 2), 'scaffold', nscaf, 'nodes', len(Pn), 'wood v', len(bp), 't', len(bi) // 3, 'cards', len(lp) // 4)


if __name__ == '__main__':
    main()
