// Decodes one tree off the main thread for species-growth.ts: fetches the scan and its growth
// map, decodes both with createImageBitmap, and hands back raw bytes ready for WebGL. The scans
// are grey ink on transparency, so the ink goes back as grey + alpha (premultiplied, 2 bytes a
// pixel) and the growth map as one 8-bit channel: about half the memory of RGBA.
type Job = {k: number; src: string; grow: string}

async function bitmap(url: string) {
  const blob = await (await fetch(url)).blob()
  return createImageBitmap(blob, {premultiplyAlpha: 'none', colorSpaceConversion: 'none'})
}

function pixels(image: ImageBitmap) {
  const canvas = new OffscreenCanvas(image.width, image.height)
  const ctx = canvas.getContext('2d', {willReadFrequently: true})!
  ctx.drawImage(image, 0, 0)
  image.close()
  return ctx.getImageData(0, 0, canvas.width, canvas.height)
}

self.onmessage = async (event: MessageEvent<Job>) => {
  const {k, src, grow} = event.data
  try {
    const [inkImage, mapImage] = await Promise.all([bitmap(src), bitmap(grow)])
    const inkData = pixels(inkImage)
    const mapData = pixels(mapImage)
    const ink = new Uint8Array(inkData.width * inkData.height * 2)
    for (let p = 0, q = 0; q < ink.length; p += 4, q += 2) {
      const a = inkData.data[p + 3]
      ink[q] = Math.round((inkData.data[p] * a) / 255)
      ink[q + 1] = a
    }
    const map = new Uint8Array(mapData.width * mapData.height)
    for (let p = 0, q = 0; q < map.length; p += 4, q++) map[q] = mapData.data[p]
    const message = {k, ink, iw: inkData.width, ih: inkData.height, map, mw: mapData.width, mh: mapData.height}
    ;(self as unknown as Worker).postMessage(message, [ink.buffer, map.buffer])
  } catch (error) {
    ;(self as unknown as Worker).postMessage({k, error: String(error)})
  }
}
