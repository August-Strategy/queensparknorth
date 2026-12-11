---
title: "Motion"
description: "The animation presets, how to use them, and how they respect reduced motion."
sidebar:
  order: 5
---

Animation uses **GSAP** (with its free ScrollTrigger and SplitText plugins) and **Lenis** for smooth scrolling. You don't write animation code per page: you add an attribute to an element and the preset does the rest.

## Presets

| Attribute | What it does | Used by |
|---|---|---|
| `data-reveal` | Fades and rises into view as you scroll to it | Most modules |
| `data-reveal="stagger"` | Reveals each child one after another | Grids, lists |
| `data-split` | Splits a heading into lines that slide up | Hero headings |
| `data-parallax="0.15"` | Drifts slower or faster than the page (positive = slower) | Large images |
| `data-rise` | Rises into place as the page reaches the end | Footer wordmark |

Presets live in `site/src/motion/index.ts`. Add new ones there so every module can use them.

### Text that slides out from behind a mask

Never mask moving text with `overflow: hidden`: on tight line heights it cuts off descenders (g, p, y) and accents. Put the `reveal-mask` class on the masking element, together with the text's size class (the mask reaches a quarter of the text size past the line), and slide the text by at least `yPercent: 135` so it starts fully hidden. `data-split` headings, the Curtain and Preview Index menus and the Big CTA footer already work this way.

## When motion is off

- **Reduced motion**: if a visitor has asked their device for less motion, nothing animates and nothing is hidden.
- **Preview**: animations are off in the Studio preview so click-to-edit outlines line up.
- **No JavaScript**: content is only hidden for animation after the script confirms it can run, so nothing stays invisible if scripts fail.

## Scroll-driven modules

Big statement, Expanding media and Horizontal scroll story use GSAP's ScrollTrigger to tie their animation to the scroll position (`site/src/motion/scroll-modules.ts`). Each is a plain layout first; the script only adds motion when it's allowed (not reduced motion, not the Studio preview). The Horizontal scroll story pins its section and only does so on screens 768 px and wider. The Case study carousel's **Pinned** scrolling reuses the same engine (`initHorizontalStories()` and the `data-hstory-*` attributes, with `data-hstory-drift` for the image drift); the function only starts once per page, however many modules call it.

## Carousels

The carousel modules use [smooothy](https://github.com/vallafederico/smooothy), a tiny slider engine with inertial drag and snapping, driven by the same GSAP clock as everything else. It's wrapped in `site/src/carousel/index.ts`, which adds the arrows, counter, keyboard support, screen reader labels and reduced-motion behaviour, so modules never talk to smooothy directly. If we ever replace the engine, only that file changes. See [Carousels](/modules/overview/#carousels) for how they behave.

The Motion settings (parallax amount, direction, speed effect) reach the engine as data attributes on `<Carousel>`, via `carouselMotion(block)` in `site/src/lib/carousel.ts`.

There's no WebGL in the starter. smooothy itself has no WebGL tools; the effects on its demo site are custom three.js code. A WebGL carousel (images that bend or ripple as they move) can be added for a project that calls for it, as its own module.

To build a new carousel module, render `<Carousel>` (`site/src/components/Carousel.astro`) and spread `slideAttrs(i, total)` from `site/src/lib/carousel.ts` on each slide.

## Menus and footers

The [menus](/design/menus/) and the Wordmark and Reveal [footers](/design/footers/) have their own animations, built with the same tools and the same reduced-motion rules.

## Page transitions

An animation between pages, picked in **Site settings → Layout & style → Page transition**:

| Choice | What it does |
|---|---|
| None (default) | Every page loads normally |
| Curtain | A panel rises over the page and carries on off the top; the content drifts with it |
| Wipe | A panel slides in from the right and out to the left, pushing the page along |
| Columns | Bars rise one after another to cover the page, then carry on up |
| Stack | The page shrinks back like a card onto a dark pile, and a sheet slides up over it; the new page fades in |
| Slide-over | Once the next page is ready, it slides up over the old one, which steps back into the dark. Going back, the old page slides down and away |
| Carousel | The page zooms out into a row of the site's pages, the row slides to the next one, and it zooms in to fill the screen. The row follows the main menu (Site settings → Navigation), home first; pages in between show their name |

Going **back** plays the same transition the other way. Visitors who prefer reduced motion get an instant change, focus moves to the new page's content for keyboard and screen reader users, and the Studio's preview always loads pages normally so click-to-edit keeps working. The panels use `--color-page-transition` in `tokens.css` (ink by default).

**Entrances.** The new page's reveals (fade and rise, split headings) wait for the transition: with Curtain, Wipe, Columns and Stack, what's on screen comes in as the cover lifts; with Slide-over and Carousel, which show the new page whole, it's already in place. Further down, everything reveals on scroll as usual.

If the router can't swap the next page in (a slow or failed request, or a reload while developing), the browser loads it normally. The site remembers that a transition was under way, so that page starts covered and still plays the reveal.

In development, add `?transition=curtain|wipe|columns|stack|slide-over|carousel` to any URL to try one: it sticks for the visit, and `?transition=none` goes back to Site settings' choice.

**How it works.** The engine is [Interlude](https://github.com/codrops/interlude) by Codrops (MIT), copied into `site/src/lib/interlude/`; the transitions are `site/src/transitions/<name>.ts`, each loaded only when it's about to play. Picking a transition switches on Astro's router, which swaps pages without reloading. With None, the router isn't loaded at all.

**For developers: every page script runs through `onEveryPage()`.** Because pages swap without reloading, a script that sets things up "when the page loads" would only ever run on the first page. So every script that touches the page registers with `onEveryPage()` from `site/src/lib/page.ts`: it runs on the first page and after every navigation, and undoes itself when leaving.

```ts
import {onEveryPage} from '../lib/page'

onEveryPage((page) => {
  gsap.to('[data-thing]', {…})                            // undone on leaving (page.gsap)
  addEventListener('resize', fit, {signal: page.signal})   // window/document listeners: pass the signal
  page.onLeave(() => slider.destroy())                     // anything else
})
```

**Find elements with `pageAll()` / `pageOne()`, not `document.querySelectorAll()`.** Stack and Slide-over keep a still copy of the old page on screen while the new page is set up, with the same classes and data attributes; these helpers (from `site/src/lib/page.ts`) leave the copy out. `getElementById` is safe: the copy has no ids.

Listeners on elements inside the page need nothing: they go with the page. A module's `<script>` imports a file that registers itself once (`import '../../motion/scroll-modules'`), so several modules sharing one file don't set it up twice. Test new scripts on a page **reached by a link** and after pressing **Back**, with a transition on.

More transitions from Interlude (Circle, Peel, Slices, the WebGL ones and others) can be added later: copy the file into `site/src/transitions/` and add its name to `site/src/lib/page-transition.ts` and the Site settings list.
