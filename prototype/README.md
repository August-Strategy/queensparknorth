# Homepage prototype

A working prototype of the Queen's Park North homepage, built from the Figma layout (file `QueensParkNorth---Website`, frame `homepage`, node 160:678). Static Astro, no Sanity yet. It runs on its own so motion and layout can be judged in a browser before the sections move into `site/` as modules.

```bash
npm run prototype        # from the repo root, then open http://localhost:4340
npm run build -w prototype
```

## The system

- **One typeface:** Haskoy (variable, SIL OFL 1.1, `public/fonts/`), Light to Medium, never heavier.
- **8px grid:** Tailwind's spacing unit is 8px (`--spacing` in `src/styles/tokens.css`), so `p-1` is 8px and `py-12` is 96px. Line heights are multiples of 8 (4 for the smallest sizes).
- **12 columns:** `.grid-12` lays out 12 columns between 32px margins with 24px gutters. Column 1 is the rail the sticky name + nav sit in, so from 1024px up every section's content starts at column 2 (`.content-cols`, `--content-start`).
- **Tokens** (colour, type sizes, spacing, easing) live in `src/styles/tokens.css`. Components use them through Tailwind classes (`bg-stone`, `text-statement`, `py-(--spacing-section)`).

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
- **Name + nav:** once the hero has scrolled away, the name (Queen's · Park · North) and the nav rail animate on and stay fixed; the dotted connectors draw down between the nav items. They switch colour over dark sections and mark the section in view (`components/header.ts`).
- **Trees · People stamp:** a pinned stage where the people rise into the trees and the photo becomes the textured stamp (`modules/stamp/stamp.ts`, ported from the Dec 16 stamp prototype).
- **Shaped by Toronto:** a pinned stage that steps through the four topics, one open at a time, with the render cross-fading beside it; clicking a topic jumps to it. No pin on phones or with reduced motion (`modules/changes/changes.ts`).
- **Key elements:** the row of renders drifts left as you scroll and slides away at the rail.
- **Park map:** the Render style of `@qpn/interactive-map`, loaded as the section comes near.

Data attributes, handled in `src/motion/effects.ts`:

| Attribute | Effect |
|---|---|
| `data-reveal` / `data-reveal="stagger"` | Fade up on entry (children one after another) |
| `data-split` | Lines rise from a mask |
| `data-split="scrub"` | Words go from faint to full ink as you scroll through them |
| `data-parallax="0.1"` | The image drifts inside its frame |
| `data-draw` / `data-draw="y"` | Trim paths: SVG strokes draw on; rules grow from the left (or top) |

## Moving to the site

Each module here becomes a module in `site/` under the four-part contract (schema, registry, query, component). `Img` becomes `<SanityImage>`, `Carousel` becomes the starter's `<Carousel>` (smooothy), the scripts register with `onEveryPage()`, and interface text goes through `t()`.

## Stand-ins to replace

- **Dana Whitfield** clip in The Trees: the name and role come from the layout and the still is a park render. Swap in the real speaker and still.
- **Clips** show a play button but no video yet.
- **Design team** rows have no links until we have each firm's website.
- **Materials** cards all read "Repurposed for new use", as in the layout; only the brick, terracotta and clay pipes are repurposed per the copy above them.
- **Nav links** point to sections on this page until The Park, The Trees, Facts and FAQ and Updates exist as pages.
