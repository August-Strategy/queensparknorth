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
import understory15 from '../assets/images/render-understory-year15.jpg'
import janet from '../assets/images/janet-rosenberg-still.jpg'
import arborist from '../assets/images/arborist-interview-still.jpg'
import stamp from '../assets/images/stamp.png'
import stampPeople from '../assets/images/stamp-people.png'
import stampTrees from '../assets/images/stamp-trees.jpg'
import brick from '../assets/images/material-render-brick-terracotta.jpg'
import clay from '../assets/images/material-render-clay-pipe.jpg'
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

const img = (src: Image['src'], alt: string): Image => ({src, alt})

export const images = {
  treeWalkFamily: img(treeWalk03, 'A parent holds a child on the raised Tree Walk, looking out over the planting under mature trees'),
  treeWalkBoulders: img(treeWalk01, 'The Tree Walk curves through the Learning Forest past boulders and new understory planting'),
  heartTables: img(heart01, 'Tables and movable chairs under the trees at The Heart'),
  heartLawn: img(heart02, 'People on the lawn beside The Heart, with planting beds and seating under the canopy'),
  commemorative: img(commemorative, 'A visitor reads on a bench among flowering shrubs in the Commemorative Garden'),
  kingEdward: img(kingEdward, 'Aerial view of the King Edward VII sculpture where the paths meet'),
  understoryYear1: img(understory1, 'A child flies a kite on the open lawn under mature trees, with new understory planting fenced at the edges'),
  understoryYear15: img(understory15, 'The same lawn fifteen years on, with the understory grown in under the canopy'),
  activeLoop: img(activeLoop, 'A runner on the path through the planting, with the Tree Walk behind'),
  cafeExterior: img(cafeExterior, 'The timber café pavilion seen across the paved plaza'),
  janet: img(janet, 'Janet Rosenberg in conversation in a garden'),
  arborist: img(arborist, 'The arborist seated indoors by a window, mid-conversation'),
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
}
