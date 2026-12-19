// The Park page, Version 2: Slideshow (Figma: "The Park — ALT (elements slideshow)", 328:787).
// Copy comes from the design team's deck (Nov 23, 2026, the map's landmark text), p33 of the
// DDWG Garden email (Dec 15, 2026) and the copy guide's The Park tab. Nothing here is invented:
// unknowns are in [brackets] for the client. In the site this is the Park page document.
import {images} from './images'
import type {Image} from './types'
import heartWinter from '../assets/images/park/render-heart-winter.jpg'
import treeWalk02 from '../assets/images/park/render-tree-walk-02.jpg'
import treeWalk04 from '../assets/images/park/render-tree-walk-04.jpg'
import cafeInterior from '../assets/images/park/render-cafe-interior.jpg'
import washroom from '../assets/images/park/render-washroom.jpg'
import understory15 from '../assets/images/park/render-understory-year15.jpg'
import cafePlanModel from '../assets/images/park/model-cafe-plan.jpg'
import cafeCeilingModel from '../assets/images/park/model-cafe-ceiling.jpg'
import cafeElevation from '../assets/images/park/drawing-cafe-elevation.jpg'
import aerial from '../assets/images/park/photo-aerial.jpg'
import bench from '../assets/images/park/furniture-bench.jpg'
import treeWalkRail from '../assets/images/park/furniture-tree-walk-rail.jpg'
import planPark from '../assets/images/park/plan-park.jpg'
import planHeart from '../assets/images/park/plan-heart.jpg'
import waterFeature from '../assets/images/park/detail-granite-water-feature.jpg'
import platform from '../assets/images/park/detail-limestone-performance-platform.jpg'
import bouldersHeart from '../assets/images/park/detail-seating-boulders-heart.jpg'
import boulders from '../assets/images/park/detail-seating-boulders.jpg'
import movableSeating from '../assets/images/park/detail-movable-seating.jpg'
import picnicTable from '../assets/images/park/detail-picnic-table.jpg'
import linearBench from '../assets/images/park/detail-linear-bench.jpg'
import sandstonePlan from '../assets/images/park/detail-red-sandstone-bench-plan.jpg'
import fence from '../assets/images/park/detail-restoration-fence.jpg'
import enclosure from '../assets/images/park/detail-learning-forest-enclosure.jpg'
import treePathSeating from '../assets/images/park/detail-tree-path-seating.jpg'
import gravelPath from '../assets/images/park/detail-gravel-path-today.jpg'
import seatWall from '../assets/images/park/detail-gateway-seat-wall.jpg'
// More from the deck (Nov 23, 2026): drawings and renders by page
import heartAerial from '../assets/images/park/plan-heart-aerial.jpg' // p22
import heartElements from '../assets/images/park/diagram-heart-elements.jpg' // p28
import heartSpace from '../assets/images/park/diagram-heart-space.jpg' // p60
import heartToday from '../assets/images/park/photo-heart-today.jpg' // p61
import treeWalkPlan from '../assets/images/park/plan-tree-walk.jpg' // p12
import cafeFurniture from '../assets/images/park/plan-cafe-furniture.jpg' // p41
import cafeRoof from '../assets/images/park/plan-cafe-roof.jpg' // p43
import cafeSection from '../assets/images/park/section-cafe.jpg' // p44
import cafeRosette from '../assets/images/park/drawing-cafe-rosette.jpg' // p36
import washroomPlan from '../assets/images/park/plan-washroom.jpg' // p48
import cafeSite from '../assets/images/park/study-cafe-site.jpg' // p58
import understory5 from '../assets/images/park/render-understory-year5.jpg' // p9
import plantingPlan from '../assets/images/park/plan-planting-communities.jpg' // p7
import savanna from '../assets/images/park/drawing-savanna-planting.jpg' // p54
import gardenPlan from '../assets/images/park/plan-commemorative-garden.jpg' // p19
import fountainGarden from '../assets/images/park/detail-fountain-garden.jpg' // p19, cropped
import labyrinth from '../assets/images/park/detail-labyrinth.jpg' // p19, cropped
import tapestry from '../assets/images/park/detail-tapestry-garden.jpg' // p19, cropped

const img = (src: Image['src'], alt: string): Image => ({src, alt})
const render = (src: Image['src'], alt: string): Image => ({src, alt, render: true})

export const parkImages = {
  heartWinter: render(heartWinter, 'The Heart on a snowy evening, lights strung through the bare trees and people walking the paths'),
  treeWalk02: render(treeWalk02, 'Two people walk the raised Tree Walk through tall grasses and understory planting'),
  treeWalk04: render(treeWalk04, 'The Tree Walk seen from above, threading between leafy branches'),
  cafeInterior: render(cafeInterior, 'Inside the café: a timber ceiling folded into rosettes over curved red seating and wide windows onto the park'),
  washroom: render(washroom, 'The washroom pavilion: curved rust-red walls under a round timber roof'),
  understory15: render(understory15, 'Years on, the restoration planting has grown into a young understory under the mature trees'),
  cafePlanModel: img(cafePlanModel, 'A physical model of the café plan, its curved rooms cut in timber and terracotta'),
  cafeCeilingModel: img(cafeCeilingModel, 'A physical model of the café’s timber ceiling, folded into rosettes'),
  cafeElevation: img(cafeElevation, 'Elevation drawing of the café pavilion set between two large trees'),
  aerial: img(aerial, 'Queen’s Park North today, from above: a dense canopy with paths crossing it'),
  bench: img(bench, 'A timber park bench with a backrest and metal legs'),
  treeWalkRail: img(treeWalkRail, 'A drawing of a curved section of the Tree Walk with its timber handrail and mesh guard'),
  planPark: img(planPark, 'Plan of the park: the running path circles it, with the elevated tree path, flexible lawns and the commemorative garden marked'),
  planHeart: img(planHeart, 'Plan of the Heart: the flexible plaza, seating boulders, movable seating, performance platform, interactive water feature, and the café and washroom'),
  waterFeature: img(waterFeature, 'A drawing of the interactive water feature: dark granite pavers spreading into stepping stones'),
  platform: img(platform, 'A drawing of the performance platform: a low plane of pale limestone pavers'),
  bouldersHeart: img(bouldersHeart, 'A drawing of seating boulders scattered through planting beside a path'),
  boulders: img(boulders, 'Seating boulders in pale limestone and dark granite'),
  movableSeating: img(movableSeating, 'Movable round tables and chairs in pale green'),
  picnicTable: img(picnicTable, 'A timber picnic table with built-in benches'),
  linearBench: img(linearBench, 'A long timber bench with a backrest'),
  sandstonePlan: img(sandstonePlan, 'Plan of the Garden of Service and Reflection: the red sandstone bench, the reflecting pool and the labyrinth'),
  fence: img(fence, 'A drawing of the low timber fence that protects new planting in the restoration zones'),
  enclosure: img(enclosure, 'A drawing of the Learning Forest’s enclosure: a long timber rail with a mesh guard'),
  treePathSeating: img(treePathSeating, 'A drawing of fixed timber seating on a pale stone pad along the tree path'),
  gravelPath: img(gravelPath, 'The gravel running path today, under mature trees'),
  seatWall: img(seatWall, 'A curved gateway seat wall in limestone with a timber seat'),
  heartAerial: img(heartAerial, 'The Heart from above: the plaza under the trees, with the grove, the water feature and the café around it'),
  heartElements: img(heartElements, 'Diagram of the Heart: the planting that defines it, with the café and washroom nearby'),
  heartSpace: img(heartSpace, 'Diagram of the centre of the park over time: the bandstand, the sculpture plaza, and people brought back to the centre'),
  heartToday: img(heartToday, 'The centre of the park today: the King Edward VII sculpture on a paved oval, with people walking past'),
  treeWalkPlan: img(treeWalkPlan, 'Plan of the Tree Walk winding between the mature trees of the Learning Forest'),
  cafeFurniture: img(cafeFurniture, 'Furniture plan of the café: rounded rooms with tables and seating'),
  cafeRoof: img(cafeRoof, 'Roof plan of the café: a scalloped outline with rosette skylights'),
  cafeSection: img(cafeSection, 'Section through the café, from the timber roof down to the lower level'),
  cafeRosette: img(cafeRosette, 'Line drawing of the café roof’s rosette geometry on green'),
  washroomPlan: img(washroomPlan, 'Plan of the round washroom pavilion'),
  cafeSite: img(cafeSite, 'Aerial study of the café site beside the centre of the park, its outline dashed'),
  understory5: render(understory5, 'Year 5: the savanna planting established under the trees, with people resting on the lawn'),
  plantingPlan: img(plantingPlan, 'Plan of the planting communities: savanna and meadow, Learning Forest, forest edge, gardens and lawn'),
  savanna: img(savanna, 'Illustration of White Oak Savanna plants: grasses, sedges, wildflowers and oak leaves'),
  gardenPlan: img(gardenPlan, 'Plan of the Commemorative Garden: the Tapestry Garden, the Fountain Garden, the labyrinth and the Garden of Service and Reflection'),
  fountainGarden: img(fountainGarden, 'Plan detail of the Fountain Garden around the reimagined Austin Floyd Fountain'),
  labyrinth: img(labyrinth, 'Plan detail of the labyrinth among the trees'),
  tapestry: img(tapestry, 'Plan detail of the Tapestry Garden and its trellis'),
}
const p = parkImages

/** How a picture sits in its frame: a render or photo fills it; a drawing or a cut-out detail sits whole on white */
export type PlateKind = 'render' | 'drawing'
export type Plate = {image: Image; caption: string; kind: PlateKind}
export type Fact = {label: string; value: string}
export type Feature = {name: string; body: string; image?: Image}

export type ParkElement = {
  /** Anchor on this page */
  key: string
  name: string
  /** The map landmark "Show on the map" opens (park-map's landmarks) */
  place: string
  status: 'Kept' | 'New'
  /** Beat 1: the full-bleed slide */
  hero: Image
  /** One line, in the corner card above the clip */
  line: string
  /** The corner's looping clip. Stand-ins: a slow camera move over a second render, made by us */
  clip: {src: string; poster: string; label: string}
  /** Beat 2: the sheet that scrolls up over the slide */
  lead: string
  body: string[]
  /** A little more from the deck, for the immersive variant */
  more?: string[]
  facts: Fact[]
  features?: Feature[]
  gallery: Plate[]
  /** Where the copy comes from (for the client review, not shown) */
  source: string
}

export const park = {
  title: 'The Park',
  intro:
    'Queen’s Park North keeps what people love about it: the big trees, the open lawns and the paths that cross it. Here is what is new, and where it goes.',
  facts: [
    {label: 'Where', value: 'The north part of Queen’s Park, between Hoskin Avenue and Wellesley Street'},
    {label: 'Places on the map', value: '19'},
    {label: 'Key elements', value: '6'},
    {label: 'Trees', value: 'Over 350'},
  ] satisfies Fact[],
  opening: images.treeWalkBoulders,

  // p33 of the DDWG Garden email (Dec 15, 2026)
  plans: {
    heading: 'A quiet park with a busy heart.',
    summary: 'Quiet gardens and forest edges sit around the park, and activity gathers at its centre.',
    items: [
      {
        title: 'The Park',
        image: p.planPark,
        body: 'The trees and softscape areas will continue to be the defining feature of Queen’s Park North. Ecological restoration strategies are intended to create the conditions for the next generation of hundred plus year old trees. Popular open lawn spaces are maintained, and care has been taken to create new circulation routes that connect multiple areas.',
      },
      {
        title: 'The Heart',
        image: p.planHeart,
        body: 'Animation and activity are concentrated in the centre, where people can gather away from the sensitive root zones. Multiple programs overlap, providing multiple reasons for visitors to spend time here instead of just passing through.',
      },
    ],
  },

  elementsHeading: 'The six key elements.',
  elements: [
    {
      key: 'the-heart',
      name: 'The Heart',
      place: 'the-heart',
      status: 'New',
      hero: images.heartTables,
      line: 'The centre of the park, where activity gathers.',
      clip: {src: '/video/park/heart.mp4', poster: '/video/park/heart.jpg', label: 'The lawn beside the Heart'},
      lead: 'The centre of the park, where activity is concentrated, with planting pushing in to define the space.',
      body: [
        'Program elements read as extensions of the landscape that emerge as they approach the Heart. People can gather here, away from the sensitive root zones, and the programs overlap, so there are many reasons to stay instead of just passing through.',
        'Limestone and granite, chosen to age gracefully, recall where Southern Ontario’s limestone meets the Canadian Shield.',
      ],
      facts: [
        {label: 'Where', value: 'Centre of the park'},
        {label: 'Stone', value: 'Limestone and granite'},
        {label: 'Plaza', value: 'Permeable, resin-bound'},
        {label: 'Seating', value: 'Boulders and movable furniture'},
      ],
      features: [
        {name: 'Interactive water feature', body: 'An undulating landscape of moving water, jets and fog.', image: p.waterFeature},
        {name: 'Performance platform', body: 'A simple plane at seat-wall height that grows out of the planting, for small musical performances and civic happenings.', image: p.platform},
        {name: 'Seating boulders', body: 'Boulders set in and near the planting, inviting people to explore the restoration planting around the Heart.', image: p.boulders},
        {name: 'Permeable tree grove', body: 'A grove with movable seating, on axis with the Heart and the performance platform. The furniture can be rearranged for the season, the time of day or the kind of gathering.', image: p.movableSeating},
      ],
      gallery: [
        {image: images.heartTables, caption: 'Tables and movable chairs under the trees', kind: 'render'},
        {image: images.heartLawn, caption: 'The lawn beside the Heart', kind: 'render'},
        {image: p.heartWinter, caption: 'The Heart in winter', kind: 'render'},
        {image: p.heartAerial, caption: 'The Heart from above', kind: 'render'},
        {image: p.heartToday, caption: 'The centre of the park today', kind: 'render'},
        {image: p.planHeart, caption: 'Plan of the Heart', kind: 'drawing'},
        {image: p.heartElements, caption: 'Planting defines the space', kind: 'drawing'},
        {image: p.heartSpace, caption: 'Bringing people back to the centre', kind: 'drawing'},
        {image: p.waterFeature, caption: 'Interactive water feature, granite', kind: 'drawing'},
        {image: p.platform, caption: 'Performance platform, limestone', kind: 'drawing'},
        {image: p.bouldersHeart, caption: 'Seating boulders in the planting', kind: 'drawing'},
      ],
      more: [
        'For most of the park’s history, its centre held people: a bandstand stood here from 1884 to 1961, and the King Edward VII sculpture from 1969. The new Heart brings people back to the centre.',
        'The performance platform sits on axis with the Heart, the movable seating in the grove and the popular Al Purdy lawn beyond. The tallest things here are the trees and the new café.',
      ],
      source: 'Deck pages 21 to 31, 55, 60; DDWG Garden email p33',
    },
    {
      key: 'tree-walk',
      name: 'Tree Walk',
      place: 'tree-walk',
      status: 'New',
      hero: images.treeWalkFamily,
      line: 'An elevated path that rises gently through the Learning Forest.',
      clip: {src: '/video/park/tree-walk.mp4', poster: '/video/park/tree-walk.jpg', label: 'Above the Tree Walk'},
      lead: 'An elevated path that rises gently through the Learning Forest, shaped to pass the park’s large mature trees and the new understory below.',
      body: [
        'Rising at an accessible slope, the view changes constantly as visitors wind along the route.',
        'The outlook at the walk’s highest point is a new gathering space in a clearing of the forest. Fixed seating offers a moment of rest, and open space allows for lectures or small gatherings.',
        'Planting around the walk is inspired by Indigenous companion planting. Oaks support moth and butterfly larvae, flowering shrubs give early nectar to pollinators, and fallen wood shelters amphibians and small mammals.',
        'After public engagement, the walk was shortened from 181 m to 116 m and lowered to 2.7 m at its highest point.',
      ],
      facts: [
        {label: 'Length', value: '116 m'},
        {label: 'Highest point', value: '2.7 m'},
        {label: 'Width', value: '2 m'},
        {label: 'Slope', value: '5%'},
      ],
      gallery: [
        {image: images.treeWalkFamily, caption: 'Looking out from the walk', kind: 'render'},
        {image: p.treeWalk02, caption: 'Through the Learning Forest', kind: 'render'},
        {image: images.treeWalkBoulders, caption: 'Past boulders and new understory', kind: 'render'},
        {image: p.treeWalk04, caption: 'From the canopy', kind: 'render'},
        {image: images.treeWalkCanopy, caption: 'Through the leaves', kind: 'render'},
        {image: p.treeWalkPlan, caption: 'Plan through the Learning Forest', kind: 'drawing'},
        {image: p.treeWalkRail, caption: 'Handrail and guard', kind: 'drawing'},
        {image: p.treePathSeating, caption: 'Fixed seating along the path', kind: 'drawing'},
        {image: p.enclosure, caption: 'Learning Forest enclosure', kind: 'drawing'},
      ],
      more: [
        'The length and run are set for the experience: visitors get high up at a critical moment, a clearing in the forest.',
        'Sedges give nesting material and seeds to birds and small mammals, and new trees ensure the forest’s long-term success. Downed wood gives amphibians cool spaces in summer and mammals warm tunnels in winter.',
      ],
      source: 'Deck pages 11 to 16; homepage FAQ',
    },
    {
      key: 'cafe',
      name: 'Café and washrooms',
      place: 'cafe-and-washrooms',
      status: 'New',
      hero: images.cafeExterior,
      line: 'An elegant timber café, with a washroom within view of the Heart.',
      clip: {src: '/video/park/cafe.mp4', poster: '/video/park/cafe.jpg', label: 'Inside the café'},
      lead: 'An elegant timber café that sits in harmony with its site, with views out to the landscape around it, and a washroom within view of the Heart.',
      body: [
        'The café aims for indoor and outdoor seating through the seasons and a simple year-round menu that is accessible to all: a destination and a pit stop.',
        'It sits southeast of the Heart, in an area without mature trees, and is placed to keep clear of the subway tunnel below. A handful of young trees planted in 2019 are candidates for transplanting elsewhere in the park.',
        'Council capped the café at 2,700 sq ft above ground. Separate washrooms keep the footprint off tree roots.',
      ],
      facts: [
        {label: 'Where', value: 'Southeast of the Heart'},
        {label: 'Size', value: 'Up to 2,700 sq ft above ground'},
        {label: 'Structure', value: 'Timber'},
        {label: 'Seating', value: 'Indoor and outdoor'},
      ],
      features: [
        {name: 'Café', body: 'Indoor and outdoor seating through the seasons, and a simple year-round menu.', image: p.cafeElevation},
        {name: 'Washroom', body: 'A separate pavilion within view of the Heart, kept off the tree roots.', image: p.washroomPlan},
      ],
      gallery: [
        {image: images.cafeExterior, caption: 'The café across the plaza', kind: 'render'},
        {image: p.cafeInterior, caption: 'Inside the café', kind: 'render'},
        {image: p.washroom, caption: 'The washroom pavilion', kind: 'render'},
        {image: p.cafeElevation, caption: 'Elevation', kind: 'drawing'},
        {image: p.cafeSection, caption: 'Section', kind: 'drawing'},
        {image: p.cafeFurniture, caption: 'Furniture plan', kind: 'drawing'},
        {image: p.cafeRoof, caption: 'Roof plan', kind: 'drawing'},
        {image: p.cafePlanModel, caption: 'Model, plan', kind: 'render'},
        {image: p.cafeCeilingModel, caption: 'Model, ceiling', kind: 'render'},
        {image: p.cafeRosette, caption: 'The roof’s rosette geometry', kind: 'render'},
        {image: p.washroomPlan, caption: 'Washroom plan', kind: 'drawing'},
        {image: p.cafeSite, caption: 'The site, a place of amenity with minimal root activity', kind: 'render'},
      ],
      more: [
        'The bandstand and washrooms once stood in the centre of the park. The café’s site has a long history of amenity and minimal root activity.',
        'The team strives for a light touch, keeping the building’s impact low during construction and through the café’s long-term operation.',
      ],
      source: 'Deck pages 32 to 36, 58 and the café tree impact diagram; homepage FAQ',
    },
    {
      key: 'commemorative-garden',
      name: 'Commemorative Garden',
      place: 'commemorative-garden',
      status: 'New',
      hero: images.commemorative,
      line: 'A series of garden rooms, made smaller to protect tree roots.',
      clip: {src: '/video/park/commemorative.mp4', poster: '/video/park/commemorative.jpg', label: 'In the garden rooms'},
      lead: 'A series of garden rooms: a place for exploration, respite and enjoyment for all.',
      body: [
        'The rooms are the Tapestry Garden, the Fountain Garden around the reimagined Austin Floyd Fountain, a labyrinth, and the Garden of Service and Reflection.',
        'A rose garden makes space for quiet reading and contemplation. Roses in soft, muted colours are paired with blues such as lavender and nepeta.',
        'In the plan revised for Council, the rooms were repositioned and reduced to limit impacts on tree roots and protection zones.',
      ],
      facts: [
        {label: 'Garden rooms', value: 'Tapestry, Fountain, Labyrinth, Service and Reflection'},
        {label: 'Fountain', value: 'Austin Floyd, reimagined'},
        {label: 'Bench', value: 'Red sandstone'},
      ],
      features: [
        {name: 'Tapestry Garden', body: 'A garden room with a trellis structure, meadow and enhanced planting, and new trees.', image: p.tapestry},
        {name: 'Fountain Garden', body: 'A garden room around the reimagined Austin Floyd Fountain, made slightly smaller to reduce impacts on tree roots.', image: p.fountainGarden},
        {name: 'Labyrinth', body: 'Shifted away from roots and reduced slightly.', image: p.labyrinth},
        {name: 'Garden of Service and Reflection', body: 'A reflecting pool and a red sandstone bench, reworked to avoid dead ends and to connect through to Wellesley Street.', image: p.sandstonePlan},
      ],
      gallery: [
        {image: images.commemorative, caption: 'Among the flowering shrubs', kind: 'render'},
        {image: p.gardenPlan, caption: 'Plan of the garden rooms', kind: 'drawing'},
        {image: p.tapestry, caption: 'Tapestry Garden', kind: 'drawing'},
        {image: p.fountainGarden, caption: 'Fountain Garden', kind: 'drawing'},
        {image: p.labyrinth, caption: 'Labyrinth', kind: 'drawing'},
        {image: p.sandstonePlan, caption: 'Garden of Service and Reflection, plan', kind: 'drawing'},
      ],
      more: ['It is a garden of focus and return, where repetition and order encourage attention and reflection: a place for the senses through the seasons, with moments of pause.'],
      source: 'Deck pages 17 to 20',
    },
    {
      key: 'lawns',
      name: 'Lawns and Active Loop',
      place: 'flexible-lawn',
      status: 'Kept',
      hero: images.understoryYear1,
      line: 'Open lawns kept, and one continuous running loop.',
      clip: {src: '/video/park/lawns.mp4', poster: '/video/park/lawns.jpg', label: 'On the Active Loop'},
      lead: 'The popular open lawns are kept and made more inviting, and the running path that circles the park becomes one continuous loop.',
      body: [
        'Picnic tables dot the softscape, in groups and on their own.',
        'Today the running path is a loosely defined gravel path. The improved path is immersed in planting, inviting people to walk, run, or pause on fixed seating along the way.',
        'The planting gives a sense of enclosure while staying porous, connecting to the gateways and lawns with views in and out. At the entrances, gateway seat walls give people a place to pause.',
      ],
      facts: [
        {label: 'Lawns', value: 'Kept'},
        {label: 'Running path', value: 'One continuous loop'},
        {label: 'Loop', value: 'About 840 m, measured from the concept plan'},
        {label: 'Seating', value: 'Fixed and movable'},
      ],
      features: [
        {name: 'Flexible lawn', body: 'Popular open lawns are kept, and the lawn is improved and made more inviting.', image: p.picnicTable},
        {name: 'Running path', body: 'Kept and improved, as one continuous loop, with fixed seating along the way.', image: p.linearBench},
        {name: 'Welcome and wayfinding', body: 'At the north entrance off Hoskin Avenue, and gateway seat walls at the entrances.', image: p.seatWall},
      ],
      gallery: [
        {image: images.understoryYear1, caption: 'The open lawn', kind: 'render'},
        {image: images.activeLoop, caption: 'The Active Loop', kind: 'render'},
        {image: p.gravelPath, caption: 'The gravel path today', kind: 'render'},
        {image: p.aerial, caption: 'The park today, from above', kind: 'render'},
        {image: p.picnicTable, caption: 'Picnic table', kind: 'drawing'},
        {image: p.linearBench, caption: 'Bench along the path', kind: 'drawing'},
        {image: p.seatWall, caption: 'Gateway seat wall', kind: 'drawing'},
        {image: p.bench, caption: 'Fixed seating', kind: 'drawing'},
      ],
      more: ['The planting along the loop is inspired by the leading edge of a succession forest meeting a field.'],
      source: 'Deck pages 4, 5, 8, 55, 67, 68',
    },
    {
      key: 'restoration',
      name: 'Restoration',
      place: 'restoration-zones',
      status: 'New',
      hero: p.understory15,
      line: 'Planting modelled on a White Oak Savanna.',
      clip: {src: '/video/park/restoration.mp4', poster: '/video/park/restoration.jpg', label: 'New understory planting'},
      lead: 'Planting modelled on a White Oak Savanna, to grow the next generation of hundred-year-old trees.',
      body: [
        'In the first year, temporary fences go up, understory species are planted and invasives are removed. A platform lets visitors step into the zone and could carry interpretive material.',
        'By year five the savanna is established and young trees are growing, and the public has watched the process all along.',
      ],
      facts: [
        {label: 'Model', value: 'White Oak Savanna'},
        {label: 'Year one', value: 'Understory planted, invasives removed'},
        {label: 'Year five', value: 'Savanna established'},
      ],
      gallery: [
        {image: images.understoryYear1, caption: 'Year 1', kind: 'render'},
        {image: p.understory5, caption: 'Year 5', kind: 'render'},
        {image: p.understory15, caption: 'Year 15', kind: 'render'},
        {image: p.plantingPlan, caption: 'Planting communities', kind: 'drawing'},
        {image: p.savanna, caption: 'White Oak Savanna planting palette', kind: 'drawing'},
        {image: images.treeWalkBoulders, caption: 'New understory along the Tree Walk', kind: 'render'},
        {image: p.fence, caption: 'Temporary fence', kind: 'drawing'},
      ],
      more: [
        'Queen’s Park sits on sandy loam left by ancient glacial lakes, conditions close to what oak savanna prefers. The region once supported oak and pine, and the savanna model suits today’s soils and copes well in the city.',
        'By year fifteen the temporary fences may come down, the meadow is well established and the next generation of trees is beginning to succeed. White Oak is also considered more resistant to oak wilt than the Red Oaks that are the park’s largest trees today.',
      ],
      source: 'Deck pages 7 to 10, 54',
    },
  ] satisfies ParkElement[],

  seasons: {
    heading: 'A park for every season',
    body: 'The vision calls for a place for people and nature throughout the seasons. The café aims for indoor and outdoor seating all year, with a simple menu that is accessible to all. [Please add what the park offers in winter.]',
    image: p.heartWinter,
  },

  next: {label: 'The Trees', summary: 'Over 350 trees, some older than the park itself.', href: '/#the-trees'},
}
