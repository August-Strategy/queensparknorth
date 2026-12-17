# Interactive park map

The 3D map of Queen's Park North: the park, its trees (numbered and tagged preserved, removed, relocated or new), the café, the Tree Walk, the Heart, the streets and buildings around it. Plain [Three.js](https://threejs.org) (0.187), no framework. The site mounts it in the **Park map** module (`site/src/modules/park-map/`), as a full-screen section on Home.

## Run it

```bash
npm run map        # then open http://localhost:4321/map-lab
```

`/map-lab` shows the map on its own, full screen, with the design tools on: the style toggle (Model, Watercolour, Render), the Model library, and the deck source under each panel. It needs no Sanity project, and it's a 404 in production. On any page that has the Park map module, `?map=dev` turns the same tools on (development only).

In the browser console on `/map-lab`: `__map.focus('the-heart')`, `__map.focus(null)`, `__map.destroy()`, and `__qpn` for lower-level helpers (`__qpn.applyStyle('wc')`, `__qpn.lib.show()`).

## How the site uses it

```ts
import {mountParkMap} from '@qpn/interactive-map'

const map = await mountParkMap(element, {landmarks, strings, dev: false})
map.focus('tree-walk')   // fly in and open the panel
map.destroy()            // stop the loop, remove listeners, free GPU memory
```

- `mountParkMap` loads the 3D code (about 180 KB compressed, mostly Three.js) and the map data only when it's called. The module calls it when the section comes within 600 px of the screen, and calls `destroy()` when the page is left (`onEveryPage`, so page transitions don't leak).
- The map's type is Haskoy. The site loads it with `@qpn/interactive-map/fonts.css`; a page that already has Haskoy (the homepage prototype) skips that import so the font downloads once.
- The site shows the **Render** style only. Model and Watercolour stay for design work.
- **Study preset** (`study: true`): a plain massing version for showing the map as work in progress. Flat clay ground, every building and structure in one clay, simple round trees (new trees in sage), no street markings, benches, pebbles or water effects, and a "Work in progress · Study model" tag. It never loads the detailed tree models. The prototype serves it full screen at `/map-study`.
- Interface text comes from `site/src/lib/i18n.ts` (`map*` keys), so the map can be translated.
- Without WebGL, the map falls back to the concept plan with a pin per landmark. Before it loads, and without JavaScript, the section shows a plain list of the places.

## Landmarks and the CMS

The map's geometry (positions, outlines, camera targets, models) lives here. What the map *says* about each place lives outside it, as **landmarks**, joined by a **key**:

```ts
type Landmark = {
  key: LandmarkKey          // 'tree-walk', 'the-heart', ... see src/keys.ts
  name: string
  status?: 'existing' | 'new' | 'relocated' | null
  summary?: string
  facts?: {value: string; label: string}[]
  body?: string[]
  images?: {src: string; alt?: string; srcset?: string}[]
  href?: string             // the landmark's own page: adds a "View more" link
}
```

A key with no landmark is left off the map, so the CMS decides which places show. There are 19 keys today: 4 zones (Tree Walk, Commemorative Garden, The Heart, Café and washrooms) and 15 features.

**Now:** landmarks come from `stand-in/landmarks.json` (text and renders from the design team's deck, Nov 23, 2026), through `src/stand-in.ts`.

**Next, once the Sanity project exists:** a `landmark` document (name, slug, key picked from `LANDMARK_KEYS`, status, summary, facts, body, gallery images through `imageField()`), a page for each landmark at its own URL (the "View more" link), and a list of landmark references on the Park map module. `site/src/modules/park-map/map-data.ts` is the one place that changes: query the landmarks with the `image` fragment, build `href` with `paths.*()`, and `clean()` keys and hrefs.

Trees stay in `data/map.json` until the arborist's inventory table arrives.

## Files

| Path | What |
|---|---|
| `src/index.ts` | Public API and types: `mountParkMap`, `Landmark`, `MapStrings`, `ParkMap` |
| `src/engine.js` | The scene: ground, paving, streets, Tree Walk, trees, buildings, the Heart, seating, zones, camera, labels, panel, fallback plan |
| `src/architecture.js` | Café pavilion and washrooms (from the Shim-Sutcliffe plans), and the materials the park furniture shares |
| `src/textures.js` | Canvas textures (grass, sward, aggregates, leaves, facades, timber) |
| `src/styles.js` | Palettes for Render, Model and Watercolour |
| `src/library.js` | Model library (dev only, loaded on demand) |
| `src/strings.js` | English interface text, used when the site passes none |
| `src/keys.ts` | Every landmark key the map knows |
| `src/map.css` | The map's interface, scoped to `.qpn-map` |
| `data/` | Geometry: `map.json` (trees, zones, features), `ground.json` (lawns, paths, water traced from the concept plan), `roads.json`, `walk.json` (Tree Walk centreline), `run.json` (running path, benches, tables, seat walls), `bld2.json` (surrounding buildings, Overture Maps), `trees.bin` (7 trees rebuilt from the client's scans, see below), `ez.bin` (8 more species baked with EZ-Tree), `pave.png` (paving directions), `plan-small.jpg` (fallback plan), `leaves/` |
| `stand-in/` | Landmark text and deck images until Sanity |
| `tools/` | The Python that traced the data from the deck and plans, the scan-based tree rebuild (`reftree/`), and the EZ-Tree bake. `split_data.py` and `ez_to_bin.py` turn the prototype's `data.json` and `ez.json` into this package's files |

## Trees rebuilt from scans

The design team shared elevations of seven of the park's trees, each a point-cloud scan of a tagged tree in winter: red oak T139 and T314, white oak T51 and T286, pin oak T269, European ash T175 and butternut T276. `tools/reftree/` rebuilds each one:

1. `build.py` traces the trunk and limbs from the scan (the skeleton of the whole tree, with limb radii from the pipe model, matched to the trunk's measured width), then grows the fine branches toward the scan's own twig cloud (space colonisation), so the crown keeps that tree's shape and clumping. The scan is a single front view, so depth is ours: the two biggest limbs stay in the scan's plane and the others turn around the trunk by the golden angle, carrying their twigs with them. Summer leaves are cards of the species' sprigs at the twig ends, with a baked shading value (darker inside the crown).
2. `leaves.py` draws the sprig textures (`data/leaves/red-oak.png` and the rest): lobed oak leaves, compound ash and butternut leaves, grey so the map's palette tints them.
3. `pack.py` writes `data/trees.bin` (same layout as `ez.bin`, plus the shading). About 410 KB a tree; the wood is capped at 8,000 vertices.

```bash
python3 -I tools/reftree/leaves.py data/leaves
python3 -I tools/reftree/build.py "<scan>.jpg" T139 out/T139.npz   # per tree; settings in tools/reftree/specs.json
python3 -I tools/reftree/pack.py data/trees.bin out/T139.npz out/T314.npz ...
```

A rebuilt species replaces the EZ-Tree model of the same name (red oak and white oak were dropped from `ez.bin` with `tools/ez_to_bin.py --drop`). Where a species has two scans, the map alternates them. Which tree is which species is still illustrative until the arborist's inventory arrives.

## Accuracy

Tree positions come from the arborist's TPZ map fitted to the concept plan; statuses are our reading of the deck and are shown from day one, to be corrected as the design team confirms them. Species per tree are illustrative. Café heights, the Tree Walk's height profile, furniture sizes and paving units are estimates. Each is noted where it's built.

## Still to do

- Split `engine.js` further (ground, streets, trees, buildings, Heart, seating, zones, UI) behind a shared context.
- Landmark documents and pages in Sanity (above).
- Ask the design team for the original plan export: the deck's plan raster tops out at 3207 px.
