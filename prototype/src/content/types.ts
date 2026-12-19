// The shape of the homepage content. Each module type here maps to a Sanity module the
// Studio will hold (studio/schemas/modules/), named for what it is, not how it looks.
// Images are imported files for now; in the site they become Sanity image fields queried
// with the `image` fragment, and <Img> becomes <SanityImage>.
import type {ImageMetadata} from 'astro'

/** render: an architectural render from the design team's deck; the page gives every render the
    same small contrast lift (--render-contrast) so they sit together. Photos, scans and stills leave it off. */
export type Image = {src: ImageMetadata; alt: string; render?: boolean}

/** A section's background. Consecutive sections with the same tone read as one band. */
export type Tone = 'paper' | 'stone' | 'sage' | 'night'

/** Where a nav item points, plus the colour of its marker. */
export type NavItem = {key: string; label: string; href: string; marker: 'canopy' | 'sage' | 'rust' | 'granite' | 'pebble'; icon: IconName}

export type IconName = 'arrow-up' | 'arrow-down' | 'arrow-down-right' | 'arrows-horizontal' | 'loop-left' | 'arrow-right' | 'arrow-up-right' | 'play' | 'volume-up' | 'volume-mute' | 'plus'

/** An interview clip: the still, who is speaking, and an optional short silent loop (a public
 *  video URL) that plays over the still to show the card is a video. The full interview comes later. */
export type Clip = {poster: Image; name: string; role: string; loop?: string}

export type SiteSettings = {
  /** The park's name; the header and hero set each word on its own. */
  name: string
  nav: NavItem[]
  footer: FooterSettings
}

/** The site footer (Figma 169:344). The Explore column repeats `nav`. */
export type FooterSettings = {
  closingLine: string
  blurb: string
  /** Shown darkened behind the footer */
  background: Image
  columns: {heading: string; items: {label: string; href?: string}[]}[]
  legal: {label: string; href?: string}[]
  credit: {label: string; href?: string}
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

/** One place in the park on a Key elements card: what it is, whether it stays, and a line or two
 *  about it, in the same words as the park map's panel. Facts only where the deck gives them. */
export type ParkElement = {
  name: string
  status: 'kept' | 'new' | 'relocated'
  summary: string
  facts?: {value: string; label: string}[]
  image: Image
  /** The place's key on the park map (stand-in landmarks.json): the card's link opens its panel there */
  place: string
}

export type GalleryModule = ModuleBase & {_type: 'gallery'; heading: string; summary?: string; cards: ParkElement[]}

export type ParkMapModule = ModuleBase & {_type: 'parkMap'; heading: string}

export type IntroMediaModule = ModuleBase & {_type: 'introMedia'; heading: string[]; body: string; image: Image}

export type MediaFiguresModule = ModuleBase & {
  _type: 'mediaFigures'
  image: Image
  clip?: Clip
  figures: {value: string; label: string}[]
}

export type Card = {
  image: Image
  title: string
  latinName?: string
  meta?: string
  /** A drawing on white (the client's tree scans): shown whole, its white taking the card's colour */
  drawing?: boolean
}

export type CardCarouselModule = ModuleBase & {
  _type: 'cardCarousel'
  heading: string
  cards: Card[]
  size?: 'default' | 'large'
  /** Show each card's tree as a turnable 3D model (matched by the card's title), the photo as the fallback */
  treeModels?: boolean
}

/** One tree from the client's scans, drawn as an elevation on a title-block card */
export type SpeciesCard = {
  /** Common name, e.g. Red oak */
  species: string
  botanicalName: string
  /** The tree's tag in the park, as printed on the client's scan, e.g. T139 */
  tag: string
  /** Transparent scan, trimmed to the tree, trunk at the bottom edge */
  image: Image
  /**
   * Height against the tallest tree in the set (0 to 1), so every tree is drawn at one scale.
   * From the client's sheets, which carry no scale bar: see README.
   */
  relativeHeight: number
  /** Where the trunk meets the ground, as a share of the scan's width (0 to 1). The Growing
      trees variant stands every trunk on one line; leave it out to centre the scan. */
  trunk?: number
}

export type SpeciesCardsModule = ModuleBase & {
  _type: 'speciesCards'
  heading: string
  /** One line under the heading, and a button to the page with more (growing trees) */
  summary?: string
  link?: {label: string; href: string}
  /** Who made the scans; shown under the button when set */
  credit?: string
  cards: SpeciesCard[]
}

/** The 3D material studies (modules/materials/scenes) */
export type MaterialModel = 'granite' | 'limestone' | 'clt' | 'fir'

export type MaterialGridModule = ModuleBase & {
  _type: 'materialGrid'
  heading: string
  /** In order: the first two make the top row, the next two the bottom row (set to the right) */
  cards: {title: string; meta?: string; model: MaterialModel; image: Image}[]
}

export type KeyListModule = ModuleBase & {_type: 'keyList'; heading: string; items: {title: string; body: string}[]}

/** A chapter's closing band: heading, one line, and a button to the page with more. */
export type CtaBandModule = ModuleBase & {_type: 'ctaBand'; heading: string; summary: string; link: {label: string; href: string}}

export type Change = {topic: string; concern: string; change: string; image: Image; caption: string}

export type ChangesModule = ModuleBase & {
  _type: 'changes'
  heading: string
  intro: string
  changes: Change[]
  /** A source line under the button; shown only when set */
  source?: string
  link: {label: string; href: string}
}

export type IntroSplitModule = ModuleBase & {_type: 'introSplit'; heading: string; body: string}

export type TeamListModule = ModuleBase & {_type: 'teamList'; heading: string; members: {name: string; role: string; href?: string}[]}

/** The page's closing section: what happens next, the newest updates, and a few common questions. */
export type ClosingModule = ModuleBase & {
  _type: 'closing'
  heading: string
  /** The steps ahead, in order (dates as typed in Figma 177:345, placeholders until the client confirms).
      year, label, image and caption are only shown by the museum timeline (Figma 190:369). */
  steps: {
    title: string
    date?: string
    year?: string
    label?: string
    image?: Image
    caption?: string
    /** The step the project is at today: marked with a dot and aria-current */
    current?: boolean
  }[]
  /** How What's next is drawn: 'rail' (a track with a node per step, the default) or 'museum'
      (tall columns on hairlines, big years, a render and a caption each). A two-option field in
      Sanity later; in the prototype ?timeline=museum or ?timeline=rail overrides it for the visit. */
  timeline?: 'rail' | 'museum'
  voices?: Clip
  updates: {
    heading: string
    /** Newest first. `placeholder` marks rows waiting for real posts. */
    posts: {date: string; title: string; href: string; image?: Image; placeholder?: boolean}[]
    link: {label: string; href: string}
  }
  faq: {
    heading: string
    questions: {question: string; answer: string}[]
    link: {label: string; href: string}
  }
  /** In-page anchors for the two halves the nav points to */
  updatesAnchor: string
  faqAnchor: string
}

export type Module =
  | HeroModule
  | StampModule
  | VisionModule
  | GalleryModule
  | ParkMapModule
  | IntroMediaModule
  | MediaFiguresModule
  | CardCarouselModule
  | SpeciesCardsModule
  | MaterialGridModule
  | KeyListModule
  | CtaBandModule
  | ChangesModule
  | IntroSplitModule
  | TeamListModule
  | ClosingModule
