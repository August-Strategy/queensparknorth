// Homepage content, copied from the Figma layout (homepage, node 160:678). In the site this
// is the Home page document: a list of modules the editor can reorder.
import {images} from './images'
import type {Module, SiteSettings} from './types'

export const settings: SiteSettings = {
  name: 'Queen’s Park North',
  nav: [
    {key: 'the-park', label: 'The Park', href: '#the-park', marker: 'canopy', icon: 'arrow-up'},
    {key: 'the-trees', label: 'The Trees', href: '#the-trees', marker: 'sage', icon: 'arrow-down-right'},
    {key: 'facts', label: 'Facts and FAQ', href: '#shaped-by-toronto', marker: 'rust', icon: 'arrows-horizontal'},
    {key: 'updates', label: 'Updates', href: '#made-here', marker: 'pebble', icon: 'loop-left'},
  ],
}

const inThePark = 'In the park today'
const proposed = 'Proposed planting'
const repurposed = 'Repurposed for new use'

export const modules: Module[] = [
  {
    _type: 'hero',
    _key: 'hero',
    image: images.treeWalkFamily,
    summary:
      'Over 350 trees, some older than the park itself. The renewal of Queen’s Park North is planned around keeping them, caring for them and passing them on, so the park stays a shared place for the city.',
  },
  {
    _type: 'stamp',
    _key: 'trees-people',
    tone: 'stone',
    words: ['Trees', 'People'],
    photo: images.stampTrees,
    people: images.stampPeople,
    stamp: images.stamp,
  },
  {
    _type: 'vision',
    _key: 'vision',
    anchor: 'the-park',
    navKey: 'the-park',
    statement:
      'An extraordinary place for people and nature throughout the seasons, that respects the existing trees and heritage of Queen’s Park North, fosters a safe and welcoming environment, and showcases excellence in design, ecological stewardship, education, animation and collaborative governance.',
    clip: {poster: images.janet, name: 'Janet Rosenberg', role: 'Founding Principal of Janet Rosenberg & Studio'},
    principlesHeading: 'Guiding Principles',
    principles: [
      'Protect and enhance the trees.',
      'Respect the cultural and natural heritage of Queen’s Park North.',
      'Enhance the visitor experience and animate the park year-round through improved amenities and modest programming.',
      'Incorporate Indigenous ways of knowing and being.',
      'Implement ecological and sustainable practices that restore the land and support ecological health and biodiversity.',
      'Maintain Queen’s Park as a public space and place for respite and civic life – welcoming to all.',
      'Strengthen relationship between public space and institutional and community partners.',
    ],
  },
  {
    _type: 'gallery',
    _key: 'key-elements',
    navKey: 'the-park',
    heading: 'Key elements',
    images: [images.treeWalkFamily, images.heartTables, images.heartLawn, images.commemorative, images.kingEdward],
  },
  {_type: 'parkMap', _key: 'map', navKey: 'the-park', heading: 'Explore the park'},
  {
    _type: 'introMedia',
    _key: 'trees-intro',
    tone: 'sage',
    anchor: 'the-trees',
    navKey: 'the-trees',
    heading: ['Over 350 trees.', 'Some older than the park.'],
    body: 'Queen’s Park North opened in 1860, and some of its trees were already here. The plan starts from them. Where new things go, how big they are and how they are built were all shaped around the trees.',
    image: images.activeLoop,
  },
  {
    _type: 'mediaFigures',
    _key: 'trees-figures',
    tone: 'sage',
    navKey: 'the-trees',
    image: images.understoryYear1,
    // Stand-in still and speaker from the layout; swap for the real interview.
    clip: {poster: images.understoryYear15, name: 'Dana Whitfield', role: 'Consulting Arborist, Urban Forest Innovations'},
    figures: [
      {value: '350+', label: 'Trees in the park'},
      {value: '1860', label: 'The year the park opened'},
      {value: '15 yrs', label: 'For new understory to establish'},
    ],
  },
  {
    _type: 'cardCarousel',
    _key: 'species',
    tone: 'sage',
    navKey: 'the-trees',
    heading: 'Species',
    cards: [
      {image: images.redOak, title: 'Red oak', latinName: 'Quercus rubra', meta: inThePark},
      {image: images.norwayMaple, title: 'Norway maple', latinName: 'Acer platanoides', meta: inThePark},
      {image: images.planetree, title: 'London planetree', latinName: 'Platanus × acerifolia', meta: inThePark},
      {image: images.honeyLocust, title: 'Honey locust', latinName: 'Gleditsia triacanthos', meta: inThePark},
      {image: images.elm, title: 'Elm', latinName: 'Ulmus sp.', meta: inThePark},
      {image: images.yellowwood, title: 'Yellowwood', latinName: 'Cladrastis kentukea', meta: inThePark},
      {image: images.whiteOak, title: 'White oak', latinName: 'Quercus alba', meta: proposed},
      {image: images.sugarMaple, title: 'Sugar maple', latinName: 'Acer saccharum', meta: proposed},
      {image: images.tulipTree, title: 'Tulip tree', latinName: 'Liriodendron tulipifera', meta: proposed},
      {image: images.hackberry, title: 'Hackberry', latinName: 'Celtis occidentalis', meta: proposed},
    ],
  },
  {
    _type: 'keyList',
    _key: 'protection',
    tone: 'sage',
    navKey: 'the-trees',
    heading: 'How the trees are protected',
    items: [
      {title: 'Mapped first', body: 'Arborists mapped every tree’s protection zone before anything new was placed.'},
      {title: 'Built around the roots', body: 'The café sits on a former plaza with no mature trees.'},
      {title: 'Lawns kept open', body: 'Restoration planting was cut by about a third to keep the lawns people use.'},
    ],
  },
  {
    _type: 'changes',
    _key: 'shaped-by-toronto',
    anchor: 'shaped-by-toronto',
    navKey: 'facts',
    heading: 'Shaped by Toronto.',
    intro:
      'Over three rounds of public engagement, from July 2025 to December 2026, more than 600 people met in the park. Focus groups and working sessions brought in community groups, the Nations and neighbouring institutions. The plan changed because of what they said.',
    changes: [
      {
        topic: 'The Tree Walk',
        concern: 'People worried the raised path through the Learning Forest was too big for one of the most delicate parts of the park.',
        change: 'The path was shortened from 181 m to 116 m and lowered to 2.7 m at its highest point. It now protects the habitat below while still inviting people to learn.',
        image: images.treeWalkBoulders,
        caption: 'Concept render, Tree Walk',
      },
      {
        topic: 'Lawns and planting',
        concern: 'People welcomed more planting, but not at the cost of the open lawns they use every day.',
        change: 'Restoration planting was reduced or removed in some areas by about a third, keeping more lawn and the most popular gathering spots.',
        image: images.understoryYear1,
        caption: 'Concept render, Learning Forest',
      },
      {
        topic: 'Buildings in the park',
        concern: 'Early plans added a kiosk and a Workshop to the café and washrooms. People felt that was too many buildings.',
        change: 'Both were removed. The Workshop’s community and cultural programming was well liked, so the café will make room for it.',
        image: images.heartTables,
        caption: 'Concept render, The Heart',
      },
      {
        topic: 'The café',
        concern: 'People asked where the café would go, how big it would be, and why the washrooms stand apart.',
        change: 'A site study weighed tree impact first. The chosen site has no existing mature trees, and Council capped the café at 2,700 sq ft above ground. Separate washrooms keep the footprint off tree roots.',
        image: images.cafeExterior,
        caption: 'Concept render, Café',
      },
    ],
    source: 'Source: City of Toronto engagement summary',
    link: {label: 'Read all', href: '#shaped-by-toronto'},
  },
  {
    _type: 'introSplit',
    _key: 'made-here',
    tone: 'night',
    anchor: 'made-here',
    navKey: 'updates',
    heading: 'Made here.',
    body: 'Queen’s Park North is being designed by a team led by Janet Rosenberg & Studio and Shim-Sutcliffe Architects, with an Indigenous design lead, arborists and ecologists alongside. The park is meant to grow the next generation of 100-year-old trees, so its materials are chosen to last and age well: limestone and granite in the landscape, and a timber café of Douglas fir and cross-laminated timber, with brick, terracotta and repurposed clay pipes.',
  },
  {
    _type: 'cardCarousel',
    _key: 'materials',
    tone: 'night',
    navKey: 'updates',
    heading: 'Materials',
    size: 'large',
    cards: [
      {image: images.brick, title: 'Brick & Terracotta', meta: repurposed},
      {image: images.clay, title: 'Clay Pipes', meta: repurposed},
      {image: images.clt, title: 'Cross-laminated timber (CLT)', meta: repurposed},
      {image: images.fir, title: 'Vertical Douglas Fir', meta: repurposed},
    ],
  },
  {
    _type: 'teamList',
    _key: 'design-team',
    tone: 'night',
    navKey: 'updates',
    heading: 'Design team',
    members: [
      {name: 'Janet Rosenberg & Studio', role: 'Landscape architecture'},
      {name: 'Shim-Sutcliffe Architects', role: 'Architecture'},
      {name: 'Trophic Design', role: 'Indigenous design lead'},
      {name: 'Urban Forest Innovations', role: 'Urban forestry'},
      {name: 'Cohen & Master', role: 'Arborists'},
      {name: 'Dougan Ecology', role: 'Ecologists'},
      {name: 'ERA Architects', role: 'Cultural heritage'},
      {name: 'art+public unltd', role: 'Public art'},
      {name: 'VBK', role: 'Lighting design'},
      {name: 'Dan Euser Waterarchitecture', role: 'Water feature'},
      {name: 'faet lab', role: 'Structural engineering'},
      {name: 'CivilGO', role: 'Civil engineering'},
    ],
  },
]
