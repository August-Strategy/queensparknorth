# Homepage prototype

A working prototype of the Queen's Park North homepage, built from the Figma layout (file `QueensParkNorth---Website`, frame `homepage`, node 160:678). Static Astro, no Sanity yet. It runs on its own so motion and layout can be judged in a browser before the sections move into `site/` as modules.

```bash
npm run prototype        # from the repo root, then open http://localhost:4340
npm run build -w prototype
```

## The system

- **One typeface:** Haskoy (variable, SIL OFL 1.1, `public/fonts/`), Light to Medium, never heavier.
- **8px grid:** Tailwind's spacing unit is 8px (`--spacing` in `src/styles/tokens.css`), so `p-1` is 8px and `py-12` is 96px. Line heights are multiples of 8 (4 for the smallest sizes).
- **12 columns:** `.grid-12` lays out 12 columns between 32px margins with 24px gutters. Column 1 is the rail the sticky name + nav sit in, so from 1024px up every section's content starts at column 2 (`.content-cols`, `--content-start`). On desktop the rail is at least 10.5rem wide (`--rail`), so the longest nav label keeps about 80px of clear space before the content; the other 11 columns share the rest.
- **Strokes:** every rule and divider is 0.5px granite (`--rule-width`, `--color-rule` in `tokens.css`, used by `.rule` / `<Rule>`), and so are the nav's dotted connectors. Button outlines and icons are separate.
- **Tokens** (colour, type sizes, spacing, easing) live in `src/styles/tokens.css` and mirror the Figma style guide: raw colours as `--qpn-*` (Figma "QPN raw values"), what each is for as `--color-*` (Figma "QPN theme"), and one `--text-*` token per Figma text style. Components use them through Tailwind classes (`bg-stone`, `text-h4`, `py-(--spacing-section)`) and never set their own size, line height or colour.

## Structure

| Path | What |
|---|---|
| `src/content/types.ts` | The shape of the content: Site settings and one type per module. Each maps to a Sanity module schema. |
| `src/content/home.ts` | The homepage: settings (name, nav) and the list of modules, with the copy from Figma |
| `src/content/images.ts` | Every image and its alt text |
| `src/modules/<name>/` | One folder per module: the `.astro` component and, where it moves, its script |
| `src/modules/Modules.astro` | Renders the list of modules, like the site's `Modules.astro` |
| `src/components/` | Shared pieces: `Section` (tone, anchor, nav key), `Img` (stand-in for `<SanityImage>`), `Icon`, `Rule`, `Button`, `Clip`, `Carousel`, `Header` |
| `src/lib/motion.ts` | GSAP, ScrollTrigger, SplitText and Lenis, set up once |
| `src/motion/effects.ts` | Opt-in effects by data attribute (below) |

## Motion

Motion runs only when `html.motion` is set (before paint, unless the visitor prefers reduced motion). Without it, and without JavaScript, every section shows its finished layout.

- **Hero:** on load, the three words of the name rise into one line in the middle, then part to their corners; the render settles and the card draws in (`modules/hero/hero.ts`).
- **Name + nav:** they ride in on the top of the second section as it scrolls up over the hero, animate on (Queen's · Park · North and the nav rail), then stay pinned for the rest of the page; the dotted connectors draw down between the nav items. They switch colour over dark sections and mark the section in view (`components/header.ts`).
- **Trees · People stamp:** a pinned stage where the people rise into the trees and the photo becomes the textured stamp (`modules/stamp/stamp.ts`, ported from the Dec 16 stamp prototype).
- **Shaped by Toronto:** a pinned stage that steps through the four topics, one open at a time, with the render cross-fading beside it; clicking a topic jumps to it. No pin on phones or with reduced motion (`modules/changes/changes.ts`).
- **Carousels** (Key elements, Species): smooothy, as on the site: drag with inertia, snapping, previous / next and arrow keys, a subtle parallax on each image, and slides go away at the rail (`components/carousel.ts`). Each carousel sends `carousel:update` with its progress and speed for other scripts to follow.
- **Species** (`speciesCards`, `modules/trees/SpeciesCards.astro`): one card per tree the client scanned (seven: red oak T139 and T314, white oak T51 and T286, pin oak T269, European ash T175, butternut T276), in the Architectural card style (Figma 174:384): a 510 × 680 drawing sheet with an ink hairline, the scan standing on the title block's top line, and species, botanical name and tree tag in cells. Crowns spill past the card's sides into the 128 px gap (48 px on phones, cards 82vw); each tree is at most card + gap − 16 px wide, so neighbours never touch. The row starts and ends one overhang in (72 px desktop, 32 px phones), so the first and last crowns show whole. The card is `--color-sheet` (#F8F6F0), a warmer paper than the page. One scale for all: `relativeHeight` is each tree's drawn height on the client's sheets against the tallest (pin oak); the sheets have no scale bar, so this is the drawings' scale, not metres. The four widest trees are held to that width limit and drawn smaller than the shared scale: T139 and T286 slightly (about 5%), T314 and T175 by about a quarter. The parallax only drifts the trees sideways, outwards from the middle of the row (`data-carousel-parallax="drift"`), so trunks stay on the ground line. Images: `ARTWORK/05 Tree models/Scans, names cropped`, trimmed, transparent WebP. The old `CardCarousel` (with the off-by-default 3D tree models) is no longer used on the page.
- **Materials:** a staggered 2×2 grid (top row from column 2, bottom row set to the right; one column on phones). Each card holds a 3D study of the material on a neutral grey (`--color-model`): the four scenes from `reference/material-scenes/`, rebuilt as modules in `modules/materials/scenes/` by `reference/material-scenes/generate-scenes.cjs`. The cards slide in from opposite sides; the models turn slowly and can be dragged (sideways turns, up and down tilts a little, with a glide that eases back into the slow turn). One shared WebGL renderer draws every card that is in view into its own canvas at no more than 2× pixel density; the scenes build two and a half screens before the section arrives (brick and clay, whose procedural textures are the heavy part, in a background worker: `scene-worker.ts`, handed back through `scene-transfer.ts`), with shaders compiled and textures uploaded a frame at a time so each card has its model before it is seen; they are released when the page is left. The photo stays as the fallback (no WebGL, Save-Data); reduced motion keeps the models still (`modules/materials/material-stage.ts`, `materials.ts`). Three.js is the version `interactive-map` already uses, found through the workspace; there are no `@types/three`, so `src/types/three.d.ts` declares it.
- **Stay informed** (What's next, Facts and FAQ, Latest updates in one, `modules/closing/`, Figma 177:345): a timeline of the four steps (across from md up, down the left on phones), then the common questions as an accordion (one open at a time, buttons with `aria-expanded`, closed answers inert) beside the newest updates as small cards. The nav's Stay informed item jumps to it (`#stay-informed`); `#updates` and `#faq` point inside it.
- **What's next, two looks**: `timeline: 'rail' | 'museum'` on the closing module. Add `?timeline=museum` to the URL to see the museum columns (Figma 190:369); it sticks for the visit, `?timeline=rail` switches back.
- **Species, two looks**: the cards (default) or Growing trees (`modules/species-growth/`, Figma 213:1037), from the same `speciesCards` block; `trunk` on each card stands every trunk on one line. Add `?species=growing` to the URL, or use the developer menu. Growth maps: `node scripts/growth-maps.mjs` after changing a scan. The source test is in `reference/growing-trees/`.
- **Developer menu**: the Variants button bottom left lists every section with more than one look (`lib/variants.ts`, one entry each); a pick sticks for the visit, the same as the URL flags.
- **Footer** (`components/Footer.astro`, Figma 169:344): content from `settings.footer` in `content/home.ts`; the Explore column repeats the nav. The header follows the footer's top edge up (`components/header.ts`).
- **Park map:** the Render style of `@qpn/interactive-map`, loaded as the section comes near. From lg up, with motion, the map holds still under the name bar for a full screen of scroll (sticky, in `ParkMap.astro`), with a gentle snap into the hold once scrolling down comes to rest just short of it (`park-map.ts`). The first time it is 40% in view it builds up in layers: ground, paths spreading out from The Heart, buildings rising, trees growing in a ripple, labels last, about 3 seconds (`intro` and `playIntro()` in the map, `modules/park-map/park-map.ts`). Reduced motion shows the finished map.

Data attributes, handled in `src/motion/effects.ts`:

| Attribute | Effect |
|---|---|
| `data-reveal` / `data-reveal="stagger"` | Fade up on entry (children one after another) |
| `data-split` | Lines rise from a mask |
| `data-split="scrub"` | Words go from faint to full ink as you scroll through them |
| `data-parallax="0.1"` | The image drifts inside its frame |
| `data-draw` / `data-draw="y"` | Trim paths: SVG strokes draw on; rules grow from the left (or top) |

## Moving to the site

Each module here becomes a module in `site/` under the four-part contract (schema, registry, query, component). `Img` becomes `<SanityImage>`, `Carousel` is already a port of the starter's `<Carousel>` (smooothy) and moves back to it, the scripts register with `onEveryPage()`, and interface text goes through `t()`.

## Stand-ins to replace

- **Dana Whitfield** clip in The Trees: the name and role come from the layout and the still is a park render. Swap in the real speaker and still.
- **Clips** show a play button but no video yet.
- **Design team** rows have no links until we have each firm's website.
- **Materials** cards all read "Repurposed for new use", as in the layout; only the brick, terracotta and clay pipes are repurposed per the copy above them.
- **What's next** dates (June 2026, Spring 2027, Fall 2028, Fall 2028 onward) are as typed in Figma and are placeholders until the client confirms them.
- **Latest updates** cards are placeholders ("Month 00, 2027", "Update headline", park renders as thumbnails), as in Figma, until there are posts.
- **Museum timeline** captions other than the Council one are placeholders, as marked in Figma; the renders are stand-ins from the park set.
- **Footer**: the contact line ("Details to come") and the copyright owner ("Owner to confirm") are still to come; Accessibility and Privacy have no pages yet.
- **FAQ answers** are put together from facts already on the page (tree protection, Shaped by Toronto). "Are trees being cut down?" is answered with how the trees are protected, not a yes or no: the client should write that answer.
- **Nav links** point to sections on this page (The Park, The Trees, What we heard, Made in Canada, Stay informed) until those exist as pages.
