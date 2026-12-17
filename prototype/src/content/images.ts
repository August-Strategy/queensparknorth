// Every image the prototype uses, with its alt text. Renders are from the design team's
// deck (Nov 23, 2026); tree cards are our EZ-Tree models; material renders are ours.
import type {Image} from './types'
import treeWalk01 from '../assets/images/render-tree-walk-01.jpg'
import treeWalk03 from '../assets/images/render-tree-walk-03.jpg'
import heart01 from '../assets/images/render-heart-01.jpg'
import heart02 from '../assets/images/render-heart-02.jpg'
import commemorative from '../assets/images/render-commemorative-garden.jpg'
import kingEdward from '../assets/images/render-king-edward.jpg'
import understory1 from '../assets/images/render-understory-year1.jpg'
import activeLoop from '../assets/images/render-active-loop.jpg'
import cafeExterior from '../assets/images/render-cafe-exterior.jpg'
import treeWalkCanopy from '../assets/images/render-tree-walk-canopy.jpg'
import understory15 from '../assets/images/render-understory-year15.jpg'
import janet from '../assets/images/janet-rosenberg-still.jpg'
import arborist from '../assets/images/park-bench-interview-still.jpg'
import stamp from '../assets/images/stamp.png'
import stampPeople from '../assets/images/stamp-people.png'
import stampTrees from '../assets/images/stamp-trees.jpg'
import brick from '../assets/images/material-render-brick-terracotta.jpg'
import clay from '../assets/images/material-render-clay-pipe.jpg'
// The client's scans of trees in the park, names cropped, on transparent ground
// (ARTWORK/05 Tree models/Scans, names cropped), trimmed to the tree
import treeT139 from '../assets/images/trees/tree-t139-red-oak.webp'
import treeT314 from '../assets/images/trees/tree-t314-red-oak.webp'
import treeT51 from '../assets/images/trees/tree-t51-white-oak.webp'
import treeT286 from '../assets/images/trees/tree-t286-white-oak.webp'
import treeT269 from '../assets/images/trees/tree-t269-pin-oak.webp'
import treeT175 from '../assets/images/trees/tree-t175-european-ash.webp'
import treeT276 from '../assets/images/trees/tree-t276-butternut.webp'
import clt from '../assets/images/material-render-clt.jpg'
import fir from '../assets/images/material-render-douglas-fir-slats.jpg'
import redOak from '../assets/images/tree-red-oak.jpg'
import norwayMaple from '../assets/images/tree-norway-maple.jpg'
import planetree from '../assets/images/tree-london-planetree.jpg'
import honeyLocust from '../assets/images/tree-honey-locust.jpg'
import elm from '../assets/images/tree-elm.jpg'
import yellowwood from '../assets/images/tree-yellowwood.jpg'
import whiteOak from '../assets/images/tree-white-oak.jpg'
import sugarMaple from '../assets/images/tree-sugar-maple.jpg'
import tulipTree from '../assets/images/tree-tulip-tree.jpg'
import hackberry from '../assets/images/tree-hackberry.jpg'
import footerTree from '../assets/images/footer-tree.jpg'

const img = (src: Image['src'], alt: string): Image => ({src, alt})
/** A render from the design team's deck (gets the shared contrast lift, see types.ts) */
const render = (src: Image['src'], alt: string): Image => ({src, alt, render: true})

export const images = {
  footerTree: img(footerTree, 'A bare tree in the park, drawn from the client’s tree sheets'),
  treeWalkFamily: render(treeWalk03, 'A parent holds a child on the raised Tree Walk, looking out over the planting under mature trees'),
  treeWalkBoulders: render(treeWalk01, 'The Tree Walk curves through the Learning Forest past boulders and new understory planting'),
  heartTables: render(heart01, 'Tables and movable chairs under the trees at The Heart'),
  heartLawn: render(heart02, 'People on the lawn beside The Heart, with planting beds and seating under the canopy'),
  commemorative: render(commemorative, 'A visitor reads on a bench among flowering shrubs in the Commemorative Garden'),
  kingEdward: render(kingEdward, 'Aerial view of the King Edward VII sculpture where the paths meet'),
  understoryYear1: render(understory1, 'A child flies a kite on the open lawn under mature trees, with new understory planting fenced at the edges'),
  treeWalkCanopy: render(treeWalkCanopy, 'Looking down through the leaves onto the raised tree walk, where people stroll among the trunks'),
  understoryYear15: render(understory15, 'The same lawn fifteen years on, with the understory grown in under the canopy'),
  activeLoop: render(activeLoop, 'A runner on the path through the planting, with the Tree Walk behind'),
  cafeExterior: render(cafeExterior, 'The timber café pavilion seen across the paved plaza'),
  janet: img(janet, 'Janet Rosenberg in conversation in a garden'),
  arborist: img(arborist, 'The arborist on a park bench, mid-conversation, with autumn trees behind'),
  stamp: img(stamp, "Queen's Park North stamp: two friends laughing under the trees"),
  stampPeople: img(stampPeople, ''),
  stampTrees: img(stampTrees, 'Looking up into a mature tree canopy'),
  brick: img(brick, 'Stacked brick and terracotta pieces'),
  clay: img(clay, 'A section of clay pipe'),
  clt: img(clt, 'A block of cross-laminated timber'),
  fir: img(fir, 'Vertical Douglas fir slats'),
  redOak: img(redOak, 'Red oak model'),
  norwayMaple: img(norwayMaple, 'Norway maple model'),
  planetree: img(planetree, 'London planetree model'),
  honeyLocust: img(honeyLocust, 'Honey locust model'),
  elm: img(elm, 'Elm model'),
  yellowwood: img(yellowwood, 'Yellowwood model'),
  whiteOak: img(whiteOak, 'White oak model'),
  sugarMaple: img(sugarMaple, 'Sugar maple model'),
  tulipTree: img(tulipTree, 'Tulip tree model'),
  hackberry: img(hackberry, 'Hackberry model'),
  treeT139: img(treeT139, 'Red oak T139, drawn from a scan of the tree in the park, branches bare'),
  treeT314: img(treeT314, 'Red oak T314, drawn from a scan of the tree in the park, branches bare'),
  treeT51: img(treeT51, 'White oak T51, drawn from a scan of the tree in the park, branches bare'),
  treeT286: img(treeT286, 'White oak T286, drawn from a scan of the tree in the park, branches bare'),
  treeT269: img(treeT269, 'Pin oak T269, drawn from a scan of the tree in the park, branches bare'),
  treeT175: img(treeT175, 'European ash T175, drawn from a scan of the tree in the park, branches bare'),
  treeT276: img(treeT276, 'Butternut T276, drawn from a scan of the tree in the park, branches bare'),
}
