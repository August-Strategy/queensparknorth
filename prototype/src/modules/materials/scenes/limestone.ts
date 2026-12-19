// @ts-nocheck
// Limestone: the 3D material study from prototype/reference/material-scenes/limestone.html,
// generated from it as it stands (geometry, noise and the solid stone shader unchanged). The
// renderer, camera, lights and motion live in ../material-stage.ts; build() returns the model and
// how the original file lit and framed it. Re-run the generator rather than editing by hand.
import * as THREE from 'three'
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'

/* ---------------------------------------------------------------- noise (geometry, CPU) */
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
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function rng(seed) { return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// 3D cellular noise: nearest feature point, its cell, and the gap to the second nearest.
// Each cell becomes one split facet of the stone, so cell borders read as small ledges.
function vor3(x, y, z, s) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  let d1 = 1e9, d2 = 1e9, cx = 0, cy = 0, cz = 0, id = 0;
  for (let k = -1; k <= 1; k++) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    const X = xi + i, Y = yi + j, Z = zi + k;
    const px = X + h3(X, Y, Z, s), py = Y + h3(X, Y, Z, s + 1), pz = Z + h3(X, Y, Z, s + 2);
    const d = (px - x) ** 2 + (py - y) ** 2 + (pz - z) ** 2;
    if (d < d1) { d2 = d1; d1 = d; cx = px; cy = py; cz = pz; id = h3(X, Y, Z, s + 3); } else if (d < d2) d2 = d;
  }
  return { cx, cy, cz, id, gap: Math.sqrt(d2) - Math.sqrt(d1), X: Math.floor(cx), Y: Math.floor(cy), Z: Math.floor(cz) };
}

// Irregular slab outline: a random polygon in the box's normalised plan space
function polyOutline(n, rmin, rmax, seed) {
  const r = rng(seed), pts = [];
  for (let i = 0; i < n; i++) { const a = (i + 0.15 + r() * 0.7) / n * Math.PI * 2; const rr = rmin + (rmax - rmin) * r(); pts.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
  return (ux, uz) => { // distance to the polygon edge along the ray through (ux, uz)
    const L = Math.hypot(ux, uz) || 1e-9, dx = ux / L, dz = uz / L;
    for (let i = 0; i < n; i++) {
      const [ax, az] = pts[i], [bx, bz] = pts[(i + 1) % n];
      const ex = bx - ax, ez = bz - az, den = dx * ez - dz * ex; if (Math.abs(den) < 1e-9) continue;
      const t = (ax * ez - az * ex) / den, u = (ax * dz - az * dx) / den;
      if (t > 0 && u >= 0 && u <= 1) return t;
    }
    return 1;
  };
}

/* ------------------------------------------------------------- geometry */
// A dense box, merged so it has no seams, then broken: split facets (cellular noise),
// extra loss along arrises and corners, optional bedding ledges and a plan outline.
// Sawn faces are planar cuts made last, so wherever the break runs deeper than the cut
// it survives as a spall in the sawn face. aRaw marks every vertex the saw did not touch.
function stoneGeo(o) {
  const { w, h, d } = o, den = o.den;
  let g = new THREE.BoxGeometry(w, h, d, Math.round(w * den), Math.round(h * den), Math.round(d * den));
  g.deleteAttribute('normal'); g.deleteAttribute('uv');
  g = mergeVertices(g, 1e-5);
  const P = g.attributes.position, raw = new Float32Array(P.count);
  const hw = w / 2, hh = h / 2, hd = d / 2, m = o.margin ?? 0.3;
  const ix = hw - m, iy = hh - m, iz = hd - m, er = o.edgeReach ?? 0.25;
  const outline = o.outline ? polyOutline(o.outline.n, o.outline.rmin, o.outline.rmax, o.seed + 77) : null;
  for (let i = 0; i < P.count; i++) {
    let x = P.getX(i), y = P.getY(i), z = P.getZ(i);
    let dx = x - Math.max(-ix, Math.min(ix, x)), dy = y - Math.max(-iy, Math.min(iy, y)), dz = z - Math.max(-iz, Math.min(iz, z));
    const dl = Math.hypot(dx, dy, dz) || 1; dx /= dl; dy /= dl; dz /= dl;
    const e = [sstep(hw - er, hw, Math.abs(x)), sstep(hh - er, hh, Math.abs(y)), sstep(hd - er, hd, Math.abs(z))].sort((a, b) => b - a);
    const edge = e[1], corner = e[2];
    const horiz = Math.hypot(dx, dz);
    // which sawn face (if any) this vertex belongs to: keep the break off the middle of it
    let sawnFace = 0;
    for (const c of o.cuts || []) { const comp = c.axis === 'y' ? dy : c.axis === 'x' ? dx : dz; sawnFace = Math.max(sawnFace, sstep(0.6, 0.95, comp * c.sign)); }
    const calm = 1 - sawnFace * (1 - edge);

    const fs = o.facetScale, v = vor3(x * fs + o.seed, y * fs * (o.facetSquash ?? 1), z * fs, o.seed);
    const tilt = o.tilt * ((h3(v.X, v.Y, v.Z, o.seed + 5) - 0.5) * (x * fs + o.seed - v.cx) + (h3(v.X, v.Y, v.Z, o.seed + 6) - 0.5) * (y * fs - v.cy) + (h3(v.X, v.Y, v.Z, o.seed + 7) - 0.5) * (z * fs - v.cz)) / fs;
    let D = (o.facetDepth * (0.2 + 0.8 * v.id) + tilt) * (o.facetFloor + (1 - o.facetFloor) * edge);
    D += o.rough * (f3(x * 7, y * 7, z * 7, o.seed + 3, 4) - 0.5);
    D += o.grit * (f3(x * 26, y * 26, z * 26, o.seed + 13, 2) - 0.5);
    D -= o.bulge * (1 - edge);
    D += o.edgeChip * edge * (0.35 + sstep(0.42, 0.62, f3(x * 2.6, y * 2.6, z * 2.6, o.seed + 9, 3)));
    D += o.cornerChip * corner;
    if (o.layers) { // bedding: each bed sits back by its own amount on the broken edges
      const warp = o.layers.warp * (f3(x * 1.3, 0, z * 1.3, o.seed + 21, 2) - 0.5);
      const t = (y + hh + warp) / o.layers.t, li = Math.floor(t), fr = t - li;
      const back = h3(li, 0, 0, o.seed + 31), next = h3(li + 1, 0, 0, o.seed + 31);
      const lip = sstep(0.82, 1, fr); // a thin rounded lip where one bed meets the next
      D += o.layers.amp * (back + (next - back) * lip) * horiz;
    }
    if (o.cleft) D += o.cleft * (f3(x * 0.9, y * 0.9, z * 0.9, o.seed + 41, 3) - 0.5) * Math.abs(dy) * (1 - edge * 0.5);
    if (D > 0) D *= calm; // keep breaks off the middle of a sawn face; outward bulge is cut flat by the saw
    x -= dx * D; y -= dy * D; z -= dz * D;
    if (outline) { // plan outline: scale the plan so the box's square becomes the polygon
      const ux = x / hw, uz = z / hd, L = Math.hypot(ux, uz);
      if (L > 1e-6) {
        const sq = 1 / Math.max(Math.abs(ux) / L, Math.abs(uz) / L);
        const jit = 1 + o.outline.jit * (f3(ux / L * 2.2 + 5, uz / L * 2.2 + 5, 0.5, o.seed + 61, 3) - 0.5);
        const k = outline(ux, uz) / sq * jit; x *= k; z *= k;
      }
    }
    raw[i] = 1;
    for (const c of o.cuts || []) {
      if (c.axis === 'y' && y * c.sign > c.at) { y = c.at * c.sign; raw[i] = 0; }
      if (c.axis === 'x' && x * c.sign > c.at) { x = c.at * c.sign; raw[i] = 0; }
      if (c.axis === 'z' && z * c.sign > c.at) { z = c.at * c.sign; raw[i] = 0; }
    }
    for (const s of [].concat(o.spall || [])) { // conchoidal spalls knocked off corners: an oblique cut with rings round the point of impact
      const nx = s.n[0], ny = s.n[1], nz = s.n[2];
      const q = (x - s.c[0]) * nx + (y - s.c[1]) * ny + (z - s.c[2]) * nz;
      const rr = Math.hypot(x - s.hit[0], y - s.hit[1], z - s.hit[2]);
      const ring = s.ripple * Math.sin(rr * s.freq) * Math.exp(-rr * 0.8) + s.wob * (f3(x * 3, y * 3, z * 3, o.seed + 51, 3) - 0.5);
      const over = q + ring;
      if (over > 0) { x -= nx * over; y -= ny * over; z -= nz * over; raw[i] = 1; }
    }
    P.setXYZ(i, x, y, z);
  }
  g.setAttribute('aRaw', new THREE.BufferAttribute(raw, 1));
  g.computeVertexNormals();
  return g;
}

/* ------------------------------------------------------------ materials (GPU) */
// Solid 3D textures in the fragment shader, so the grain runs unbroken over every
// edge and through the saw cuts. Fine relief is a bump on the shading normal.
const GLSL = /* glsl */`
varying float vRaw; varying vec3 vObj;
uniform vec3 uOff; uniform float uSat;
float hs13(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
vec3 hs33(vec3 p){ p = fract(p * vec3(.1031,.1030,.0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
float vn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(mix(hs13(i), hs13(i+vec3(1,0,0)), f.x), mix(hs13(i+vec3(0,1,0)), hs13(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(hs13(i+vec3(0,0,1)), hs13(i+vec3(1,0,1)), f.x), mix(hs13(i+vec3(0,1,1)), hs13(i+vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec3 p){ float a = 0., m = .5; for (int i = 0; i < 4; i++){ a += m * vn(p); p = p * 2.03 + 17.1; m *= .5; } return a / .9375; }
// x: F1, y: F2 - F1, z: cell id
vec3 vor(vec3 p){ vec3 b = floor(p), f = fract(p); float d1 = 9., d2 = 9., id = 0.;
  for (int k = -1; k <= 1; k++) for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++){
    vec3 g = vec3(i, j, k), r = g + hs33(b + g) - f; float d = dot(r, r);
    if (d < d1){ d2 = d1; d1 = d; id = hs13(b + g + 7.31); } else if (d < d2) d2 = d; }
  d1 = sqrt(d1); return vec3(d1, sqrt(d2) - d1, id); }
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
vec3 perturbH(vec3 pos, vec3 n, float h){
  vec3 sx = dFdx(pos), sy = dFdy(pos), r1 = cross(sy, n), r2 = cross(n, sx);
  float det = dot(sx, r1); vec3 grad = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2);
  return normalize(abs(det) * n - grad); }
`;

const GRANITE = /* glsl */`
  vec3 P = vObj + uOff;
  // Pixel footprint in object units: fine detail fades to its average before it gets smaller than a pixel,
  // so the grain never aliases into moire or shimmers as the stone moves.
  float fw = length(fwidth(P));
  float kG = 1. - smoothstep(.35, 1.1, fw * 75.);       // grain detail
  float kF = 1. - smoothstep(.35, 1.1, fw * 110.);      // finest speckle
  vec3 wp = vec3(vn(P*3.1), vn(P*3.1 + 11.7), vn(P*3.1 + 23.3)) - .5;
  vec3 g = vor(P*75. + wp*1.6);
  float id = g.z;
  float t = id < .1 ? -.4 : id < .6 ? -.03 : id < .86 ? .12 : -.1;   // dark mica, grey and white feldspar, quartz
  float seam = smoothstep(0., .12, g.y);
  float grain = (t + (hs13(floor(P*75. + wp*1.6)) - .5) * .12 - (1. - seam) * .12) * kG;
  float fine = (vn(P*110.) - .5) * kF;
  // broad tone: soft clouds and pale weathered patches, which is what reads from a step back
  float cloud = fbm(P*1.6 + 7.);
  float patchy = smoothstep(.55, .78, fbm(P*3.4 + 2.)) * vRaw;
  float L = .6 + .07 * (cloud - .5) + .12 * grain + .06 * fine;
  L = mix(L, L + .09, patchy);
  L = mix(L + .01, L - .01, vRaw);                      // flamed or sawn faces sit paler
  vec3 c = vec3(L) * vec3(.96, .98, 1.);                  // cool cast, against the warm key light
  sRough = mix(.7, .9, vRaw) - .08 * max(-t, 0.) * kG;
  // relief: shallow on the cut, lumpy conchoidal fracture on the splits
  float hRaw = (fbm(P*5.) - .5) * .018 + (fbm(P*14.) - .5) * .006 + grain * .0012 + fine * .0005;
  float hSaw = (fbm(P*18.) - .5) * .003 + (fbm(P*45.) - .5) * .0016 * kG + grain * .0012 + fine * .0006;   // flamed: crystals popped, faintly pitted
  sH = mix(hSaw, hRaw, vRaw);
  c = lin(c);
`;

const LIMESTONE = /* glsl */`
  vec3 P = vObj + uOff;
  vec3 q = P + .35 * vec3(vn(P*.9), vn(P*.9 + 4.2), vn(P*.9 + 8.7));
  float mott = fbm(q*1.3);
  float bed = vn(vec3(P.x*.5, P.y*24. + 3.5*vn(P*.6), P.z*.5));          // thin bedding laminae
  vec3 c = mix(vec3(.55,.535,.505), vec3(.68,.65,.6), smoothstep(.36,.6, mott));   // grey and buff patches
  c = mix(c, vec3(.79,.77,.73), smoothstep(.72,.86, fbm(q*2.7 + 3.)) * .6);      // chalky pale blooms
  c *= .93 + .13 * bed;
  float fwL = length(fwidth(P)); float kL = 1. - smoothstep(.35, 1.1, fwL * 170.);
  c *= 1. + .09 * (vn(P*170.) - .5) * kL;                                         // sugary fine grain
  vec3 fq = P*17. + .6*vec3(vn(P*40.), vn(P*40. + 3.), 0.);
  vec3 fo = vor(fq);                                                     // shell and crinoid fragments, paler
  float fos = (1. - smoothstep(.12,.22, fo.x)) * step(fo.z, .1);
  c = mix(c, vec3(.84,.81,.75), fos * .6);
  vec3 po = vor(P*28. + 9.4);                                            // pores and small vugs
  float pore = (1. - smoothstep(.04 + .05*hs13(floor(P*28.)), .1, po.x)) * step(.93, po.z);
  float rust = smoothstep(.45,.72, fbm(P*.8 + 5.)) * (.35 + .65*vRaw);  // iron staining, strongest on the breaks
  c = mix(c, vec3(.6,.46,.33), rust * .55);
  vec3 ir = vor(P*55. + 1.7);
  float iron = (1. - smoothstep(.07,.13, ir.x)) * step(ir.z, .05);
  c = mix(c, vec3(.35,.25,.17), iron * .6);
  c = mix(c, vec3(.25,.23,.2), pore * .75);
  float saw = vn(vec3(P.x*1.5, P.y*40., P.z*300.));                     // faint parallel saw marks on the cut
  c *= 1. + (1. - vRaw) * (saw - .5) * .05;
  c = mix(c * .99, c * .95, vRaw);                                       // weathered breaks sit a little greyer
  // lichen and mould: a few soft patches, gathered in hollows and on the breaks, crust broken by the stone's own pits
  float kM = 1. - smoothstep(.35, 1.1, fwL * 60.);
  float hollow = 1. - smoothstep(.35, .6, fbm(P*6.));
  float lm = smoothstep(.56, .76, fbm(P*2.2 + 13.) + .18 * hollow + .1 * vRaw);
  float crust = smoothstep(.35, .65, fbm(P*38. + 4.)) * kM + (1. - kM) * .5;
  float lich = lm * crust;
  c = mix(c, vec3(.55,.58,.45), lich * .6);                               // pale grey-green crustose lichen
  vec3 mo = vor(P*12. + 6.1);
  float mould = (1. - smoothstep(.1, .3, mo.x)) * step(mo.z, .12) * lm;  // small dark mould spots inside the patches
  c = mix(c, vec3(.33,.36,.27), mould * .45);
  sRough = mix(.74, .93, vRaw) - .06 * fos;
  vec3 pv = vor(P*45. + 2.2);
  float pit = (1. - smoothstep(.0, .14, pv.x)) * step(pv.z, .35) * kM;            // tiny solution pits that catch the light
  // the same crisp grain and pitting as the sawn top, over the broad break relief, so the breaks read as stone rather than clay
  float tex = lich * .0015 + (fbm(P*22.) - .5) * .016 + (fbm(P*60.) - .5) * .007 * kM + (vn(P*160.) - .5) * .0014 * kL - pore * .006 - pit * .005 + fos * .002;
  sRough += .05 * pit + .04 * lich;
  float hRaw = (fbm(P*6.) - .5) * .014 + (fbm(P*34.) - .5) * .004 + (bed - .5) * .004 + tex;
  float hSaw = (fbm(P*7.) - .5) * .012 + (fbm(P*22.) - .5) * .016 + (fbm(P*60.) - .5) * .006 * kM + (vn(P*160.) - .5) * .0008 * kL - pore * .006 - pit * .005 + fos * .002 + (saw - .5) * .0009;
  sH = mix(hSaw, hRaw, vRaw);
  c = lin(c);
`;

function stoneMat(body, off, sat = 0.8) {
  const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uOff = { value: new THREE.Vector3(...off) };
    sh.uniforms.uSat = { value: sat };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aRaw;\nvarying float vRaw;\nvarying vec3 vObj;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRaw = aRaw; vObj = position;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + GLSL)
      .replace('#include <map_fragment>', 'float sRough = 1.; float sH = 0.;\n{' + body + '\n  float l = dot(c, vec3(.2126,.7152,.0722)); diffuseColor.rgb = mix(vec3(l), c, uSat);\n}')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = sRough;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = perturbH(-vViewPosition, normal, sH);');
  };
  return m;
}

const CFG = {"az": 38, "el": 32, "fit": 4.4, "fill": 0.16, "y": 0.0, "sat": 0.6, "pieces": [{"pos": [0, -0.2, 0], "rot": [0, 0, 0], "off": [0.7, 2.3, 4.1], "geo": {"w": 3.5, "h": 0.48, "d": 2.7, "den": 64, "seed": 23, "margin": 0.2, "edgeReach": 0.18, "facetScale": 2.2, "facetSquash": 2.2, "facetDepth": 0.06, "tilt": 0.15, "facetFloor": 0.2, "rough": 0.04, "grit": 0.01, "bulge": 0.0, "edgeChip": 0.06, "cornerChip": 0.2, "layers": {"t": 0.075, "amp": 0.1, "warp": 0.06}, "cleft": 0.05, "outline": {"n": 9, "rmin": 0.86, "rmax": 1.16, "jit": 0.12}}}, {"pos": [-0.15, 0.25, 0.1], "rot": [0, 0.45, 0], "off": [5.2, 9.1, 2.6], "geo": {"w": 2.8, "h": 0.4, "d": 2.1, "den": 64, "seed": 41, "margin": 0.17, "edgeReach": 0.16, "facetScale": 2.2, "facetSquash": 2.2, "facetDepth": 0.06, "tilt": 0.15, "facetFloor": 0.2, "rough": 0.04, "grit": 0.01, "bulge": 0.02, "edgeChip": 0.06, "cornerChip": 0.2, "layers": {"t": 0.07, "amp": 0.08, "warp": 0.05}, "cleft": 0.04, "outline": {"n": 8, "rmin": 0.88, "rmax": 1.18, "jit": 0.1}, "cuts": [{"axis": "y", "sign": 1, "at": 0.18}]}}]};

/** The stone material from plain data, so a model built in the worker can be shaded on the page (see ../scene-transfer.ts) */
export function material(data) {
  const m = stoneMat({GRANITE, LIMESTONE}[data.body], data.off, data.sat)
  m.userData.transfer = data
  // Both stones share stoneMat()'s compile hook word for word, so without their own key three would
  // reuse whichever stone's shader it compiled first for the other
  m.customProgramCacheKey = () => 'qpn-stone-' + data.body
  return m
}

export function build() {
  const piece = new THREE.Group()
  for (const p of CFG.pieces) {
    const mesh = new THREE.Mesh(stoneGeo(p.geo), material({body: 'LIMESTONE', off: p.off, sat: CFG.sat}))
    mesh.position.set(...p.pos)
    mesh.rotation.set(...p.rot)
    mesh.castShadow = mesh.receiveShadow = true
    piece.add(mesh)
  }
  piece.position.y = CFG.y
  const deg = THREE.MathUtils.degToRad
  return {
    object: piece, az: deg(CFG.az), el: deg(CFG.el), fit: CFG.fit,
    key: {position: new THREE.Vector3(-4.6, 12, 1.8), intensity: 7.2},
    fill: {color: new THREE.Color(0xffe9d6), intensity: CFG.fill},
    envIntensity: 0.22, shadow: 3,
  }
}
