// Single-tree entry: draws the baked tree model of a species on its own, in as many places as
// needed (the homepage species cards). Three.js and the model files load only when called.
import ezUrl from '../data/ez.bin.gz?url'
import treesUrl from '../data/trees.bin.gz?url'

const leafFiles = import.meta.glob<string>('../data/leaves/*.png', {query: '?url', import: 'default', eager: true})
const leaves = Object.fromEntries(Object.entries(leafFiles).map(([path, url]) => [path.split('/').pop()!.replace('.png', ''), url]))

/** Where to draw one tree, in CSS pixels from the canvas' top left. */
export type TreeView = {
  /** Species, as in the map's Model library: Red oak, White oak, Norway maple… */
  name: string
  x: number
  y: number
  width: number
  height: number
  /** The part of the view that may be painted (e.g. not under the nav rail) */
  clip: {x: number; y: number; width: number; height: number}
  /** Turn around the trunk, in radians */
  yaw: number
  /** 0–1, for fading in with the card */
  opacity: number
}

export type TreeStage = {
  /** Whether there is a model for this species */
  has: (name: string) => boolean
  /** The canvas' size in CSS pixels */
  size: (width: number, height: number) => void
  /** Clears the canvas and draws these views */
  draw: (views: TreeView[]) => void
  /** Called when a leaf texture has loaded and the views should be drawn again */
  onChange: () => void
  dispose: () => void
}

/** Loads the models and sets up WebGL on the canvas. Rejects when WebGL isn't available. */
export async function createTreeStage(canvas: HTMLCanvasElement): Promise<TreeStage> {
  const [{loadTreeModels}, {SPEC}, {createTreeStage: create}] = await Promise.all([import('./tree-models.js'), import('./library.js'), import('./tree-stage.js')])
  const models = await loadTreeModels({ez: ezUrl, trees: treesUrl, leaves})
  const tint = new Map<string, string>(SPEC.map((s: {n: string; leaf: string}) => [s.n, s.leaf]))
  for (const [name, model] of models) model.leaf = tint.get(name) ?? '#6b7f55'
  return create(canvas, models) as TreeStage
}
