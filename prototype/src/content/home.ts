// Homepage content, copied from the Figma layout (homepage, node 160:678). In the site this
// is the Home page document: a list of modules the editor can reorder.
import {images} from './images'
import type {Module, SiteSettings} from './types'

export const settings: SiteSettings = {
  name: 'Queen’s Park North',
  nav: [
    {key: 'the-park', label: 'The Park', href: '#the-park', marker: 'canopy', icon: 'arrow-down'},
    {key: 'the-trees', label: 'The Trees', href: '#the-trees', marker: 'sage', icon: 'arrow-down-right'},
    {key: 'heard', label: 'What we heard', href: '#what-we-heard', marker: 'rust', icon: 'arrows-horizontal'},
    {key: 'made', label: 'Made in Canada', href: '#made-in-canada', marker: 'granite', icon: 'arrow-up'},
    {key: 'informed', label: 'Stay informed', href: '#stay-informed', marker: 'pebble', icon: 'arrow-right'},
  ],
  // Copy as typed in Figma (footer, 169:344); the contact line and the owner are still to come
  footer: {
    closingLine: 'See you in the park.',
    blurb:
      'An extraordinary place for people and nature throughout the seasons, that respects the existing trees and heritage of Queen’s Park North.',
    background: images.footerTree,
    columns: [
      {heading: 'Contact', items: [{label: 'City of Toronto'}, {label: 'Details to come'}]},
      {heading: 'Design team', items: [{label: 'Janet Rosenberg & Studio'}, {label: 'Shim-Sutcliffe Architects'}]},
    ],
    legal: [{label: '© 2027 Owner to confirm'}, {label: 'Accessibility'}, {label: 'Privacy'}],
    credit: {label: 'Site by August'},
  },
}

export const modules: Module[] = [
  {
    _type: 'hero',
    _key: 'hero',
    image: images.treeWalkFamily,
    summary:
      'Dedicated in 1860, Queen’s Park North is known for its mature canopy and as a place for civic life and demonstration. Its renewal is planned around keeping its 350+ trees, caring for them and passing them on, so the park stays a shared place for the city.',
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
    clip: {poster: images.janet, loop: '/video/qpn-interview-loop-01-janet.mp4', name: 'Janet Rosenberg', role: 'Founding Principal of Janet Rosenberg & Studio'},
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
    heading: 'The park you love, kept and made better.',
    summary: 'The open lawns and the running loop stay. New places are fitted around what people already use.',
    // Text from the park map's panels (design team deck, Nov 23) and the engagement summary.
    // Public concerns first: the lawns and the running path (Gabriel, Dec 18).
    cards: [
      {
        name: 'Open lawns',
        place: 'flexible-lawn',
        status: 'kept',
        summary: 'The popular open lawns stay and are made more inviting. Restoration planting was cut by about a third to keep more lawn.',
        image: images.understoryYear1,
      },
      {
        name: 'Running path',
        place: 'running-path',
        status: 'kept',
        summary: 'The loop around the park stays as one continuous path. Today it is loose gravel; the improved path runs through planting, with places to sit along the way.',
        image: images.activeLoop,
      },
      {
        name: 'Tree Walk',
        place: 'tree-walk',
        status: 'new',
        summary: 'An elevated path that rises gently through the Learning Forest, shaped to pass the park’s large mature trees.',
        facts: [
          {value: '116 m', label: 'Length'},
          {value: '2.7 m', label: 'Highest point'},
          {value: '5%', label: 'Slope'},
        ],
        image: images.treeWalkFamily,
      },
      {
        name: 'The Heart',
        place: 'the-heart',
        status: 'new',
        summary: 'The centre of the park, where activity gathers, with planting pushing in to define the space.',
        image: images.heartLawn,
      },
      {
        name: 'Tree grove',
        place: 'permeable-tree-grove',
        status: 'new',
        summary: 'Movable seating under the trees, on axis with the Heart, rearranged for the season, the time of day or the gathering.',
        image: images.heartTables,
      },
      {
        name: 'Commemorative Garden',
        place: 'commemorative-garden',
        status: 'new',
        summary: 'A series of garden rooms for exploration and respite, with a rose garden and space for quiet reading.',
        image: images.commemorative,
      },
      {
        name: 'King Edward VII sculpture',
        place: 'king-edward-vii-sculpture',
        status: 'relocated',
        summary: 'Moved from the centre to the southeast corner to make room for people in the Heart. The horse and plinth come down to grade, where people can get close.',
        image: images.kingEdward,
      },
    ],
  },
  {_type: 'parkMap', _key: 'map', navKey: 'the-park', heading: 'Explore the park'},
  {
    _type: 'introMedia',
    _key: 'trees-intro',
    tone: 'sage',
    anchor: 'the-trees',
    navKey: 'the-trees',
    heading: ['Over 350 trees.', 'Some older than the park.'],
    body: 'Queen’s Park North was first dedicated in 1860, and some of its trees were already here. The plan starts from them. Where new things go, how big they are and how they are built were all shaped around the trees.',
    image: images.activeLoop,
  },
  {
    _type: 'mediaFigures',
    _key: 'trees-figures',
    tone: 'sage',
    navKey: 'the-trees',
    image: images.treeWalkCanopy,
    // Stand-in still and speaker from the layout; swap for the real interview.
    clip: {poster: images.arborist, loop: '/video/qpn-interview-loop-02-park-bench-man.mp4', name: 'Dana Whitfield', role: 'Consulting Arborist, Urban Forest Innovations'},
    figures: [
      {value: '350+', label: 'Trees in the park'},
      // From JRS’s Winter Field Notes (Dec 2026); confirm with the City before launch
      {value: '1860', label: 'Canada’s first municipal park'},
      {value: '15 yrs', label: 'For new understory to establish'},
    ],
  },
  {
    _type: 'speciesCards',
    _key: 'species',
    tone: 'sage',
    navKey: 'the-trees',
    heading: 'Species',
    // One card per scan from the client. relativeHeight: each tree's drawn height on the
    // client's sheets against the tallest (pin oak), as the sheets carry no scale bar.
    // From JRS's Winter Field Notes (Dec 2026), which the client forwarded as approved language
    summary: 'LiDAR scans map each tree’s branches and canopy in three dimensions, so the design starts from what every tree needs.',
    link: {label: 'Tree preservation and planning', href: '/the-trees'},
    credit: 'Scans by Zachary Mollica for Janet Rosenberg & Studio',
    cards: [
      {species: 'Red oak', botanicalName: 'Quercus rubra', tag: 'T139', image: images.treeT139, relativeHeight: 0.989, trunk: 0.5072},
      {species: 'Red oak', botanicalName: 'Quercus rubra', tag: 'T314', image: images.treeT314, relativeHeight: 0.98, trunk: 0.5623},
      {species: 'White oak', botanicalName: 'Quercus alba', tag: 'T51', image: images.treeT51, relativeHeight: 0.996, trunk: 0.4766},
      {species: 'White oak', botanicalName: 'Quercus alba', tag: 'T286', image: images.treeT286, relativeHeight: 0.994, trunk: 0.5047},
      {species: 'Pin oak', botanicalName: 'Quercus palustris', tag: 'T269', image: images.treeT269, relativeHeight: 1.0, trunk: 0.4613},
      {species: 'European ash', botanicalName: 'Fraxinus excelsior', tag: 'T175', image: images.treeT175, relativeHeight: 0.956, trunk: 0.514},
      {species: 'Butternut', botanicalName: 'Juglans cinerea', tag: 'T276', image: images.treeT276, relativeHeight: 0.981, trunk: 0.4119},
    ],
  },
  // The 'Every tree mapped.' band (ctaBand) is folded into Species above: its line and button sit
  // under the Species heading (Gabriel, Dec 17). CtaBand stays in the repo, unused.
  {
    _type: 'changes',
    _key: 'shaped-by-toronto',
    anchor: 'what-we-heard',
    navKey: 'heard',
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
    link: {label: 'Read all', href: '#what-we-heard'},
  },
  {
    _type: 'introSplit',
    _key: 'made-here',
    tone: 'night',
    anchor: 'made-in-canada',
    navKey: 'made',
    heading: 'Canadian people, Canadian materials.',
    body: 'Queen’s Park North is being designed by a team led by Janet Rosenberg & Studio and Shim-Sutcliffe Architects, with an Indigenous design lead, arborists and ecologists alongside. The park is meant to grow the next generation of 100-year-old trees, so its materials are chosen to last and age well: limestone and granite in the landscape, and a timber café of Douglas fir and cross-laminated timber, with brick, terracotta and repurposed clay pipes.',
  },
  {
    _type: 'materialGrid',
    _key: 'materials',
    tone: 'night',
    navKey: 'made',
    heading: 'Materials',
    // Stone: where each comes from, in the deck's own words (Stonework, p29, Nov 23 deck).
    // Wood: where it's used, our educated guesses from Shim-Sutcliffe's café materials palette
    // (DRP, Nov 4 2026, in the same deck). The client still has to confirm them (Dec 17).
    cards: [
      {model: 'granite', image: images.granite, title: 'Granite', meta: 'From the Canadian Shield'},
      {model: 'limestone', image: images.limestone, title: 'Limestone', meta: 'From Southern Ontario'},
      {model: 'clt', image: images.clt, title: 'Cross-laminated timber (CLT)', meta: 'Café roof and floor structure'},
      {model: 'fir', image: images.fir, title: 'Vertical Douglas Fir', meta: 'Café cladding and wooden details'},
    ],
  },
  {
    _type: 'teamList',
    _key: 'design-team',
    tone: 'night',
    navKey: 'made',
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
  {
    // Replaces the wireframe's What's next, Facts and FAQ preview and Latest updates.
    _type: 'closing',
    _key: 'closing',
    anchor: 'stay-informed',
    navKey: 'informed',
    heading: 'What’s next',
    // Steps and dates as typed in Figma (177:345): placeholders until the client confirms them
    steps: [
      // Years, labels, renders and captions as in the museum timeline (Figma 190:369); its captions
      // other than the first are marked there as placeholders
      {
        title: 'Approved by Council',
        date: 'June 2026',
        year: '2026',
        label: 'Milestone',
        image: images.heartTables,
        caption: 'City Council approved the plan for Queen’s Park North.',
      },
      {
        // Status from JRS's Winter Field Notes (Dec 2026)
        title: 'Design review',
        date: 'Now',
        year: '2026',
        label: 'In progress',
        image: images.treeWalkBoulders,
        caption: 'The design is in review and development, guided by close study of each tree on site.',
        current: true,
      },
      {
        title: 'Construction begins',
        date: 'Spring 2027',
        year: '2027',
        label: 'Construction',
        image: images.understoryYear1,
        caption: 'Work begins on site. Placeholder: phasing and access details to come.',
      },
      {
        title: 'Park opens',
        date: 'Fall 2028',
        year: '2028',
        label: 'Opening',
        image: images.heartLawn,
        caption: 'The park opens to the public. Placeholder: opening details to come.',
      },
      {
        title: 'Stewardship',
        date: 'Fall 2028 onward',
        year: 'Beyond',
        label: 'Care',
        image: images.commemorative,
        caption: 'Placeholder: how the park will be cared for over time.',
      },
    ],
    timeline: 'museum',
    updatesAnchor: 'updates',
    updates: {
      heading: 'Latest updates',
      // No posts exist yet: these rows hold the place, as in the wireframe.
      posts: [
        {date: 'Month 00, 2027', title: 'Update headline', href: '#updates', image: images.heartTables, placeholder: true},
        {date: 'Month 00, 2027', title: 'Update headline', href: '#updates', image: images.commemorative, placeholder: true},
        {date: 'Month 00, 2027', title: 'Update headline', href: '#updates', image: images.understoryYear1, placeholder: true},
      ],
      link: {label: 'View all updates', href: '#updates'},
    },
    faqAnchor: 'faq',
    faq: {
      heading: 'Facts and FAQ',
      // Questions from the wireframe; every answer is made only of facts already on this page.
      questions: [
        {
          question: 'Are trees being cut down?',
          answer:
            'Arborists mapped every tree’s protection zone before anything new was placed. The café sits on a former plaza with no mature trees, and restoration planting was cut by about a third to keep the open lawns.',
        },
        {
          // From JRS's Winter Field Notes (Dec 2026)
          question: 'How do you know what each tree needs?',
          answer:
            'Arborists, urban forestry consultants and ecologists are studying the trees, among them some of Toronto’s largest specimen trees, with LiDAR scans, sonic tomography and other methods. What they learn guides the design, so the mature canopy is protected.',
        },
        {
          question: 'Why is the tree walk raised, and how high is it?',
          answer:
            'The raised path lets people learn in the Learning Forest while protecting the habitat below. After public engagement it was shortened from 181 m to 116 m and lowered to 2.7 m at its highest point.',
        },
        {
          question: 'Why is the café in the middle of the park?',
          answer:
            'A site study weighed tree impact first. The chosen site has no existing mature trees, and Council capped the café at 2,700 sq ft above ground. Separate washrooms keep the footprint off tree roots.',
        },
      ],
      link: {label: 'More FAQ', href: '#faq'},
    },
  },
]
