// @ts-nocheck
// Brick and terracotta: the 3D material study from prototype/reference/material-scenes/brick-terracotta.html,
// generated from it as it stands (noise, procedural textures and geometry unchanged). The
// renderer, camera, lights and motion live in ../material-stage.ts; build() returns the model and
// how the original file lit and framed it. Re-run the generator rather than editing by hand.
import * as THREE from 'three'

/* ---------------------------------------------------------------- noise */
function rng(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// Tileable 2D value-noise fBm on an S×S texture. px/py set the base cell count per axis
// (a larger py than px gives streaks running along the brick).
function fbm(S, px, py, oct, seed, gain = 0.5) {
  const out = new Float32Array(S * S);
  let amp = 1, norm = 0;
  for (let o = 0; o < oct; o++) {
    const gx = px << o, gy = py << o, r = rng(seed + o * 977);
    const g = new Float32Array(gx * gy);
    for (let i = 0; i < g.length; i++) g[i] = r() * 2 - 1;
    for (let y = 0; y < S; y++) {
      const fy = (y / S) * gy, yi = Math.floor(fy), ty = fy - yi, v = ty * ty * (3 - 2 * ty);
      const y0 = (yi % gy) * gx, y1 = ((yi + 1) % gy) * gx;
      for (let x = 0; x < S; x++) {
        const fx = (x / S) * gx, xi = Math.floor(fx), tx = fx - xi, u = tx * tx * (3 - 2 * tx);
        const x0 = xi % gx, x1 = (xi + 1) % gx;
        const a = g[y0 + x0], b = g[y0 + x1], c = g[y1 + x0], d = g[y1 + x1];
        const ab = a + (b - a) * u, cd = c + (d - c) * u;
        out[y * S + x] += amp * (ab + (cd - ab) * v);
      }
    }
    norm += amp; amp *= gain;
  }
  for (let i = 0; i < out.length; i++) out[i] /= norm;
  return out;
}

// 3D value noise for the geometry (chipped arrises, surface undulation)
function h3(x, y, z, s) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1103515245) ^ Math.imul(s, 2654435761);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function n3(x, y, z, s) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const f = (t) => t * t * (3 - 2 * t);
  const u = f(x - xi), v = f(y - yi), w = f(z - zi);
  const L = (a, b, t) => a + (b - a) * t;
  return L(
    L(L(h3(xi, yi, zi, s), h3(xi + 1, yi, zi, s), u), L(h3(xi, yi + 1, zi, s), h3(xi + 1, yi + 1, zi, s), u), v),
    L(L(h3(xi, yi, zi + 1, s), h3(xi + 1, yi, zi + 1, s), u), L(h3(xi, yi + 1, zi + 1, s), h3(xi + 1, yi + 1, zi + 1, s), u), v),
    w);
}
const f3 = (x, y, z, s, oct = 3) => { let a = 0, m = 1, n = 0; for (let o = 0; o < oct; o++) { a += m * n3(x * (1 << o), y * (1 << o), z * (1 << o), s + o); n += m; m *= 0.5; } return a / n; };

/* ------------------------------------------------------------- textures */
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

// Pits: dark, recessed, mostly small with a long tail of larger voids
function pits(S, H, A, { n, rmin, rmax, depth, dark, col, seed, stretch = 1, skew = 3 }) {
  const r = rng(seed);
  for (let k = 0; k < n; k++) {
    const cx = Math.floor(r() * S), cy = Math.floor(r() * S);
    const rad = rmin * Math.pow(rmax / rmin, Math.pow(r(), skew));
    const ax = rad * (0.75 + 0.6 * r()) * stretch, ay = rad * (0.7 + 0.45 * r());
    const dd = depth * (0.5 + 0.8 * r()) * Math.min(1, rad / 3);
    const R = Math.ceil(Math.max(ax, ay)) + 1;
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
      const e = (dx * dx) / (ax * ax) + (dy * dy) / (ay * ay);
      if (e >= 1) continue;
      const x = (cx + dx + S) % S, y = (cy + dy + S) % S, i = y * S + x;
      const w = Math.min(1, (1 - e) * 2.6); // steep walls so the rims catch light
      H[i] -= dd * w;
      const m = Math.min(1, w * 2.2) * dark;
      A[i * 3] += (col[0] - A[i * 3]) * m; A[i * 3 + 1] += (col[1] - A[i * 3 + 1]) * m; A[i * 3 + 2] += (col[2] - A[i * 3 + 2]) * m;
    }
  }
}
// Flecks: tiny grains of a different colour sitting in the surface
function flecks(S, A, H, { n, rmax, col, a, seed, lift = 0 }) {
  const r = rng(seed);
  for (let k = 0; k < n; k++) {
    const cx = Math.floor(r() * S), cy = Math.floor(r() * S), rad = 0.6 + r() * rmax, R = Math.ceil(rad);
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
      const d = Math.hypot(dx, dy) / rad; if (d >= 1) continue;
      const i = ((cy + dy + S) % S) * S + ((cx + dx + S) % S), m = (1 - d * d) * a;
      A[i * 3] += (col[0] - A[i * 3]) * m; A[i * 3 + 1] += (col[1] - A[i * 3 + 1]) * m; A[i * 3 + 2] += (col[2] - A[i * 3 + 2]) * m;
      if (H) H[i] += lift * (1 - d * d);
    }
  }
}
// Fissures: short tears that wander mostly along the drag direction of the die
function cracks(S, H, A, { n, lmin, lmax, wmax, depth, dark, col, seed, wander = 0.35 }) {
  const r = rng(seed);
  for (let k = 0; k < n; k++) {
    let x = r() * S, y = r() * S, a = (r() - 0.5) * 0.6 + (r() < 0.5 ? 0 : Math.PI);
    const len = lmin + (lmax - lmin) * r() * r(), w0 = 0.6 + r() * wmax;
    for (let s = 0; s < len; s++) {
      a += (r() - 0.5) * wander; x += Math.cos(a); y += Math.sin(a);
      const t = s / len, w = w0 * Math.sin(Math.PI * t) + 0.35, R = Math.ceil(w) + 1;
      for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
        const d = Math.hypot(dx + (x % 1), dy + (y % 1)) / w; if (d >= 1) continue;
        const i = ((Math.floor(y) + dy) % S + S) % S * S + ((Math.floor(x) + dx) % S + S) % S;
        const m = 1 - d * d;
        H[i] = Math.min(H[i], H[i] - depth * m * 0.5);
        const q = m * dark; A[i * 3] += (col[0] - A[i * 3]) * q; A[i * 3 + 1] += (col[1] - A[i * 3 + 1]) * q; A[i * 3 + 2] += (col[2] - A[i * 3 + 2]) * q;
      }
    }
  }
}
function toTex(S, fill, srgb) {
  const c = document.createElement('canvas'); c.width = c.height = S;
  const ctx = c.getContext('2d'), img = ctx.createImageData(S, S);
  fill(img.data);
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 8;
  return t;
}
const SAT = 0.78; // overall saturation, set against the reference (Gabriel asked for calmer colour)
function buildMaps(S, A, H, R, strength) {
  for (let i = 0; i < S * S; i++) {
    const r = A[i * 3], g = A[i * 3 + 1], b = A[i * 3 + 2], l = 0.299 * r + 0.587 * g + 0.114 * b;
    A[i * 3] = l + (r - l) * SAT; A[i * 3 + 1] = l + (g - l) * SAT; A[i * 3 + 2] = l + (b - l) * SAT;
  }
  const map = toTex(S, (d) => { for (let i = 0; i < S * S; i++) { d[i * 4] = A[i * 3]; d[i * 4 + 1] = A[i * 3 + 1]; d[i * 4 + 2] = A[i * 3 + 2]; d[i * 4 + 3] = 255; } }, true);
  const normalMap = toTex(S, (d) => {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const l = H[y * S + (x - 1 + S) % S], r = H[y * S + (x + 1) % S];
      const u = H[((y - 1 + S) % S) * S + x], b = H[((y + 1) % S) * S + x];
      let nx = -(r - l) * strength, ny = (b - u) * strength, nz = 1;
      const len = Math.hypot(nx, ny, nz); nx /= len; ny /= len; nz /= len;
      const i = (y * S + x) * 4;
      d[i] = (nx * 0.5 + 0.5) * 255; d[i + 1] = (ny * 0.5 + 0.5) * 255; d[i + 2] = (nz * 0.5 + 0.5) * 255; d[i + 3] = 255;
    }
  }, false);
  const roughnessMap = toTex(S, (d) => { for (let i = 0; i < S * S; i++) { const v = Math.min(255, Math.max(0, R[i] * 255)); d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = 255; } }, false);
  return { map, normalMap, roughnessMap };
}

// Texture covers TEX_UNITS scene units (one brick ~2.08 long), so pores keep a real scale
const S = 1024, TEX_UNITS = 2.2;

// 1. Smooth extruded terracotta: even orange, faint mottling, fine sand texture, odd lime flecks and nicks
function texTerracotta(seed) {
  const A = new Float32Array(S * S * 3), H = new Float32Array(S * S), R = new Float32Array(S * S);
  const lo = fbm(S, 3, 3, 5, seed), fine = fbm(S, 64, 64, 3, seed + 11), grain = fbm(S, 256, 256, 1, seed + 21);
  const base = hex('#c87451'), warm = hex('#cf825e'), deep = hex('#b46444');
  for (let i = 0; i < S * S; i++) {
    const m = lo[i];
    let c = m > 0 ? mix3(base, warm, Math.min(1, m * 2.2)) : mix3(base, deep, Math.min(1, -m * 2.2));
    const k = 1 + fine[i] * 0.04 + grain[i] * 0.03;
    A[i * 3] = c[0] * k; A[i * 3 + 1] = c[1] * k; A[i * 3 + 2] = c[2] * k;
    H[i] = fine[i] * 0.2 + grain[i] * 0.25 + lo[i] * 0.2;
    R[i] = 0.62 + fine[i] * 0.05;
  }
  pits(S, H, A, { n: 1100, rmin: 0.7, rmax: 5, depth: 2.2, dark: 0.6, col: hex('#6e3219'), seed: seed + 3, skew: 3.4 });
  cracks(S, H, A, { n: 22, lmin: 14, lmax: 70, wmax: 0.8, depth: 2.4, dark: 0.45, col: hex('#7a3a1e'), seed: seed + 7 });
  flecks(S, A, H, { n: 520, rmax: 1.4, col: hex('#ecc9a6'), a: 0.6, seed: seed + 5, lift: 0.2 });
  flecks(S, A, null, { n: 140, rmax: 1.6, col: hex('#5e2a17'), a: 0.6, seed: seed + 6 });
  return buildMaps(S, A, H, R, 3.0);
}

// 2. Porous wire-cut brick: purple-brown, heavily pitted, horizontal drag marks, pale lime grit
function texPorous(seed) {
  const A = new Float32Array(S * S * 3), H = new Float32Array(S * S), R = new Float32Array(S * S);
  const lo = fbm(S, 4, 4, 6, seed), drag = fbm(S, 2, 48, 4, seed + 7), fine = fbm(S, 96, 96, 3, seed + 13);
  const c1 = hex('#996557'), c2 = hex('#b07c6c'), c3 = hex('#82513f');
  for (let i = 0; i < S * S; i++) {
    const m = lo[i] + drag[i] * 0.35;
    let c = m > 0 ? mix3(c1, c2, Math.min(1, m * 1.8)) : mix3(c1, c3, Math.min(1, -m * 1.8));
    const k = 1 + fine[i] * 0.09;
    A[i * 3] = c[0] * k; A[i * 3 + 1] = c[1] * k; A[i * 3 + 2] = c[2] * k;
    H[i] = lo[i] * 0.8 + drag[i] * 0.9 + fine[i] * 0.6;
    R[i] = 0.9 + fine[i] * 0.06;
  }
  pits(S, H, A, { n: 9500, rmin: 0.8, rmax: 9, depth: 3.6, dark: 0.95, col: hex('#2a1712'), seed: seed + 1, stretch: 1.2, skew: 3.6 });
  pits(S, H, A, { n: 140, rmin: 4, rmax: 15, depth: 4.5, dark: 0.85, col: hex('#24140f'), seed: seed + 2, stretch: 1.5 });
  cracks(S, H, A, { n: 110, lmin: 20, lmax: 150, wmax: 2.2, depth: 4, dark: 0.85, col: hex('#2a1712'), seed: seed + 9 });
  flecks(S, A, H, { n: 1500, rmax: 1.5, col: hex('#d7b59c'), a: 0.55, seed: seed + 4, lift: 0.4 });
  flecks(S, A, null, { n: 900, rmax: 1.2, col: hex('#3c211a'), a: 0.5, seed: seed + 8 });
  return buildMaps(S, A, H, R, 3.6);
}

// 3. Buff cored brick: sandy yellow, fine pits, dark iron specks
function texBuff(seed) {
  const A = new Float32Array(S * S * 3), H = new Float32Array(S * S), R = new Float32Array(S * S);
  const lo = fbm(S, 4, 4, 5, seed), fine = fbm(S, 96, 96, 3, seed + 3), drag = fbm(S, 2, 40, 3, seed + 9);
  const c1 = hex('#d4b089'), c2 = hex('#e0c39d'), c3 = hex('#c29a70');
  for (let i = 0; i < S * S; i++) {
    const m = lo[i] + drag[i] * 0.2;
    let c = m > 0 ? mix3(c1, c2, Math.min(1, m * 2)) : mix3(c1, c3, Math.min(1, -m * 2));
    const k = 1 + fine[i] * 0.07;
    A[i * 3] = c[0] * k; A[i * 3 + 1] = c[1] * k; A[i * 3 + 2] = c[2] * k;
    H[i] = lo[i] * 0.5 + fine[i] * 0.7 + drag[i] * 0.4;
    R[i] = 0.88 + fine[i] * 0.05;
  }
  pits(S, H, A, { n: 3200, rmin: 0.7, rmax: 6.5, depth: 2.8, dark: 0.8, col: hex('#4e3320'), seed: seed + 1, skew: 3.4 });
  cracks(S, H, A, { n: 50, lmin: 16, lmax: 90, wmax: 1.4, depth: 3, dark: 0.7, col: hex('#5a3c26'), seed: seed + 11 });
  flecks(S, A, null, { n: 700, rmax: 1.2, col: hex('#6b4529'), a: 0.6, seed: seed + 2 });
  flecks(S, A, H, { n: 500, rmax: 1.3, col: hex('#efe0c8'), a: 0.5, seed: seed + 4, lift: 0.3 });
  return buildMaps(S, A, H, R, 3.2);
}

// 4. Mortar: lime-sand, sage cast
function texMortar(seed) {
  const A = new Float32Array(S * S * 3), H = new Float32Array(S * S), R = new Float32Array(S * S);
  const lo = fbm(S, 6, 6, 4, seed), grain = fbm(S, 192, 192, 2, seed + 5);
  const c = hex('#c0b38b');
  for (let i = 0; i < S * S; i++) {
    const k = 1 + lo[i] * 0.06 + grain[i] * 0.12;
    A[i * 3] = c[0] * k; A[i * 3 + 1] = c[1] * k; A[i * 3 + 2] = c[2] * k;
    H[i] = grain[i] + lo[i] * 0.3; R[i] = 0.96;
  }
  flecks(S, A, null, { n: 2500, rmax: 1, col: hex('#8d8462'), a: 0.5, seed: seed + 2 });
  return buildMaps(S, A, H, R, 1.6);
}

/* ------------------------------------------------------------- geometry */
// Box-projected UVs in scene units so every face shares the same grain scale
function boxUV(u, v, nx, ny, nz, off) {
  const ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz);
  let a, b;
  if (ax >= ay && ax >= az) { a = u.z; b = u.y; } else if (ay >= az) { a = u.x; b = u.z; } else { a = u.x; b = u.y; }
  v[0] = a / TEX_UNITS + off[0]; v[1] = b / TEX_UNITS + off[1];
}

// A brick: subdivided box, rounded arrises (separate radius for the top so the
// coping can be a bullnose), then chipped edges and a slightly uneven face.
function brickGeo(w, h, d, o) {
  const den = o.density ?? 48;
  const g = new THREE.BoxGeometry(w, h, d, Math.max(2, Math.round(w * den)), Math.max(2, Math.round(h * den)), Math.max(2, Math.round(d * den)));
  const P = g.attributes.position, N = g.attributes.normal, UV = g.attributes.uv;
  const hw = w / 2, hh = h / 2, hd = d / 2, rs = o.rs, bx = hw - rs, bz = hd - rs;
  const off = o.uvOff, tmp = [0, 0];
  for (let i = 0; i < P.count; i++) {
    let x = P.getX(i), y = P.getY(i), z = P.getZ(i);
    boxUV({ x, y, z }, tmp, N.getX(i), N.getY(i), N.getZ(i), off); UV.setXY(i, tmp[0], tmp[1]);
    // vertical arrises
    let qx = Math.abs(x) - bx, qz = Math.abs(z) - bz;
    if (qx > 0 && qz > 0) { const l = Math.hypot(qx, qz); x = Math.sign(x) * (bx + (qx / l) * rs); z = Math.sign(z) * (bz + (qz / l) * rs); }
    // top / bottom arrises (rounded-rect cross-section, circular profile)
    const rr = y > 0 ? o.rt : o.rb;
    qx = Math.abs(x) - bx; qz = Math.abs(z) - bz;
    const sd = Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - rs;
    const delta = -sd, ty = Math.abs(y) - (hh - rr);
    if (ty > 0 && delta < rr) {
      const s = rr - delta, l = Math.hypot(s, ty);
      if (l > rr) {
        const s2 = (s / l) * rr, t2 = (ty / l) * rr, move = (rr - s2) - delta;
        let gx, gz;
        if (qx > 0 && qz > 0) { const gl = Math.hypot(qx, qz); gx = Math.sign(x) * qx / gl; gz = Math.sign(z) * qz / gl; }
        else if (qx > qz) { gx = Math.sign(x); gz = 0; } else { gx = 0; gz = Math.sign(z); }
        x -= gx * move; z -= gz * move; y = Math.sign(y) * (hh - rr + t2);
      }
    }
    // chips and face undulation
    if (o.chip || o.bump) {
      const cr = o.chipReach ?? 0.12;
      const cx = Math.min(1, Math.max(0, (Math.abs(x) - (hw - cr)) / cr));
      const cy = Math.min(1, Math.max(0, (Math.abs(y) - (hh - cr)) / cr));
      const cz = Math.min(1, Math.max(0, (Math.abs(z) - (hd - cr)) / cr));
      const arr = [cx, cy, cz].sort((a, b) => b - a), edge = arr[1];
      const ix = Math.max(hw - 0.3, 0.01), iy = Math.max(hh - 0.3, 0.01), iz = Math.max(hd - 0.3, 0.01);
      let dx = x - Math.max(-ix, Math.min(ix, x)), dy = y - Math.max(-iy, Math.min(iy, y)), dz = z - Math.max(-iz, Math.min(iz, z));
      const dl = Math.hypot(dx, dy, dz) || 1; dx /= dl; dy /= dl; dz /= dl;
      let push = 0;
      if (o.chip && edge > 0) {
        const n = f3(x * o.chipFreq + o.seed, y * o.chipFreq, z * o.chipFreq, o.seed, 3);
        push += o.chip * sstep(o.chipTh ?? 0.52, (o.chipTh ?? 0.52) + 0.08, n) * Math.pow(edge, 0.6) * (0.8 + 0.4 * n3(x * 11, y * 11, z * 11, o.seed + 9));
      }
      if (o.bump) push += o.bump * (f3(x * 6, y * 6, z * 6, o.seed + 4, 3) - 0.5);
      x -= dx * push; y -= dy * push; z -= dz * push;
    }
    P.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  return g;
}

// Cored brick: rounded outline with three round cores, extruded through its width
function coredGeo(L, h, W, uvOff) {
  const rc = 0.035, bev = 0.03;
  const sh = new THREE.Shape(), hl = L / 2 - bev, hh = h / 2 - bev;
  sh.moveTo(-hl + rc, -hh); sh.lineTo(hl - rc, -hh); sh.quadraticCurveTo(hl, -hh, hl, -hh + rc);
  sh.lineTo(hl, hh - rc); sh.quadraticCurveTo(hl, hh, hl - rc, hh); sh.lineTo(-hl + rc, hh);
  sh.quadraticCurveTo(-hl, hh, -hl, hh - rc); sh.lineTo(-hl, -hh + rc); sh.quadraticCurveTo(-hl, -hh, -hl + rc, -hh);
  const holes = [-0.56, 0, 0.56], R = 0.15;
  for (const cx of holes) { const p = new THREE.Path(); p.absarc(cx, 0.01, R + bev, 0, Math.PI * 2, true); sh.holes.push(p); }
  const depth = W - 2 * bev;
  const g = new THREE.ExtrudeGeometry(sh, { depth, steps: 36, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 5, curveSegments: 48 });
  g.translate(0, 0, -depth / 2);
  // cores darken with depth (ambient occlusion baked into vertex colour)
  const P = g.attributes.position, col = new Float32Array(P.count * 3);
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i);
    // inside a core = away from the outer perimeter; darken with depth from the face
    let k = 1;
    if (Math.abs(x) < hl - 0.06 && Math.abs(y) < hh - 0.06) { const into = (W / 2) - Math.abs(z); k = 1 - 0.96 * Math.pow(sstep(0.01, 0.1, into), 0.6); }
    col[i * 3] = k; col[i * 3 + 1] = k * 0.97; col[i * 3 + 2] = k * 0.95;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.rotateY(Math.PI / 2);
  g.computeVertexNormals();
  const N = g.attributes.normal, UV = g.attributes.uv, tmp = [0, 0];
  for (let i = 0; i < P.count; i++) { boxUV({ x: P.getX(i), y: P.getY(i), z: P.getZ(i) }, tmp, N.getX(i), N.getY(i), N.getZ(i), uvOff); UV.setXY(i, tmp[0], tmp[1]); }
  return g;
}

const AZ = THREE.MathUtils.degToRad(41), EL = THREE.MathUtils.degToRad(31), FIT = 4.6

export function build() {
  // Stand-ins for the original scene's lights, so its own tweaks to them carry over
  const key = {position: new THREE.Vector3(-4.6, 12, 1.8), intensity: 6.6}
  const fill = {color: new THREE.Color(0xffe9d6), intensity: 0.07}
  const scene = {environmentIntensity: 0.2}
  // Materials (each brick gets its own texture seed so no two read the same)
  const mats = {};
  function mat(kind, seed) {
    const key = kind + seed;
    if (mats[key]) return mats[key];
    const maps = kind === 'terracotta' ? texTerracotta(seed) : kind === 'porous' ? texPorous(seed) : kind === 'buff' ? texBuff(seed) : texMortar(seed);
    const ns = { terracotta: 0.7, porous: 1.45, buff: 1.1, mortar: 0.7 }[kind];
    return (mats[key] = new THREE.MeshStandardMaterial({
      ...maps, roughness: 1, metalness: 0, normalScale: new THREE.Vector2(ns, ns), vertexColors: kind === 'buff',
    }));
  }
  
  // Layout in scene units (1 unit ≈ 100 mm): bricks 208 × 100 × 65, 8 mm joints
  const L = 2.08, W = 1.01, J = 0.06, H1 = 0.65, H2 = 0.65, H3 = 0.78;
  const y1 = H1 / 2, y2 = H1 + J + H2 / 2, y3 = H1 + J + H2 + J + H3 / 2, TOT = H1 + J + H2 + J + H3;
  const chipPorous = { chip: 0.04, chipFreq: 4.5, chipTh: 0.56, chipReach: 0.12, bump: 0.01, rs: 0.025, rt: 0.025, rb: 0.025, density: 64 };
  const chipSmooth = { chip: 0.02, chipFreq: 6, chipTh: 0.7, chipReach: 0.08, bump: 0.002, rs: 0.045, rt: 0.045, rb: 0.04, density: 48 };
  
  const cube = new THREE.Group();
  const r = rng(7);
  function add(geo, material, x, y, z) {
    const m = new THREE.Mesh(geo, material);
    m.position.set(x, y - TOT / 2, z);
    m.rotation.set((r() - 0.5) * 0.006, (r() - 0.5) * 0.008, (r() - 0.5) * 0.006);
    m.castShadow = m.receiveShadow = true;
    cube.add(m); return m;
  }
  const uo = () => [r(), r()];
  // bottom course: two stretchers running across the front
  add(brickGeo(L, H1, W, { ...chipPorous, seed: 11, uvOff: uo() }), mat('porous', 101), 0, y1, (W + J) / 2);
  add(brickGeo(L, H1, W, { ...chipSmooth, seed: 12, uvOff: uo() }), mat('terracotta', 201), 0, y1, -(W + J) / 2);
  // middle course: two headers, terracotta and the buff cored brick
  add(brickGeo(W, H2, L, { ...chipSmooth, seed: 13, uvOff: uo() }), mat('terracotta', 202), -(W + J) / 2, y2, 0);
  add(coredGeo(L, H2, W, uo()), mat('buff', 301), (W + J) / 2, y2, 0);
  // the cores run deep into the wall, so their far ends sit in shadow
  const coreEnd = new THREE.MeshStandardMaterial({ color: 0x2e1c14, roughness: 1 });
  for (const zc of [-0.56, 0, 0.56]) {
    const d = new THREE.Mesh(new THREE.CircleGeometry(0.19, 40), coreEnd);
    d.rotation.y = Math.PI / 2; d.position.set(J / 2 + 0.06, y2 + 0.01 - TOT / 2, zc); cube.add(d);
  }
  // top course: bullnose terracotta coping beside a porous header, joint offset from the course below
  const wA = 0.92, wB = L - J - wA;
  add(brickGeo(wA, H3, L, { ...chipSmooth, chip: 0, rs: 0.1, rt: 0.26, seed: 14, uvOff: uo() }), mat('terracotta', 203), -L / 2 + wA / 2, y3, 0);
  add(brickGeo(wB, H3, L, { ...chipPorous, seed: 15, uvOff: uo() }), mat('porous', 102), L / 2 - wB / 2, y3, 0);
  // mortar: one slab per joint, set back so the joints read as recessed lime-sand beads
  const REC = 0.06, JT = J + 0.012, LM = L - 2 * REC;
  function joint(w, h, d, x, y, z, seed) {
    const g = brickGeo(w, h, d, { rs: 0.01, rt: 0.01, rb: 0.01, density: 24, uvOff: [r(), r()], bump: 0.003, seed });
    const m = new THREE.Mesh(g, mat('mortar', 401)); m.position.set(x, y - TOT / 2, z); m.castShadow = m.receiveShadow = true; cube.add(m);
  }
  joint(LM, JT, LM, 0, H1 + J / 2, 0, 31);                       // bed joints
  joint(LM, JT, LM, 0, H1 + J + H2 + J / 2, 0, 32);
  joint(LM, H1 - 0.02, JT, 0, y1, 0, 33);                        // perpends
  joint(JT, H2 - 0.02, LM, 0, y2, 0, 34);
  joint(JT, H3 - REC, LM, -L / 2 + wA + J / 2, y3 - REC / 2, 0, 35);
  
  cube.position.y = 0.06;
  return {object: cube, az: AZ, el: EL, fit: FIT, key, fill, envIntensity: scene.environmentIntensity, shadow: 2.5}
}
