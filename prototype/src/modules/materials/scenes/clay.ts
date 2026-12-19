// @ts-nocheck
// Clay pipe: the 3D material study from prototype/reference/material-scenes/clay-pipe.html,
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


const S = 1024, TEX_UNITS = 2.2;

// 1. Weathered extruded clay (pipe wall): earthy red-brown, dusty patches, scuffs, pits and tears
function texClayRough(seed) {
  const A = new Float32Array(S * S * 3), H = new Float32Array(S * S), R = new Float32Array(S * S);
  const lo = fbm(S, 3, 3, 6, seed), mid = fbm(S, 12, 12, 4, seed + 5), drag = fbm(S, 48, 2, 4, seed + 7), fine = fbm(S, 128, 128, 2, seed + 13);
  const base = hex('#9c5a40'), dusty = hex('#b88068'), deep = hex('#76402c');
  for (let i = 0; i < S * S; i++) {
    const m = lo[i] * 0.8 + mid[i] * 0.35;
    let c = m > 0 ? mix3(base, dusty, Math.min(1, m * 1.4)) : mix3(base, deep, Math.min(1, -m * 1.2));
    const k = 1 + fine[i] * 0.08 + mid[i] * 0.05;
    A[i * 3] = c[0] * k; A[i * 3 + 1] = c[1] * k; A[i * 3 + 2] = c[2] * k;
    H[i] = lo[i] * 0.9 + mid[i] * 1.1 + drag[i] * 0.7 + fine[i] * 0.6;
    R[i] = 0.93 + fine[i] * 0.04;
  }
  pits(S, H, A, { n: 3400, rmin: 0.8, rmax: 7, depth: 3, dark: 0.7, col: hex('#3a1c12'), seed: seed + 1, skew: 3.6 });
  pits(S, H, A, { n: 90, rmin: 5, rmax: 16, depth: 3.5, dark: 0.35, col: hex('#5a2e1f'), seed: seed + 2, stretch: 1.3 });
  cracks(S, H, A, { n: 70, lmin: 16, lmax: 120, wmax: 1.6, depth: 3.5, dark: 0.7, col: hex('#3a1c12'), seed: seed + 9, wander: 0.5 });
  flecks(S, A, H, { n: 1800, rmax: 1.4, col: hex('#d8b4a0'), a: 0.45, seed: seed + 4, lift: 0.3 });
  flecks(S, A, null, { n: 700, rmax: 1.3, col: hex('#33190f'), a: 0.5, seed: seed + 8 });
  return buildMaps(S, A, H, R, 3.4);
}
// 2. Cut clay face: the saw-cut ends and the thin inner ring, finer and lighter than the wall
function texClayCut(seed) {
  const A = new Float32Array(S * S * 3), H = new Float32Array(S * S), R = new Float32Array(S * S);
  const lo = fbm(S, 4, 4, 5, seed), fine = fbm(S, 96, 96, 3, seed + 3);
  const base = hex('#8f5642'), warm = hex('#99624d'), deep = hex('#7e4a37');
  for (let i = 0; i < S * S; i++) {
    const m = lo[i];
    let c = m > 0 ? mix3(base, warm, Math.min(1, m * 2)) : mix3(base, deep, Math.min(1, -m * 2));
    const k = 1 + fine[i] * 0.06;
    A[i * 3] = c[0] * k; A[i * 3 + 1] = c[1] * k; A[i * 3 + 2] = c[2] * k;
    H[i] = lo[i] * 0.3 + fine[i] * 0.6; R[i] = 0.85 + fine[i] * 0.05;
  }
  pits(S, H, A, { n: 1600, rmin: 0.7, rmax: 4, depth: 2.2, dark: 0.65, col: hex('#6a3220'), seed: seed + 1, skew: 3.4 });
  flecks(S, A, H, { n: 900, rmax: 1.2, col: hex('#e7c3ad'), a: 0.5, seed: seed + 4, lift: 0.2 });
  return buildMaps(S, A, H, R, 2.8);
}
// 3. Terrazzo: honed grey cement with white, black and grey aggregate
function texTerrazzo(seed) {
  const A = new Float32Array(S * S * 3), H = new Float32Array(S * S), R = new Float32Array(S * S);
  const lo = fbm(S, 5, 5, 5, seed), fine = fbm(S, 160, 160, 2, seed + 3);
  const base = hex('#878684');
  for (let i = 0; i < S * S; i++) {
    const k = 1 + lo[i] * 0.05 + fine[i] * 0.07;
    A[i * 3] = base[0] * k; A[i * 3 + 1] = base[1] * k; A[i * 3 + 2] = base[2] * k;
    H[i] = fine[i] * 0.25 + lo[i] * 0.1; R[i] = 0.5 + fine[i] * 0.06;
  }
  // aggregate: angular-ish chips, a few sizes; chips are honed flush, so they barely change height
  const r = rng(seed + 21), cols = ['#d9d6d1', '#e6e3de', '#262627', '#444240', '#7a7570', '#948a82', '#bfbab4', '#6c625b'].map(hex);
  const wts = [0.24, 0.12, 0.14, 0.1, 0.14, 0.1, 0.1, 0.06];
  for (let k = 0; k < 3800; k++) {
    let u = r(), ci = 0; while (u > wts[ci] && ci < wts.length - 1) { u -= wts[ci]; ci++; }
    const col = cols[ci], cx = r() * S, cy = r() * S, rad = 1.5 + 13 * Math.pow(r(), 2.4), rot = r() * 6.28, el = 0.55 + r() * 0.45;
    const lobes = [r(), r(), r(), r(), r()].map((v) => 0.75 + v * 0.45), R0 = Math.ceil(rad * 1.3) + 1;
    for (let dy = -R0; dy <= R0; dy++) for (let dx = -R0; dx <= R0; dx++) {
      const x = dx * Math.cos(rot) + dy * Math.sin(rot), y = (-dx * Math.sin(rot) + dy * Math.cos(rot)) / el;
      const ang = Math.atan2(y, x), f = ang / (2 * Math.PI) * 5 + 5, j = Math.floor(f) % 5, t = f - Math.floor(f);
      const edge = rad * (lobes[j] * (1 - t) + lobes[(j + 1) % 5] * t);
      const d = Math.hypot(x, y); if (d > edge) continue;
      const i = ((Math.floor(cy) + dy + S) % S) * S + ((Math.floor(cx) + dx + S) % S);
      const g = 0.94 + 0.12 * fine[i];
      A[i * 3] = col[0] * g; A[i * 3 + 1] = col[1] * g; A[i * 3 + 2] = col[2] * g;
      H[i] += 0.12 * (1 - d / edge); R[i] = 0.32;
    }
  }
  pits(S, H, A, { n: 500, rmin: 0.6, rmax: 2.6, depth: 2, dark: 0.6, col: hex('#5a5652'), seed: seed + 5, skew: 3 });
  cracks(S, H, A, { n: 6, lmin: 40, lmax: 160, wmax: 0.5, depth: 1.6, dark: 0.35, col: hex('#77716b'), seed: seed + 6, wander: 0.6 });
  return buildMaps(S, A, H, R, 2.2);
}

/* ------------------------------------------------------------- geometry */
// Lathe built by hand so every profile segment can carry its own material group and
// every vertex can be pushed by noise (weathered wall, chipped rims).
function lathe(profile, segs, displace, groupOf, uvMode) {
  const n = profile.length, pos = [], uv = [], idx = [];
  for (let j = 0; j <= segs; j++) {
    const th = (j / segs) * Math.PI * 2, c = Math.cos(th), s = Math.sin(th);
    for (let i = 0; i < n; i++) {
      let [r, y] = profile[i];
      [r, y] = displace ? displace(r, y, th, i, j === segs ? 0 : j) : [r, y];
      pos.push(r * c, y, r * s);
      const p = profile[i];
      if (uvMode(i) === 'side') uv.push((j / segs) * 3, p[1] / TEX_UNITS);
      else uv.push((p[0] * c) / TEX_UNITS + 0.37, (p[0] * s) / TEX_UNITS + 0.61);
    }
  }
  const g = new THREE.BufferGeometry();
  const groups = {};
  for (let i = 0; i < n - 1; i++) {
    const gi = groupOf(i);
    (groups[gi] ||= []);
    for (let j = 0; j < segs; j++) {
      const a = j * n + i, b = (j + 1) * n + i, c2 = (j + 1) * n + i + 1, d = j * n + i + 1;
      groups[gi].push(a, d, b, b, d, c2);
    }
  }
  let start = 0;
  for (const gi of Object.keys(groups).sort()) { for (const v of groups[gi]) idx.push(v); g.addGroup(start, groups[gi].length, +gi); start += groups[gi].length; }
  g.setIndex(idx);
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  // weld the seam normals so the join line doesn't show
  const N = g.attributes.normal;
  for (let i = 0; i < n; i++) {
    const a = i, b = segs * n + i, v = new THREE.Vector3(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize();
    N.setXYZ(a, v.x, v.y, v.z); N.setXYZ(b, v.x, v.y, v.z);
  }
  return g;
}

// Dimensions in scene units (≈ 100 mm): pipe Ø 2.0, wall 0.22, thin inner ring 0.06
const RO = 1.0, RI = 0.78, RA = 0.565, RB = 0.5, HH = 1.05, REC = 0.018, TOPR = 0.05;

// outer clay: bottom face -> outer wall with rounded arrises -> top face -> inner wall
const prof = [], kinds = [];
const push = (r, y, k) => { prof.push([r, y]); kinds.push(k); };
for (let t = 0; t <= 6; t++) push(RI + (RO - TOPR - RI) * t / 6, -HH, 'cut');
for (let t = 1; t <= 6; t++) { const a = -Math.PI / 2 + (t / 6) * Math.PI / 2; push(RO - TOPR + Math.cos(a) * TOPR, -HH + TOPR + Math.sin(a) * TOPR, 'wall'); }
for (let t = 1; t < 140; t++) push(RO, -HH + TOPR + (2 * HH - 2 * TOPR) * t / 140, 'wall');
for (let t = 0; t <= 6; t++) { const a = (t / 6) * Math.PI / 2; push(RO - TOPR + Math.cos(a) * TOPR, HH - TOPR + Math.sin(a) * TOPR, t < 3 ? 'wall' : 'cut'); }
for (let t = 1; t <= 10; t++) push(RO - TOPR - (RO - TOPR - RI) * t / 10, HH, 'cut');
for (let t = 1; t <= 4; t++) push(RI, HH - (REC * 1.6) * t / 4, 'cut');
const isWall = (i) => kinds[i] === 'wall';
function weather(r, y, th, i) {
  const x = Math.cos(th) * RO, z = Math.sin(th) * RO;
  if (isWall(i)) {
    // dents, scuffs and a slightly out-of-round extrusion
    const big = f3(x * 1.4, y * 1.4, z * 1.4, 5, 3) - 0.5, mid = f3(x * 5, y * 5, z * 5, 9, 3) - 0.5, small = n3(x * 22, y * 22, z * 22, 3) - 0.5;
    r += big * 0.016 + mid * 0.009 + small * 0.004 + Math.cos(th * 2 + 0.7) * 0.006;
  }
  // chipped arrises along both ends of the outer wall
  const endDist = HH - Math.abs(y), edge = Math.max(0, 1 - endDist / 0.16) * Math.max(0, 1 - (RO - r) / 0.16);
  if (edge > 0) {
    const ch = f3(x * 4.5, y * 4.5, z * 4.5, 17, 3);
    const cut = 0.05 * sstep(0.56, 0.64, ch) * Math.pow(edge, 0.7);
    r -= cut * 0.8; y -= Math.sign(y) * cut * 0.6;
  }
  return [r, y];
}

// thin clay ring with its own little walls, standing proud of the terrazzo
const ring = [[RA, -HH + REC * 1.6], [RA, -HH], [RB, -HH], [RB, -HH + REC * 1.6], [RB, HH - REC * 1.6], [RB, HH], [RA, HH], [RA, HH - REC * 1.6]].reverse();
// terrazzo fills: only their end faces show
const disc = (r0, r1, y) => { const p = []; for (let t = 0; t <= 8; t++) p.push([r0 + (r1 - r0) * t / 8, y]); return p; };

const AZ = THREE.MathUtils.degToRad(20), EL = THREE.MathUtils.degToRad(24), FIT = 4.0

export function build() {
  // Stand-ins for the original scene's lights, so its own tweaks to them carry over
  const key = {position: new THREE.Vector3(-4.6, 12, 1.8), intensity: 6.6}
  const fill = {color: new THREE.Color(0xffe9d6), intensity: 0.07}
  const scene = {environmentIntensity: 0.2}
  const std = (maps, ns, extra = {}) => new THREE.MeshStandardMaterial({ ...maps, roughness: 1, metalness: 0, normalScale: new THREE.Vector2(ns, ns), ...extra });
  const mWall = std(texClayRough(31), 1.5), mCut = std(texClayCut(41), 0.8), mTerr = std(texTerrazzo(51), 0.5);
  
  const pipe = new THREE.Group();
  const addMesh = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; pipe.add(o); return o; };
  addMesh(lathe(prof, 320, weather, (i) => (isWall(i) && isWall(i + 1) ? 0 : 1), (i) => (isWall(i) ? 'side' : 'top')), [mWall, mCut]);
  addMesh(lathe(ring, 256, null, () => 0, () => 'top'), mCut);
  for (const y of [HH - REC, -HH + REC]) {
    addMesh(lathe(y > 0 ? disc(RI, RA, y) : disc(RA, RI, y), 256, null, () => 0, () => 'top'), mTerr);
    addMesh(lathe(y > 0 ? disc(RB, 0.0001, y) : disc(0.0001, RB, y), 256, null, () => 0, () => 'top'), mTerr);
  }
  // leaning like the reference: top tipped toward the viewer and to the left
  pipe.rotation.set(0.3, 0, 0.28);
  return {object: pipe, az: AZ, el: EL, fit: FIT, key, fill, envIntensity: scene.environmentIntensity, shadow: 2.5}
}
