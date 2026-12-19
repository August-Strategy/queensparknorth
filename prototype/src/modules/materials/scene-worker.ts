// Builds the stone models off the page's main thread. Their broken geometry takes a few seconds of
// number crunching between them; done here, the page keeps scrolling while they cook. (Scenes that
// draw their textures on a 2D canvas get a worker canvas in place of document.createElement('canvas').) The result goes back through ./scene-transfer.ts.
import * as THREE from 'three'
import {pack} from './scene-transfer'

const scope = self as unknown as {document?: unknown; postMessage: (message: unknown, transfer: Transferable[]) => void; onmessage: unknown}
scope.document = {createElement: () => new OffscreenCanvas(1, 1)}

const SCENES: Record<string, () => Promise<{build: () => unknown}>> = {
  granite: () => import('./scenes/granite'),
  limestone: () => import('./scenes/limestone'),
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
