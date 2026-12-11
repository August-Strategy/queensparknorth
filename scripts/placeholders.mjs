// Generates neutral placeholder images (PNG) with no dependencies and no
// network, so the seed works offline and never pulls third-party photos.
// Each image is a soft two-tone gradient with a simple shape, in a muted palette.
import {deflateSync} from 'node:zlib'

const CRC_TABLE = (() => {
  const table = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    table[n] = c >>> 0
  }
  return table
})()

function crc32(buf) {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(body))
  return Buffer.concat([len, body, crc])
}

function encodePng(width, height, pixel) {
  const row = width * 3 + 1
  const raw = Buffer.alloc(row * height)
  for (let y = 0; y < height; y++) {
    raw[y * row] = 0 // no filter
    for (let x = 0; x < width; x++) {
      const [r, g, b] = pixel(x, y)
      const i = y * row + 1 + x * 3
      raw[i] = r
      raw[i + 1] = g
      raw[i + 2] = b
    }
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 2 // RGB
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, {level: 9})),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t))

// Muted pairs: [from, to, shape]
export const PALETTES = [
  ['#d9d4cc', '#b7aea2', '#8f8578'],
  ['#cfd6d3', '#9fb0aa', '#6f837c'],
  ['#d6d2dc', '#aaa3b8', '#7b7290'],
  ['#dcd5c8', '#c2b08f', '#93805c'],
  ['#d0d5dc', '#a3aebd', '#6d7b8e'],
  ['#d8cfcb', '#b9a19a', '#8a6d65'],
  ['#2a2a2a', '#4a4a4a', '#6b6b6b'],
  ['#e4e4e2', '#c9c9c6', '#a3a39f'],
]

/**
 * A placeholder photo-like image.
 * shape: 'circle' | 'arch' | 'bars' | 'none'
 */
export function placeholderImage({width = 1600, height = 1200, palette = 0, shape = 'circle'} = {}) {
  const [from, to, accent] = PALETTES[palette % PALETTES.length].map(hex)
  const cx = width * 0.62
  const cy = height * 0.48
  const radius = Math.min(width, height) * 0.26
  return encodePng(width, height, (x, y) => {
    const t = (x / width) * 0.35 + (y / height) * 0.65
    let color = mix(from, to, t)
    if (shape === 'circle') {
      const d = Math.hypot(x - cx, y - cy)
      if (d < radius) color = mix(accent, to, (d / radius) * 0.35)
    } else if (shape === 'arch') {
      const archX = width * 0.5
      const archW = width * 0.22
      const top = height * 0.3
      const inArch = Math.abs(x - archX) < archW && (y > top + archW || Math.hypot(x - archX, y - (top + archW)) < archW)
      if (inArch && y < height * 0.85) color = mix(accent, from, 0.15)
    } else if (shape === 'bars') {
      const band = Math.floor((x / width) * 7)
      if (band % 2 === 1 && y > height * 0.25 && y < height * 0.75) color = mix(accent, to, 0.2)
    }
    return color
  })
}

/** A portrait placeholder: head-and-shoulders silhouette on a soft background. */
export function placeholderPortrait({width = 960, height = 1200, palette = 0} = {}) {
  const [from, to, accent] = PALETTES[palette % PALETTES.length].map(hex)
  const headX = width / 2
  const headY = height * 0.4
  const headR = width * 0.17
  return encodePng(width, height, (x, y) => {
    let color = mix(from, to, y / height)
    const inHead = Math.hypot(x - headX, y - headY) < headR
    const shoulderY = height * 0.62
    const inShoulders =
      y > shoulderY && Math.hypot((x - headX) / (width * 0.36), (y - height * 1.0) / (height * 0.4)) < 1
    if (inHead || inShoulders) color = mix(accent, from, 0.1)
    return color
  })
}

/** A simple logo mark for the logo wall: a geometric shape on transparent-looking white. */
export function placeholderLogo({index = 0, width = 480, height = 160} = {}) {
  const ink = [40, 40, 40]
  const paper = [255, 255, 255]
  const shapes = ['circle', 'square', 'triangle', 'ring', 'diamond', 'bars']
  const shape = shapes[index % shapes.length]
  const cx = height / 2
  const cy = height / 2
  const r = height * 0.32
  return encodePng(width, height, (x, y) => {
    let on = false
    if (shape === 'circle') on = Math.hypot(x - cx, y - cy) < r
    if (shape === 'square') on = Math.abs(x - cx) < r && Math.abs(y - cy) < r
    if (shape === 'triangle') on = y > cy - r && y < cy + r && Math.abs(x - cx) < ((y - (cy - r)) / (2 * r)) * r
    if (shape === 'ring') {
      const d = Math.hypot(x - cx, y - cy)
      on = d < r && d > r * 0.55
    }
    if (shape === 'diamond') on = Math.abs(x - cx) + Math.abs(y - cy) < r * 1.2
    if (shape === 'bars') on = Math.abs(y - cy) < r && Math.floor((x - (cx - r)) / (r / 2.5)) % 2 === 0 && Math.abs(x - cx) < r
    // A "wordmark" bar to the right of the mark
    const textBar = x > height * 1.05 && x < width * 0.92 && Math.abs(y - cy) < height * 0.09
    return on || textBar ? ink : paper
  })
}
