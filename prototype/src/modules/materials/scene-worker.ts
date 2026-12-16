// Builds the brick and clay models off the page's main thread. Their procedural textures take
// about a second and a half of number crunching between them; done here, the page keeps scrolling
// while they cook. The scenes draw their textures on a 2D canvas, so a worker canvas stands in for
// document.createElement('canvas'). The result goes back through ./scene-transfer.ts.
import * as THREE from 'three'
import {pack} from './scene-transfer'

const scope = self as unknown as {document?: unknown; postMessage: (message: unknown, transfer: Transferable[]) => void; onmessage: unknown}
scope.document = {createElement: () => new OffscreenCanvas(1, 1)}

const SCENES: Record<string, () => Promise<{build: () => unknown}>> = {
  brick: () => import('./scenes/brick'),
  clay: () => import('./scenes/clay'),
}

scope.onmessage = async (event: MessageEvent<{name: string}>) => {
  const {name} = event.data
  try {
    const load = SCENES[name]
    if (!load) throw new Error('No worker build for ' + name)
    const {packed, transfer} = await pack(THREE, (await load()).build())
    scope.postMessage({name, packed}, transfer)
  } catch (error) {
    scope.postMessage({name, error: String(error)}, [])
  }
}
