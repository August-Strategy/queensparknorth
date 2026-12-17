// Public entry: mountParkMap(element, options). The 3D code (engine.js, three.js) is loaded
// only when this is called, so a page pays for it only when the map is about to show.
import type {LandmarkKey} from './keys'
import mapUrl from '../data/map.json?url'
import groundUrl from '../data/ground.json?url'
import roadsUrl from '../data/roads.json?url'
import walkUrl from '../data/walk.json?url'
import runUrl from '../data/run.json?url'
import buildingsUrl from '../data/bld2.json?url'
import ezUrl from '../data/ez.bin.gz?url'
import treesUrl from '../data/trees.bin.gz?url'
import paveUrl from '../data/pave.png?url'
import planUrl from '../data/plan-small.jpg?url'
import './map.css'

export {LANDMARK_KEYS, type LandmarkKey} from './keys'

const leafFiles = import.meta.glob<string>('../data/leaves/*.png', {query: '?url', import: 'default', eager: true})
const leaves = Object.fromEntries(Object.entries(leafFiles).map(([path, url]) => [path.split('/').pop()!.replace('.png', ''), url]))

export type LandmarkImage = {src: string; alt?: string; srcset?: string}

/** What the map shows for a place. In the site this comes from Sanity; see stand-in.ts for the shape. */
export type Landmark = {
  key: LandmarkKey
  name: string
  /** existing / new / relocated, shown as a small tag above the name */
  status?: 'existing' | 'new' | 'relocated' | null
  summary?: string
  facts?: {value: string; label: string}[]
  body?: string[]
  images?: LandmarkImage[]
  /** The landmark's own page; adds a "View more" link to the panel. */
  href?: string
}

export type MapStrings = {
  mapLabel: string
  planAlt: string
  close: string
  viewMore: string
  about: string
  previous: string
  next: string
  otherAreas: string
  prevImage: string
  nextImage: string
  gallery: string
  tree: string
  /** Preserved, Removed, Relocated, New (in that order) */
  treeStatus: string[]
  status: {existing: string; new: string; relocated: string}
  /** "{n} trees in this zone: {list}." */
  treesInZone: string
  /** Study preset only: the corner tag, and the note under a panel's images */
  studyTag: string
  studyNote: string
}

export type MountOptions = {
  landmarks: Landmark[]
  /** Interface text in the page's language. English defaults otherwise. */
  strings?: Partial<MapStrings>
  /** Design tools: style toggle (Model / Watercolour / Render), Model library, deck source notes, window.__qpn. */
  dev?: boolean
  /** Called with a landmark key when its panel opens, and null when it closes. */
  onSelect?: (key: string | null) => void
  /** Build-up intro: the map waits empty until playIntro(), then the ground fades up, paths spread out
   *  from The Heart, buildings rise, trees grow outward and labels come last (about 3 s).
   *  Ignored for reduced motion. Off by default. */
  intro?: boolean
  /** Study preset: a plain massing version of the map (flat clay ground, clay buildings, simple round trees, no street
   *  markings, benches or water effects) with a "Work in progress" tag, for showing the map before it is final.
   *  Skips the detailed tree models (about 2.9 MB less to load). Off by default. */
  study?: boolean
}

export type ParkMap = {
  /** Fly to a landmark and open its panel. focus(null) returns to the whole park. */
  focus: (key: LandmarkKey | null) => boolean
  /** Plays the build-up intro once (needs intro: true). */
  playIntro: () => void
  /** Stops the render loop, removes listeners and frees GPU memory. Call when the page is left. */
  destroy: () => void
}

export async function mountParkMap(element: HTMLElement, options: MountOptions): Promise<ParkMap> {
  const {createMap} = await import('./engine.js')
  return createMap(element, {
    ...options,
    assets: {map: mapUrl, ground: groundUrl, roads: roadsUrl, walk: walkUrl, run: runUrl, buildings: buildingsUrl, ez: ezUrl, trees: treesUrl, pave: paveUrl, plan: planUrl, leaves},
  })
}
