// Growth maps for the Growing trees section (modules/species-growth).
//
// For each tree scan: a 512 px field where each pixel holds how far it is from the root flare,
// measured along the ink (geodesic distance), so the shader can grow the tree up its trunk and
// out along its branches. The same steps as reference/growing-trees/build.py, in Node so it
// needs nothing beyond sharp (already installed with Astro):
//   1. scale to 512 px on the long side; the ink is alpha > 0.06, dilated by one pixel
//   2. seeds: the ink in the bottom four rows (the root flare)
//   3. Dijkstra over 8 neighbours, cost 1 through ink and 40 through paper, each step costing the
//      mean of its two pixels times the step length (as skimage's MCP_Geometric)
//   4. normalised at the 99.5th percentile of the ink's distances, clipped to 0–1
//   5. a small Gaussian blur (sigma 0.8) so the growth front has no pixel steps
//   6. saved as an 8-bit grey PNG
//
// Run from prototype/: node scripts/growth-maps.mjs
import sharp from 'sharp'
import {mkdirSync} from 'node:fs'

const SRC = 'src/assets/images/trees'
const OUT = 'src/modules/species-growth/maps'
const NAMES = ['t139-red-oak', 't314-red-oak', 't51-white-oak', 't286-white-oak', 't269-pin-oak', 't175-european-ash', 't276-butternut']
mkdirSync(OUT, {recursive: true})

/** A binary min-heap of [cost, index] kept in two flat arrays */
class Heap {
  cost = []
  idx = []
  push(c, i) {
    let n = this.cost.length
    this.cost.push(c)
    this.idx.push(i)
    while (n > 0) {
      const p = (n - 1) >> 1
      if (this.cost[p] <= c) break
      this.cost[n] = this.cost[p]
      this.idx[n] = this.idx[p]
      n = p
    }
    this.cost[n] = c
    this.idx[n] = i
  }
  pop() {
    const top = this.idx[0]
    const topCost = this.cost[0]
    const c = this.cost.pop()
    const i = this.idx.pop()
    const len = this.cost.length
    if (len) {
      let n = 0
      for (;;) {
        let k = 2 * n + 1
        if (k >= len) break
        if (k + 1 < len && this.cost[k + 1] < this.cost[k]) k++
        if (this.cost[k] >= c) break
        this.cost[n] = this.cost[k]
        this.idx[n] = this.idx[k]
        n = k
      }
      this.cost[n] = c
      this.idx[n] = i
    }
    return [topCost, top]
  }
  get size() {
    return this.cost.length
  }
}

function gaussian(src, w, h, sigma) {
  const r = Math.floor(4 * sigma + 0.5)
  const k = []
  let sum = 0
  for (let i = -r; i <= r; i++) sum += k[i + r] = Math.exp((-i * i) / (2 * sigma * sigma))
  for (let i = 0; i < k.length; i++) k[i] /= sum
  // reflect at the edges, as scipy's default
  const at = (i, n) => (i < 0 ? -i - 1 : i >= n ? 2 * n - i - 1 : i)
  const tmp = new Float64Array(w * h)
  const out = new Float64Array(w * h)
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let s = 0
      for (let i = -r; i <= r; i++) s += k[i + r] * src[y * w + at(x + i, w)]
      tmp[y * w + x] = s
    }
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let s = 0
      for (let i = -r; i <= r; i++) s += k[i + r] * tmp[at(y + i, h) * w + x]
      out[y * w + x] = s
    }
  return out
}

for (const name of NAMES) {
  const {data, info} = await sharp(`${SRC}/tree-${name}.webp`)
    .resize(512, 512, {fit: 'inside', kernel: 'lanczos3'})
    .ensureAlpha()
    .raw()
    .toBuffer({resolveWithObject: true})
  const {width: w, height: h, channels} = info
  const n = w * h

  // 1. ink mask, dilated once with a cross (scipy's default structure)
  const ink = new Uint8Array(n)
  for (let i = 0; i < n; i++) ink[i] = data[i * channels + 3] / 255 > 0.06 ? 1 : 0
  const mask = new Uint8Array(n)
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x
      mask[i] = ink[i] || (x > 0 && ink[i - 1]) || (x < w - 1 && ink[i + 1]) || (y > 0 && ink[i - w]) || (y < h - 1 && ink[i + w]) ? 1 : 0
    }

  // 2. seeds: the ink in the bottom four rows that hold any
  let bottom = 0
  for (let y = h - 1; y >= 0 && !bottom; y--) for (let x = 0; x < w; x++) if (mask[y * w + x]) bottom = y
  const dist = new Float64Array(n).fill(Infinity)
  const heap = new Heap()
  for (let y = Math.max(0, bottom - 3); y <= bottom; y++)
    for (let x = 0; x < w; x++)
      if (mask[y * w + x]) {
        dist[y * w + x] = 0
        heap.push(0, y * w + x)
      }

  // 3. geodesic distance
  const cost = (i) => (mask[i] ? 1 : 40)
  const steps = [
    [-1, 0, 1], [1, 0, 1], [0, -1, 1], [0, 1, 1],
    [-1, -1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [1, 1, Math.SQRT2],
  ]
  while (heap.size) {
    const [d, i] = heap.pop()
    if (d > dist[i]) continue
    const x = i % w
    const y = (i / w) | 0
    for (const [dx, dy, len] of steps) {
      const nx = x + dx
      const ny = y + dy
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue
      const j = ny * w + nx
      const nd = d + ((cost(i) + cost(j)) / 2) * len
      if (nd < dist[j]) {
        dist[j] = nd
        heap.push(nd, j)
      }
    }
  }

  // 4. normalise at the 99.5th percentile of the ink
  const inside = []
  for (let i = 0; i < n; i++) if (mask[i]) inside.push(dist[i])
  inside.sort((a, b) => a - b)
  const hi = inside[Math.min(inside.length - 1, Math.round(0.995 * (inside.length - 1)))]
  const g = new Float64Array(n)
  for (let i = 0; i < n; i++) g[i] = Math.min(Math.max(dist[i] / hi, 0), 1)

  // 5–6. soften, then save as 8-bit grey
  const soft = gaussian(g, w, h, 0.8)
  const grey = Buffer.alloc(n)
  for (let i = 0; i < n; i++) grey[i] = Math.round(Math.min(Math.max(soft[i], 0), 1) * 255)
  await sharp(grey, {raw: {width: w, height: h, channels: 1}}).png({compressionLevel: 9}).toFile(`${OUT}/${name}.png`)
  console.log(name, `${w}×${h}`, 'p99.5', hi.toFixed(1))
}
