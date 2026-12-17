// Baked tree models, shared by the map (engine.js) and anything else that shows a single tree,
// such as the homepage species cards. Two sources, same format:
//   ez.bin     EZ-Tree models (MIT, Dan Greenheck), species-inspired, baked by tools/ez_to_bin.py
//   trees.bin  trees rebuilt from the client's scans (tools/reftree/pack.py); these replace the
//              EZ-Tree model of the same species
// Each entry decodes to a crown (leaf cards, with UVs and, for rebuilt trees, baked shading as
// vertex colours) and wood (trunk and limbs, with normals). Heights are normalised: scale y by asp.
import * as THREE from 'three'

/**
 * Reads a .bin file: a JSON header, then the packed arrays it points to. The map ships them gzipped
 * (.bin.gz, about a third smaller; regenerate with `gzip -9 -n -k -f data/*.bin` after a re-bake),
 * because hosts don't compress binary files themselves. If a server already undid the gzip
 * (Content-Encoding), the bytes arrive plain and are used as they are.
 */
export async function loadEz(url) {
  const r = await fetch(url)
  if (!r.ok) throw new Error(`Map data ${url}: ${r.status}`)
  let buf = await r.arrayBuffer()
  const head = new Uint8Array(buf, 0, 2)
  if (head[0] === 0x1f && head[1] === 0x8b) buf = await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  const hlen = new DataView(buf).getUint32(0, true)
  const header = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hlen))), base = 4 + hlen
  const T = {i16: Int16Array, u16: Uint16Array, i8: Int8Array, u8: Uint8Array}
  const arr = ([off, len, type]) => new T[type](buf, base + off, len)
  return header.map((e) => ({...e, l: {p: arr(e.l.p), uv: arr(e.l.uv), i: arr(e.l.i), c: e.l.c ? arr(e.l.c) : null}, b: {p: arr(e.b.p), n: arr(e.b.n), i: arr(e.b.i)}}))
}

/** Rebuilt trees first, then the EZ-Tree models of species that have no rebuilt tree. */
export function mergeModels(ez, rebuilt) {
  const names = new Set(rebuilt.map((e) => e.name))
  return [...rebuilt, ...ez.filter((e) => !names.has(e.name))]
}

/** One decoded entry as Three.js geometry: {crown, wood}. */
export function decodeTree(e) {
  const geo = (src, withUV) => {
    const g = new THREE.BufferGeometry()
    const P = src.p, F = new Float32Array(P.length)
    for (let i = 0; i < P.length; i++) F[i] = P[i] / 16000
    g.setAttribute('position', new THREE.BufferAttribute(F, 3))
    if (withUV) {
      const U = src.uv, G = new Float32Array(U.length)
      for (let i = 0; i < U.length; i++) G[i] = U[i] / 65535
      g.setAttribute('uv', new THREE.BufferAttribute(G, 2))
    } else {
      const N = src.n, G = new Float32Array(N.length)
      for (let i = 0; i < N.length; i++) G[i] = N[i] / 127
      g.setAttribute('normal', new THREE.BufferAttribute(G, 3))
    }
    // baked crown shading (darker inside the crown), rebuilt trees only
    if (src.c) {
      const C = src.c, G = new Float32Array(C.length * 3)
      for (let i = 0; i < C.length; i++) G[3 * i] = G[3 * i + 1] = G[3 * i + 2] = C[i] / 255
      g.setAttribute('color', new THREE.BufferAttribute(G, 3))
    }
    g.setIndex(new THREE.BufferAttribute(src.i, 1))
    if (withUV) g.computeVertexNormals()
    return g
  }
  return {crown: geo(e.l, true), wood: geo(e.b, false)}
}

/**
 * The first model of each species, ready to draw: name → {crown, wood, leafMap, vertexColors, asp}.
 * leafMap is the URL of the species' leaf texture; asp is the height to scale y by.
 * @param {{ez: string, trees: string, leaves: Record<string, string>}} assets
 */
export async function loadTreeModels({ez, trees, leaves}) {
  const [EZ, REF] = await Promise.all([loadEz(ez), loadEz(trees)])
  const models = new Map()
  for (const e of mergeModels(EZ, REF)) {
    if (models.has(e.name)) continue
    models.set(e.name, {...decodeTree(e), leafMap: leaves[e.leaf], vertexColors: !!e.l.c, asp: e.asp, tag: e.tag})
  }
  return models
}
