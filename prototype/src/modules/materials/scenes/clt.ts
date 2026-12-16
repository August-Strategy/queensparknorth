// @ts-nocheck
// Cross-laminated timber: the 3D material study from prototype/reference/material-scenes/clt.html,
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


const TEX_UNITS = 2.2;
/* ---------------------------------------------------------------- wood */
// Solid (3D) wood: the growth rings are a field around a pith line that runs along each
// board's local X axis, so every cut face shows the right figure by itself: rings on the
// end grain, stripes and cathedral arches on the faces. Knots are branches leaving the pith.
// Latewood bands, pores and checks sit slightly lower, so the hard top light catches them.
const WOOD_GLSL = /* glsl */`
uniform vec2 uPith; uniform float uRing; uniform float uSeed; uniform float uBump; uniform float uCrack;
uniform vec3 uEdge; uniform vec3 uEarly; uniform vec3 uLate; uniform vec3 uKnotCol; uniform vec4 uKnots[4];
varying vec3 vLocal; varying vec3 vLocalN;
float wh(vec3 p){ p = fract(p * 0.3183099 + vec3(0.11, 0.23, 0.37) + uSeed); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float wn(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(wh(i), wh(i + vec3(1,0,0)), f.x), mix(wh(i + vec3(0,1,0)), wh(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(wh(i + vec3(0,0,1)), wh(i + vec3(1,0,1)), f.x), mix(wh(i + vec3(0,1,1)), wh(i + vec3(1,1,1)), f.x), f.y), f.z); }
float wf(vec3 p){ float a = 0.0, m = 0.5; for (int i = 0; i < 4; i++) { a += m * wn(p); p *= 2.03; m *= 0.5; } return a; }
// x: latewood, y: height, z: knot/crack darkness, w: pore streak
vec4 wood(vec3 p){
  vec2 q = p.yz - uPith;
  q += 0.07 * vec2(wf(p * vec3(0.3, 1.4, 1.4)), wf(p * vec3(0.3, 1.4, 1.4) + 11.0)) - 0.035;
  float r = length(q), kd = 0.0, kr = 0.0;
  for (int k = 0; k < 4; k++) {
    vec4 K = uKnots[k]; if (K.w <= 0.0) continue;
    vec2 dir = vec2(cos(K.y), sin(K.y));
    float along = dot(q, dir), side = dot(q, vec2(-dir.y, dir.x)), dx = p.x - K.x;
    float d = length(vec2(dx, side));
    float out_ = smoothstep(0.0, 0.25, along);
    r += exp(-d * d / (K.w * K.w * 5.0)) * K.w * 1.8 * out_;          // rings swell round the branch
    kd = max(kd, (1.0 - smoothstep(K.w * 0.5, K.w, d)) * out_);        // dark knot
    kr = max(kr, (1.0 - smoothstep(K.w * 0.9, K.w * 1.15, d)) * out_); // knot rim
  }
  float ph = r * uRing + 0.4 * wf(p * vec3(0.45, 3.5, 3.5));
  float f = fract(ph);
  // filter detail that is finer than a pixel, or the bump turns to noise and the colour to moiré
  float aaR = 1.0 - smoothstep(0.15, 0.45, fwidth(ph));
  float late = mix(0.3, smoothstep(0.5, 0.78, f) * (1.0 - smoothstep(0.93, 1.0, f)), aaR);
  vec3 pp = p * vec3(1.6, 70.0, 70.0);
  float aaP = 1.0 - smoothstep(0.1, 0.35, length(fwidth(pp)));
  float pore = mix(0.5, wn(pp), aaP);
  float eg = smoothstep(0.6, 0.9, abs(normalize(vLocalN).x));   // end grain: soft rings, no pore streaks
  pore = mix(pore, 0.5, eg);
  float h = (-late * 0.55 * aaR + (pore - 0.5) * 0.3) * mix(1.0, 0.35, eg);
  // checks: thin splits running with the grain, only in some stretches
  float c = wf(p * vec3(0.7, 7.0, 7.0) + 3.0);
  float cw = max(0.012, fwidth(c) * 1.2);
  float crack = (1.0 - smoothstep(0.0, cw, abs(c - 0.5))) * (0.012 / cw) * smoothstep(0.58, 0.72, wf(p * vec3(1.1, 2.0, 2.0) + 7.0)) * uCrack;
  h -= crack * 3.0 + kd * 0.4 - kr * 0.25;
  // surface texture, like the pits on the bricks: raised fibres, torn splinters lifting along the grain,
  // and rough saw marks on the end grain, all small enough to catch the key light as sparkle and shadow
  vec3 pf = p * vec3(2.5, 85.0, 85.0);
  float aaF = 1.0 - smoothstep(0.5, 1.0, length(fwidth(pf)));
  float fib = (wf(pf) - 0.5) * aaF;
  vec3 ps = p * vec3(2.2, 26.0, 26.0) + 17.0;
  float aaS = 1.0 - smoothstep(0.35, 0.9, length(fwidth(ps)));
  float sn = wn(ps) * 0.75 + wn(ps * 2.1) * 0.25;
  float zone = smoothstep(0.4, 0.6, wf(p * vec3(0.9, 5.0, 5.0) + 23.0));
  float spl = smoothstep(0.62, 0.7, sn) * zone * aaS;          // a lifted sliver
  float splEdge = smoothstep(0.56, 0.62, sn) * (1.0 - smoothstep(0.62, 0.66, sn)) * zone * aaS;   // its torn rim
  vec3 pe = p * 55.0;
  float aaE = 1.0 - smoothstep(0.3, 0.8, length(fwidth(pe)));
  float saw = (wf(pe) - 0.5) * 0.6 * aaE + 0.35 * sin(p.y * 160.0 + wf(p * 8.0) * 6.0) * (1.0 - smoothstep(0.3, 0.6, fwidth(p.y * 160.0)));
  float tex = mix(fib * 1.2 + spl * 1.8, saw * 0.75, eg);
  h = h * 0.45 + tex;
  return vec4(late, h, max(max(kd, crack * 0.85), splEdge * 0.55 * (1.0 - eg)), pore + spl * 0.5);
}
`;
function woodMaterial(o) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7, metalness: 0 });
  const u = {
    uPith: { value: new THREE.Vector2(...o.pith) }, uRing: { value: o.ring }, uSeed: { value: o.seed },
    uBump: { value: o.bump ?? 0.0035 }, uEdge: { value: new THREE.Vector3(...(o.glue || [1, 0, 0])) }, uCrack: { value: o.crack ?? 1 },
    uEarly: { value: new THREE.Color(o.early) }, uLate: { value: new THREE.Color(o.late) }, uKnotCol: { value: new THREE.Color(o.knot) },
    uKnots: { value: [0, 1, 2, 3].map((i) => new THREE.Vector4(...(o.knots[i] || [0, 0, 0, 0]))) },
  };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vLocal; varying vec3 vLocalN;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLocal = position; vLocalN = normal;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + WOOD_GLSL)
      .replace('#include <map_fragment>', `
        vec4 W = wood(vLocal);
        float endg = smoothstep(0.6, 0.9, abs(normalize(vLocalN).x));
        vec3 wc = mix(uEarly, uLate, W.x * mix(1.0, 0.5, endg));   // end-grain rings read softly, as in the renders
        wc *= 0.93 + 0.14 * W.w;
        wc = mix(wc, uKnotCol, W.z);
        wc *= mix(vec3(1.0), vec3(0.9, 0.8, 0.7), endg);   // end grain: darker and warmer                 // end grain drinks light
        // glue lines: the thin rounded lip of each lamella goes dark, as the glue joint does in the render
        float gl = max(uEdge.y * smoothstep(uEdge.x - 0.012, uEdge.x, -vLocal.y), uEdge.z * smoothstep(uEdge.x - 0.012, uEdge.x, vLocal.y));
        wc *= 1.0 - 0.88 * gl;   // strong: the lip faces straight up into the key
        diffuseColor.rgb *= wc;`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(0.87, 0.95, max(W.x, endg));`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {
          vec3 dpdx = dFdx(-vViewPosition), dpdy = dFdy(-vViewPosition);
          float hx = dFdx(W.y) * uBump, hy = dFdy(W.y) * uBump;
          vec3 r1 = cross(dpdy, normal), r2 = cross(normal, dpdx);
          float det = dot(dpdx, r1) * (float(gl_FrontFacing) * 2.0 - 1.0);
          vec3 grad = sign(det) * (hx * r1 + hy * r2);
          normal = normalize(abs(det) * normal - grad);
        }`);
  };
  return m;
}

// rounded box with a real bevel: vertices bunched into the edge band, normals taken from the rounding itself.
// r is one radius or [rx, ry, rz] (CLT layers: soft outer arrises, tight glue lines)
function roundBox(w, h, d, r, k = 6) {
  const R = Array.isArray(r) ? r : [r, r, r];
  const dims = [w, h, d], segs = dims.map((L) => 2 * k + Math.max(2, Math.round(L * 5)));
  const g = new THREE.BoxGeometry(w, h, d, ...segs);
  const P = g.attributes.position, N = g.attributes.normal, p = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), rv = new THREE.Vector3(...R);
  const remap = (u, L, S, rr) => {   // uniform box coordinate -> edge-bunched coordinate
    const j = Math.round((u + L / 2) / L * S), m = S - 2 * k;
    if (j <= k) return -L / 2 + rr * (1 - Math.cos((j / k) * Math.PI / 2));
    if (j >= S - k) return L / 2 - rr * (1 - Math.cos(((S - j) / k) * Math.PI / 2));
    return -L / 2 + rr + (L - 2 * rr) * (j - k) / m;
  };
  for (let i = 0; i < P.count; i++) {
    p.set(remap(P.getX(i), w, segs[0], R[0]), remap(P.getY(i), h, segs[1], R[1]), remap(P.getZ(i), d, segs[2], R[2]));
    c.set(THREE.MathUtils.clamp(p.x, -w / 2 + R[0], w / 2 - R[0]), THREE.MathUtils.clamp(p.y, -h / 2 + R[1], h / 2 - R[1]), THREE.MathUtils.clamp(p.z, -d / 2 + R[2], d / 2 - R[2]));
    n.subVectors(p, c).divide(rv);
    if (n.lengthSq() < 1e-12) n.set(N.getX(i), N.getY(i), N.getZ(i)); else n.normalize();
    p.copy(c).add(n.clone().multiply(rv));
    n.divide(rv).normalize();
    P.setXYZ(i, p.x, p.y, p.z); N.setXYZ(i, n.x, n.y, n.z);
  }
  return g;
}
// a sawn board: grain along local X, pith somewhere off the board as in a real log, 0–3 knots
function board(len, h, w, seed, pal, opts = {}) {
  const r = rng(seed);
  const g = roundBox(len, h, w, opts.edge ?? 0.03);
  const ang = r() * Math.PI * 2, dist = (opts.pithMin ?? 0.35) + r() * (opts.pithRange ?? 0.8);
  const knots = [];
  const nk = opts.knots ?? Math.floor(r() * 3.2);
  for (let k = 0; k < nk; k++) knots.push([(r() - 0.5) * len * 0.85, r() * Math.PI * 2, 0, 0.03 + r() * 0.045]);   // x along grain, angle, -, radius
  return new THREE.Mesh(g, woodMaterial({ pith: [Math.cos(ang) * dist, Math.sin(ang) * dist], ring: pal.ring * (0.85 + r() * 0.3), seed: r() * 50,
    early: pal.early, late: pal.late, knot: pal.knot, knots, glue: opts.glue, crack: opts.crack ?? (r() < 0.5 ? 1 : 0.3), bump: pal.bump }));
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

const AZ = THREE.MathUtils.degToRad(38), EL = THREE.MathUtils.degToRad(30), FIT = 4.1;



export function build() {
  // Stand-ins for the original scene's lights, so its own tweaks to them carry over
  const key = {position: new THREE.Vector3(-4.4, 11, 5), intensity: 6.6}
  const fill = {color: new THREE.Color(0xffe9d6), intensity: 0.07}
  const scene = {environmentIntensity: 0.2}
  const obj = new THREE.Group();
  const addMesh = (m) => { m.castShadow = m.receiveShadow = true; obj.add(m); return m; };
  
  // Cross-laminated timber: five spruce lamellae, grain alternating 90° layer to layer, glued tight
  const SPRUCE = { early: '#e6dccf', late: '#d3bfa6', knot: '#7a5434', ring: 26, bump: 0.0016 };
  const SX = 2.3, SZ = 2.15, T = 0.33, GL = 0.0, NL = 5;
  let seed = 100;
  for (let l = 0; l < NL; l++) {
    const y = -((NL * T + (NL - 1) * GL) / 2) + l * (T + GL) + T / 2;
    const alongZ = l % 2 === 0;           // layers 1, 3, 5 run front to back: end grain on the front face
    const n = 1, bw = ((alongZ ? SX : SZ) - (n - 1) * GL) / n;
    for (let b = 0; b < n; b++) {
      const off = -((alongZ ? SX : SZ) / 2) + bw / 2 + b * (bw + GL);
      const top = l === NL - 1;
      const m = board(alongZ ? SZ : SX, T, bw, seed++, SPRUCE, { knots: top ? 4 : undefined, crack: top ? 1.4 : undefined, pithMin: 0.25, pithRange: 0.7, edge: [0.036, 0.024, 0.036], glue: [T / 2, l > 0 ? 1 : 0, top ? 0 : 1] });
      if (alongZ) { m.rotation.y = -Math.PI / 2; m.position.set(off, y, 0); } else m.position.set(0, y, off);
      addMesh(m);
    }
  }
  // glue core: closes the hairline joints so they read as dark lines, not see-through gaps
  addMesh(new THREE.Mesh(new THREE.BoxGeometry(SX - 0.03, NL * T + (NL - 1) * GL - 0.03, SZ - 0.03), new THREE.MeshStandardMaterial({ color: 0x3a2a1c, roughness: 1 })));
  obj.position.y = 0.05;
  // warm bounce so the shaded faces read as wood, not grey
  fill.color.set(0xff9a50); fill.intensity = 0.13; scene.environmentIntensity = 0.12; key.intensity = 7.4;
  key.position.set(-3.4, 11, 2.4);   // steeper than the slats: the end-grain face sits darker than the top, as in the render
  
  return {object: obj, az: AZ, el: EL, fit: FIT, key, fill, envIntensity: scene.environmentIntensity, shadow: 3}
}
