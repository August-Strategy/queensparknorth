// The shape of the homepage content. Each module type here maps to a Sanity module the
// Studio will hold (studio/schemas/modules/), named for what it is, not how it looks.
// Images are imported files for now; in the site they become Sanity image fields queried
// with the `image` fragment, and <Img> becomes <SanityImage>.
import type {ImageMetadata} from 'astro'

export type Image = {src: ImageMetadata; alt: string}

/** A section's background. Consecutive sections with the same tone read as one band. */
export type Tone = 'paper' | 'stone' | 'sage' | 'night'

/** Where a nav item points, plus the colour of its marker. */
export type NavItem = {key: string; label: string; href: string; marker: 'canopy' | 'sage' | 'rust' | 'pebble'; icon: IconName}

export type IconName = 'arrow-up' | 'arrow-down-right' | 'arrows-horizontal' | 'loop-left' | 'arrow-right' | 'arrow-up-right' | 'play'

/** An interview clip. No video files yet: the card shows the still and who is speaking. */
export type Clip = {poster: Image; name: string; role: string}

export type SiteSettings = {
  /** The park's name; the header and hero set each word on its own. */
  name: string
  nav: NavItem[]
}

type ModuleBase = {
  _key: string
  tone?: Tone
  /** In-page anchor (Section options in the Studio) */
  anchor?: string
  /** Which nav item is current while this section is on screen */
  navKey?: string
}

export type HeroModule = ModuleBase & {_type: 'hero'; image: Image; summary: string}

export type StampModule = ModuleBase & {
  _type: 'stamp'
  words: [string, string]
  photo: Image
  /** Cut-out of the people, PNG with transparency */
  people: Image
  stamp: Image
}

export type VisionModule = ModuleBase & {
  _type: 'vision'
  statement: string
  clip?: Clip
  principlesHeading: string
  principles: string[]
}

export type GalleryModule = ModuleBase & {_type: 'gallery'; heading: string; images: Image[]}

export type ParkMapModule = ModuleBase & {_type: 'parkMap'; heading: string}

export type IntroMediaModule = ModuleBase & {_type: 'introMedia'; heading: string[]; body: string; image: Image}

export type MediaFiguresModule = ModuleBase & {
  _type: 'mediaFigures'
  image: Image
  clip?: Clip
  figures: {value: string; label: string}[]
}

export type Card = {image: Image; title: string; latinName?: string; meta?: string}

export type CardCarouselModule = ModuleBase & {_type: 'cardCarousel'; heading: string; cards: Card[]; size?: 'default' | 'large'}

export type KeyListModule = ModuleBase & {_type: 'keyList'; heading: string; items: {title: string; body: string}[]}

export type Change = {topic: string; concern: string; change: string; image: Image; caption: string}

export type ChangesModule = ModuleBase & {
  _type: 'changes'
  heading: string
  intro: string
  changes: Change[]
  source: string
  link: {label: string; href: string}
}

export type IntroSplitModule = ModuleBase & {_type: 'introSplit'; heading: string; body: string}

export type TeamListModule = ModuleBase & {_type: 'teamList'; heading: string; members: {name: string; role: string; href?: string}[]}

export type Module =
  | HeroModule
  | StampModule
  | VisionModule
  | GalleryModule
  | ParkMapModule
  | IntroMediaModule
  | MediaFiguresModule
  | CardCarouselModule
  | KeyListModule
  | ChangesModule
  | IntroSplitModule
  | TeamListModule
