# Changelog

Every change to the August starter, newest first. Add an entry with each change you push: what changed, in plain words, and anything a project built on an older version needs to do to catch up.

Versions: the first number changes when existing projects need work to upgrade, the second when something new is added, the third for fixes.

## Unreleased

### Added
- **Homepage prototype (Queen's Park North)**: `prototype/`, a static Astro workspace (`npm run prototype`, port 4340) built from the Figma homepage. Haskoy only, an 8px grid and 12 columns with a rail for the sticky name + nav. Content is typed like the future Sanity modules (`prototype/src/content/`), one folder per module. Motion: hero name parting to the corners on load, name + nav animating on after the hero, line and word reveals, parallax, trim-path rules and icons, the Trees · People stamp and the Shaped by Toronto explorer as pinned stages, and the 3D park map. No new packages: it uses the stack's Astro, Tailwind, GSAP, Lenis and `@qpn/interactive-map`.
  - Round 2: map and panel fit the screen below the name bar (min 40rem), Shaped by Toronto heading left-aligned, stage anchored to the top so topics no longer jump, curtain image change (rises when scrolling down, lifts away when scrolling back), mouse drag on carousels, arborist interview still.
  - Round 3: name and nav come in sooner; name words slide in from the left as they fade up, staggered, over a fading band; 232 px gap under the vision statement; Key elements is a slider (Carousel) instead of drifting with scroll; carousels clip at the nav rail.
  - Round 4: name + nav ride in on the top of the second section as it scrolls up, then stay pinned; no tree-status legend on the homepage map; the prototype's carousels now use smooothy like the site (`prototype/src/components/carousel.ts`, a port of `site/src/carousel/index.ts`: drag with inertia, snapping, keyboard, a subtle per-slide parallax, and a `carousel:update` event with progress and speed). smooothy 0.0.35 is the version the site already uses, so no new package for the repo. The Species cards show each tree as a 3D model from the map, turning a little with the slider's speed and settling back on a spring (`prototype/src/modules/trees/tree-cards.ts`); the photo stays as the fallback.
  - Round 5: a wider nav rail on desktop (`--rail`, at least 10.5rem) so content starts clear of the nav labels in every section; name + nav appear once the second section reaches the middle of the screen; Shaped by Toronto shows only the topic titles for inactive topics; every rule, divider and nav connector is 0.5px granite through one token (`--rule-width`, `--color-rule`).
  - Round 6: more space below the map; the design team list is one type step down with tighter rows; the hero card, its text and nav links are smaller; sliders now run until the last card is fully in view by every means (buttons, keys, drag, trackpad swipe: the true end is a snap point, and snapping waits until a swipe has finished), and no longer jiggle when the page is scrolled with a trackpad over them (only a mostly sideways swipe moves a slider); the park map builds up in layers the first time it comes into view (ground fades up, paths spread out from The Heart, buildings rise, trees grow in a ripple from The Heart, labels last), skipped with reduced motion; the Red oak and White oak Species cards show the client's tree scans (T139 and T51 from the client's Tree Species folder, white margins and the printed tree name cropped off) on the paper tone, and the 3D tree models in the cards are off (`treeModels`, kept in the code); the other Species cards keep their renders; reference copies of the material scenes (brick and terracotta, clay pipe, CLT, Douglas fir slats) are in `prototype/reference/material-scenes/`; Materials is no longer a slider but a staggered 2×2 grid of 3D material studies (the four reference scenes, rebuilt as modules by `generate-scenes.cjs`), cards sliding in from opposite sides, models turning slowly and draggable with a glide, one shared WebGL renderer drawing only the cards in view, the photos as fallback (`modules/materials/`); the last three sections of the wireframe (What's next, Facts and FAQ preview, Latest updates) are one closing section (`closing` module, `modules/closing/`): the steps ahead without dates, the Justin and Pat clip (still to come), placeholder update rows, and three questions in an accessible accordion with answers taken from facts already on the page; the nav's Facts and FAQ and Updates links now point into it; the Species cards are rebuilt in the Architectural style from Figma (new `speciesCards` module: species, botanical name, tree tag, image, relative height), one card for each of the client's seven tree scans (transparent, names cropped) in place of the ten render and scan cards, larger (510 × 680), with the crowns spilling past the card edges into the gap and every tree at one scale; the carousel parallax has a sideways-only `drift` mode for them; the Species row now starts and ends one crown's overhang in (72 px on desktop, 32 px on phones), so the first tree shows whole inside the rail's mask and the last whole before the screen edge (the carousel counts a margin before the first slide and after the last when working out its true end); the tree cards use a warmer paper, `--color-sheet` #F8F6F0, so they read off-white on the sage band.
- Materials: the turntable pauses when nobody is looking. Four seconds after the last scroll, pointer move over the section or drag, the turn and bob ease to a stop and nothing is drawn; any of those wakes it, easing back up.
- Prototype type scale (branch `typescale`): token names now match the Figma text styles (Display XL/L/M, H1–H6, Body Large, Body, Small, Label, Caption: `text-display-xl`, `text-h1`…`text-h6`, `text-body-lg`). Regular everywhere, Light only for the display sizes (hero, timeline years, figures, footer name), no Medium. Old names map as title/statement/word → h1, h2 (32) → h4, h3 (24) → h6, lead → body-lg, body-s → small, nav → body; live line heights and tracking kept.
- Phones: menu button and fly-out menu under lg; bigger map framing in portrait; phone tilt drives the map and clip-button parallax (lib/tilt.ts); carousels advance on a small touch nudge; design team names wider, roles 14px; park sounds unlock on iPhone (audio session playback, silent unlock in the tap).
- Variants: Growing trees (Species) and Museum (What's next) are now the defaults; Cards and Rail stay in the Variants menu and via ?species=cards / ?timeline=rail. The visit keys moved to qpn-v2-<key>, so older picks are dropped once.
- Growing trees: one way only. Once you have scrolled all the way past, the section folds to one still screen (the last tree, grown, with its name), so scrolling back up skips the seven-tree sequence. The page shifts by exactly the height taken out (only once the smooth scroll is at rest), so nothing jumps; it stays folded for the visit and opens again when the Species variant is switched. No leaf sounds while folded; reduced motion unchanged.
- Sound: a map tag (white dot and glass label) is one hover: a bridge covers the gap between them, and the same element never plays the hover twice within 300 ms.
- Park map: a zone with no surveyed trees inside its outline (The Heart, the paved hub: a genuine zero in map.json) no longer shows the line "0 trees in this zone: ."; the other zones keep their counts.
- Type scale: the prototype uses ten sizes, 12, 14, 16, 20, 24, 32, 48, 64, 128 and 160 (128 and 160 are display sizes for the top and bottom of the page). Labels 11 to 12, explorer copy 15 to 14, name bar and team list 18 to 16, Shaped by Toronto and Canadian materials titles 44 to 48, Trees / People and the footer line 40 to 48, timeline titles 28 to 32, "Beyond" 96 to 64, footer wordmark 166 to 160 (the hero size; 32 on phones), phone timeline years 80 to 64, phone vision statement 28 to 32.
- Contrast (WCAG AA): muted text is ink at 64% (was 55%, 4.2:1, now 5.8:1 on paper and 5.4:1 on sage), the inactive Shaped by Toronto topics are ink at 46% (was 30%, 2:1, now 3.2:1 for 24px text), the timeline captions use the muted token, and the growing-trees labels are muted instead of granite (4.4:1 on sage). Left as they are on purpose: the vision statement's words that fill in as you scroll, and the decorative ghost years (hidden from screen readers).
- What's next, museum: when all four columns fit beside the rail (at least 19.5rem each, from about 1500 px wide), they share the row and the slider and its arrows switch off; narrower screens keep the slider.
- Species, Cards variant: a full section space below the cards (the band that used to follow is gone), and the same tree preservation line and button under the heading as the Growing trees variant.
- Fix: when the page's scripts took more than 3 s to start (a cold local dev server, a slow connection), motion stayed off for the whole visit, so the species trees showed fully grown with no growth and smooth scroll was off. Motion now starts whenever the scripts arrive, unless the visitor prefers reduced motion.
- Load speed (all effects kept): the hero image loads first and the stamp images last (Img `priority`); the footer grain is a 35 KB WebP (was a 269 KB PNG) set only when the footer comes near; the map's Haskoy font moves to `@qpn/interactive-map/fonts.css`, loaded with the map, so the page fetches one Haskoy file; map data ships gzipped (`ez.bin.gz`, `trees.bin.gz`, 4.4 MB to 2.8 MB, unpacked in the browser with DecompressionStream; the pack tools write both); species scans use an 800 px copy when that is sharp enough and start loading 1.5 screens early; scroll effects are set up in small batches so the first screen answers sooner. Phone on slow 4G: hero shows at 3.3 s (was 5.0 s); full scroll 8.1 MB (was 12.3 MB).
- Species: the tree preservation line (“Arborists mapped every tree’s protection zone before anything new was placed.”) and the Tree preservation and planning button now sit under the Species heading; the separate “Every tree mapped.” band is gone (CtaBand stays in the code, unused).
- Park map: the open place panel scrolls on its own. Wheel, trackpad and touch over it move the panel, not the page or the map (data-lenis-prevent, overscroll contained); it takes focus so arrows and Page Down work; the close button stays pinned; a soft fade at the bottom shows while there is more below.
- Park map: the Sound pill fades out while the place panel is open (it sat over the next-area button) and comes back when it closes; on phones the glass labels stay on screen, 8 px in from the edges: a zone tag flips to the other side of its dot (or slides) and a feature tag slides, the dots never move.
- Name bar: no background band any more. Like the rail items, the name takes its colour from what passes under it (ink on light, paper over dark areas, the same dark-area detection and 0.25 s fade), with a very soft halo so it stays clear over imagery such as the map.
- Park map, Gabriel's Dec 17 changes from the map test page: frosted glass one-line labels (zone names beside a white dot on the zone's true map point, `dot` and `side` per zone in map.json; features as small glass tags); a white hover hatch on every zone but The Heart, which keeps Canopy crosses over its paper wash; the map 5% bigger; a click on the map away from a zone closes the panel; the panel flush to the screen edges at 576 px with a Carbon close and area buttons showing just the arrow and the name; its images in an infinite smooothy slider with Carbon arrows bottom right and dots bottom left (no counter), the native scroll-snap row until it loads. The Model library button hides while the panel is open.
- Park map and Materials performance: the map's shadow map redraws only when something changes it, hidden trees are packed out of the instanced meshes instead of drawn at zero scale, its shaders compile in the background before the first draw, and it starts loading two screens ahead; the material cards draw their idle turn at about 30 fps, with 1024 px shadow maps and textures scaled to 512 px.
- Hover sound while park sounds are on: a quiet grass flick (its first 0.3 s, gain 0.08, slight random pitch) as a mouse or trackpad reaches any link, button, data-click or data-hoverable element, or a map zone or feature. Moving within one element plays nothing more, at most one every 120 ms when sweeping, never on touch or pen, and a click within 150 ms fades it under the click. Hover sound in the Variants menu (?hover=grass|grit) switches to a tiny grit drop. Both files kept out of git; missing files are silent.
- Materials: from lg up the cards drift with the scroll, the top row to the right and the bottom row to the left, 48 px either side of their place (in place as the section is centred), with a scrub of 1.1 s for a little inertia (DRIFT and INERTIA in materials.ts). It moves each card's inner frame, so the slide-in and drag-to-turn are untouched. Off below lg and with reduced motion.
- Nav rail hover (and keyboard focus): the item's dot grows, its label slides right 5 px, and the other items fade to 40%, the current one included; all eases back when the pointer leaves. Reduced motion keeps only the fade. Also fixes the current item's larger dot, which the intro animation had been overriding.
- Growing trees: a quiet dry-leaf rustle (gain 0.1, slight random pitch) as each tree's reveal begins: once as the first tree starts growing in, then as each next tree starts growing, and scrolling back up as the previous tree starts to come back (REVEAL_AT = 3% of the growth, in species-growth.ts), timed on what is drawn rather than the raw scroll, and started 0.2 s into the file so its loudest moment lands right there, scrolling down or back up, while sound is on. Once per change: jitter at the edge or scrolling back and forth within a tree plays nothing more, a fast scroll past several trees plays one, never two within 400 ms, and a leaf still sounding fades under the next. The file is kept out of git like the others.
- Park map clicks (while sound is on): a stone tap when a place opens in the panel or the panel moves to another place (zone buttons, landmarks, a tap on the 3D park, previous / next) or the map style changes; a twig when the panel closes, on the panel image arrows and the Model library buttons. Drags, orbits, hovers and scrolling stay silent. Done by watching the map (modules/park-map/map-sounds.ts), so the map engine itself is unchanged.
- The sound toggle is now a pill: speaker icon (muted / on), the words Sound off / Sound on, and the five bars. Off it is paper with a hairline; on it fills canopy green. Light on dark over dark sections, a soft hover, the same keyboard and reduced-motion behaviour.
- Clicks, while park sounds are on: a soft stone tap for main actions (nav items, buttons, the interview play buttons, the tree preservation button) and a twig snap for secondary ones (carousel arrows and a drag settling on its card, What we heard topics, FAQ questions, the Variants menu, and turning sound on). Slight random pitch and volume, never twice within 80 ms. Any element gets one with data-click="main" or "secondary"; code can send a qpn:click event. The two files are kept out of git like the ambience, so pushed builds stay silent on clicks.
- How the trees are protected is off the home page. The Trees chapter now closes on a heading and button band (new ctaBand module: heading, one line, button; Sanity-ready): "Every tree mapped.", the client line "Arborists mapped every tree’s protection zone before anything new was placed.", and a "Tree preservation and planning" button to /the-trees (a V1 page still to build). It stacks on phones with the button full width. KeyList stays in the repo, unused, for The Trees page.
- Park sounds now play the park recording (park, birds, wind in trees, 66 s) where it sits locally, looped with a 1.5 s crossfade so there is no seam. Its web licence is not confirmed, so the file is kept out of git (.gitignore): pushed builds, and any copy without the file, fall back to the browser-made stand-in.
- Growing trees takes less scrolling: about 1.2 screens per tree instead of 2.2, and 0.8 for the first to grow in, so 8 screens of pinned scroll instead of 14.4. Each tree still grows fully and holds before the hand-off (the same proportions, shorter). One place to tune it: modules/species-growth/pacing.ts.
- Park sounds: a small toggle bottom right (five thin bars, flat when off, a gentle wave when on; light over dark sections; not printed) turns on a quiet ambience loop with a 1.5 s fade in, off with a 0.8 s fade. Off by default, never autoplays, quiet while the tab is hidden, the choice kept for the visit. Until the recording (park, birds, wind in trees) arrives it plays a soft wind-like stand-in made in the browser; set AMBIENCE_SRC in components/sound.ts to the file in public/audio/ to switch.
- Interview clips (Janet Rosenberg in the vision section, Dana Whitfield in The Trees): the name and role now sit below the still as a caption; the play button is round, centred on the still and magnetic on a mouse or trackpad (it leans up to 12 px toward the pointer, its icon 3 px further, and eases back on leave; off for touch and reduced motion). It still plays nothing until the real videos come in.
- Renders: every architectural render from the design team's deck shows with 15% more contrast (`--render-contrast: 1.15`, one CSS rule on `img[data-render]`; the images are flagged `render` in `content/images.ts`, ready to become a field in Sanity). Photos, interview stills, tree scans, the stamp, the material photos, the map and the 3D canvases are unchanged.
- Growing trees, an alternative look for Species (Figma 213:1037; `?species=growing` or the developer menu): a pinned stage where each of the seven tree scans grows up out of the ground along its own branches as you scroll (WebGL), then breaks into grains as the next one grows through it, with species, botanical name and tag changing beside it (`modules/species-growth/`). Growth maps are made from the scans by `prototype/scripts/growth-maps.mjs` (distance from the root flare measured along the ink). The canvas covers only the trees' area at up to 1.5× density, the breeze runs at 30 fps at rest, nothing runs off screen, and only the tree on show and the next are loaded, decoded in a worker. Reduced motion shows each tree finished. The cards stay the default.
- Developer menu, bottom left (`components/DevMenu.astro`): a small Variants button opens a panel with a toggle for every section that has more than one look (Species: Cards or Growing trees; Timeline: Rail or Museum). Switching swaps the section in place and sticks for the visit, like the URL flags; adding another is one entry in `lib/variants.ts`. Not printed.
- Stamp (second section): the finished stamp image shows 15% brighter (CSS brightness 1.15 on the stamp texture in the animation and on the still for phones and reduced motion); the source file is unchanged.

- Nav rail: each item and dotted connector now flips to paper on its own the moment a dark area passes under it (the night sections, the footer, or anything marked `data-nav-tone="dark"`), with a 0.25 s cross-fade (instant with reduced motion). The dots keep their colours and get a thin light ring on dark. The name bar still follows the section under it.

- The Trees: the large image beside the arborist clip is now the canopy view down onto the tree walk (`render-tree-walk-canopy.jpg`, from 261204 Comms Materials_11, 2550×1650, as in Figma 160:767), in place of the year-one understory render, which stays where else it's used.

- Park map: from lg up (with motion) the map now holds still under the name bar for a full screen of extra scroll (the section is about 200% of the viewport; first tried at 120%, which passed too quickly), using position: sticky so the map's canvas never moves or resizes. A gentle snap eases the last bit into the hold when scrolling down comes to rest within a fifth of a screen of it; it only acts once scrolling has stopped, never while you scroll, and never on the way back up. Phones and reduced motion scroll through as before.

- Materials: the brick and clay models (their textures are about 1.5 s of number crunching) are now built in a background worker instead of on the page, starting two and a half screens ahead of the section; shaders are compiled and textures uploaded a frame at a time, and each card gets its model before it scrolls into view. No more scroll freeze (was two long tasks, about 1 s and 0.5 s, mid-scroll) and no photo-to-model swap as the cards slide in. Pictures are pixel-identical to before; without worker support it falls back to building on the page as before.

- The nav rail now locks lower, at a new `--sticky-top` token (7rem): its first item lines up with the first rule of the pinned What we heard stage, which pins at the same token, and it stays there through the rest of the scroll (still 64px clear of the footer).

- People + Trees stamp: the trees behind the people blur to 1.5px at most (was 4px).
- What we heard: the "Source: City of Toronto engagement summary" line is gone (`source` is now optional on the module and only shows when set).

- Every slider (Key elements, Species, the museum timeline, the gallery) now slides in from the right when it scrolls into view, its slides a beat apart, with a fade (`data-reveal="slide"` on each slide's inner wrapper, run once per row in `motion/effects.ts`; still with reduced motion). The nav rail is tighter (24px dotted connectors, 4px either side, from 32 and 8) and stops 64px above the footer (48px on phones) instead of touching it.

- What's next has a second look, the museum timeline (Figma 190:369): a column per step on a 0.5px granite rule, a big pale year (2026, 2027, 2028, Beyond), the date and step, then a label, a park render and a caption, in a row that runs off the screen edge and drags like the other carousels. The rail stays the default; `?timeline=museum` (or `=rail`) switches it for the rest of the visit, and `timeline` on the closing module is the field Sanity will set.

- Stay informed rebuilt from Figma (177:345): What's next is a timeline with a moss track and a node per step, across from tablet up and down the left on phones, with the dates as typed in Figma (placeholders); Facts and FAQ beside Latest updates, now small article cards (thumbnail, date, headline); text buttons for More FAQ and View all updates; the voices clip is gone, as in Figma.
- New footer (Figma 169:344): the darkened tree over deep green with a grain, See you in the park, the Explore links with the hero card's markers and arrows, Contact and Design team, the park's name across the full width and a legal bar. The name bar and nav rail ride up with the footer's top edge, so they never sit over it. Tokens: `--color-moss`, `--color-moss-deep`, `--color-panel`, `--color-forest`.

- Nav, in page order: The Park, The Trees, What we heard (Shaped by Toronto, #what-we-heard), Made in Canada (#made-in-canada, heading now “Canadian people, Canadian materials.”, was “Made here.”), Stay informed (the merged closing section, #stay-informed; #updates and #faq inside it still work). Hero card arrows: down, down-right, both ways, up, right; Made in Canada has a granite marker. The rail now lights the item for the section across the middle of the screen, so a nav jump lights its own item (it lit the previous one). Same labels, order and arrows in Figma (homepage hero card and rail).

- **Park map**: tree model loading moved into `interactive-map/src/tree-models.js` (shared by the map and the new single-tree entry `@qpn/interactive-map/trees`, which draws trees in several places on one canvas, `tree-stage.js`). The map behaves as before. New `intro` mount option and `playIntro()`: a one-off build-up in layers, off by default and skipped with reduced motion.
- **Park map (Queen's Park North)**: the 3D map test moved into the repo as `interactive-map/` (an npm workspace, Three.js 0.187), with a `parkMap` module for a full-screen section on Home and a dev-only page at `/map-lab` (`npm run map`) that runs the map on its own with the design tools on. Landmark text and images are stand-in content from the deck until they move to Sanity; the site shows the Render style only. The streets, buildings and greenery around the park are calmed (faded and desaturated, `city` in `styles.js`) so the park stays the focus. Render is the only style on the site (Model is gone; Watercolour stays in dev mode), with lighter grass so the trees stand out. Map labels and panels use Haskoy (SIL OFL 1.1, bundled in `interactive-map/fonts/` with its licence). The map fades into the page colour (`--qpn-map-paper`, default #FDFCF8): a radial fade measured from the park thins and then drops the surrounding city, and the section's top and bottom edges melt into the page. The Render canvas clears to #f5f4f0 so its contrast grade lands on exactly #FDFCF8, and the warm glow is masked off the edges, so the fade ends on the page colour rather than pure white. The landmark panel has an architectural look: square corners, full-bleed images, smaller type with more space, regular weight (nothing above medium). Map labels, the tree tag and the legend follow it: small square paper tags in regular uppercase, selected in canopy green. Zones are numbered Tree Walk, The Heart, Café and washrooms, Commemorative Garden; labels sit at their own anchors (`l` in `map.json`) and use 14 px for zones, 12 px for features. New interface strings (`map*`) in `i18n.ts`.
- **Redirects in Site settings** (new Redirects tab): old address → new address, permanent (301) or temporary (302), with `/*` wildcards for whole sections. They only apply where no page exists. The new `site/src/middleware.ts` checks them only when a response would be a 404, so live pages never pay for the lookup and a redirect can't hide a page. The Studio refuses duplicates, loops and `/api` paths; the site refuses `//` targets and keeps the visitor's query string.
- **Staging password**: set `BASIC_AUTH_PASSWORD` (and optionally `BASIC_AUTH_USERNAME`, default `august`) on the host and the whole site asks for a login, with `noindex` and caching off. Preview links, editors in preview and the publish webhook get through. Remove at launch (`site/src/lib/basic-auth.ts`).
- **Structured data (JSON-LD)**: the business and website on the home page, from Site settings, and an article on each blog post (`site/src/lib/structured-data.ts`, new `structuredData` prop on `Base.astro`).
- **Logo for search engines** in Site settings → SEO: sent in the structured data as a PNG (new `pngUrl()` in `lib/sanity/image.ts`, so SVG uploads work too). The header and footer keep using the SVG marks in code.
- **Better share cards**: `og:site_name`, image size and alt text, and `og:type` article on posts. Case studies and posts fall back to their cover image and summary/excerpt when their SEO fields are empty.
- **`/favicon.ico`** redirects to `favicon.svg` instead of rendering a full 404 page for every bot.
- **`npm run webhook`** creates (or replaces) the publish webhook for the live domain through Sanity's API, instead of setting it up by hand.
- **Site settings grouped into boxes** (fieldsets) inside each tab: Spacing, Shape, Menu style, Menu content, Footer style, Footer content, How to reach you (email and phone side by side) and Contact form. Form only: no data changes, nothing to migrate.
- **Security headers** on every server response (`site/src/lib/security-headers.ts`): `frame-ancestors` limited to the site, its Studio and sanity.io, plus `nosniff`, `Referrer-Policy`, `Permissions-Policy` and, live on https, `Strict-Transport-Security`.
- **`npm run backup`** saves the whole dataset (with images, or `--no-assets`) to `backups/`, which is git-ignored. The `load-content` skill runs it before writing.
- **Pictures in the Studio's + Add item menu**: a grid of module thumbnails (`studio/static/modules/`), with the list view still available. `npm run handbook:shots` now makes them alongside the handbook images.
- **RSS feed** at `/rss.xml` when the blog is on (newest 50 posts), linked from every page.
- **`/llms.txt`**: a plain-text guide to the site for AI assistants, built from the published pages, case studies and posts (hidden ones left out).
- **Announcement bar** (Site settings → General): one line and an optional link above the header. Visitors can close it until the text changes.
- **Privacy** tab in Site settings: a **Privacy policy page** (linked at the bottom of every page) and an optional **Cookie notice** with equal Accept and Decline buttons, plus "Cookie choices" in the footer to change the answer. `site/src/lib/consent.ts` gives tracking code `onConsent()` to wait on. The seed adds a sample privacy page with headings only.

- **Card style** in Site settings → Layout & style → Cards: **Classic** (as before) or **Caption line**, a thin line under the image with title, services and year in small uppercase, muted until hover, with optional 01, 02… numbers. One setting covers the Case study grid, the Case study carousel and "More work". New `--font-label` token (a system monospace by default), a shared `CaseStudyCaption.astro`, a `cards-caption:` Tailwind variant, and `?cards=classic|caption` in development.

- **Page transitions** in Site settings → Layout & style: None (default), Curtain, Wipe or Columns. Built on [Interlude](https://github.com/codrops/interlude) by Codrops (MIT, copied into `site/src/lib/interlude/`) and Astro's router, which loads only when a transition is picked and never in preview. Reduced motion gets an instant change; focus moves to the new page. `?transition=<name>` in development sticks for the visit.
- **French under `/fr`** (when `features.french` is on): French pages, case studies and posts at `/fr/<slug>`, `/fr/projets/<slug>`, `/fr/blogue/<slug>` (route words in `august.config.json` → `routes.fr`), French Site settings (`settings-fr`, only the per-language fields), a language switch in the header, hreflang and `og:locale`, French URLs in the sitemap, and every interface string in French (`site/src/lib/i18n.ts`). Lists on French pages show only French documents. Slugs are unique per language. The Studio splits Pages, Work, Services and Blog into English and Français, and its preview opens French documents at their French URLs. The three routes now share their loading (`site/src/lib/routes.ts`) and templates (`site/src/components/templates/`). The seed adds French samples when French is on.
- **Carousel page transition**, from Interlude, adapted: the row of pages follows the main menu (home first), and its name cards use the theme's display font, strongest weight and heading tracking.
- **Reveals wait for the page transition:** a page set up under a cover now holds its reveals until the transition reveals it, following the transition's `entrance` (Curtain, Wipe, Columns, Stack: on-screen content comes in as the cover lifts; Slide-over, Carousel: shown finished, so their copy of the page matches the real one). Before, the entrance played out of sight, or was photographed half-way.
- **Stack and Slide-over page transitions**, from Interlude: both keep a still copy of the old page on screen (`site/src/lib/interlude/old-page.ts`). Page scripts now find elements with `pageAll()`/`pageOne()` (`site/src/lib/page.ts`), which leave that copy out, so carousels, menus, the header overlay and the rest attach to the real page.
- **No sideways nudge when a transition starts or the menu opens:** pausing Lenis no longer hides the scrollbar (`.lenis-stopped` lost its `overflow: hidden` in `global.css`; the transition engine already blocks scrolling under the cover), and the open menu keeps the scrollbar's space with `scrollbar-gutter: stable`.
- **Page transitions recover from a full page load:** when Astro's router falls back to loading the next page normally (a slow or failed request, or a reload in development), the cover had played but the new page appeared with no reveal. The leave is now remembered for a few seconds (`sessionStorage`), and a page arriving that way starts covered and plays the reveal (`PageTransitions.astro`).
- **Every page script now runs through `onEveryPage()`** (`site/src/lib/page.ts`), so it works when pages swap without reloading and cleans up when leaving: motion presets, Lenis, the menu and header overlay, carousels, scroll modules, Work index, Image trail, Reveal footer, video loops, the contact form (Turnstile is drawn on each page), the cookie notice. The announcement bar's inline script re-runs (`data-astro-rerun`). `<main>` takes focus after a navigation (`tabindex="-1"`).

### Upgrading an older project
- French: this touches most of the site. Copy `site/src/lib/i18n.ts`, `routes.ts`, the new `project.ts`, `site/src/components/templates/`, `LanguageSwitch.astro`, `site/src/pages/fr/`, the new route files and `404.astro`, `queries.ts`, the `docRef`/`inLang`/`translations` fragments, the `inLang` filters in module queries, and the `t()` strings in components; in the Studio, `structure.ts`, `presentation/resolve.ts`, `project.ts`, the slug field's `isUnique` and the Site settings wrapper. Documents without a `language` count as English, so existing content keeps working. Run `npm run typegen` and redeploy the Studio.
- Page transitions: copy `site/src/lib/interlude/` (with `LICENSE`), `site/src/transitions/`, `site/src/interlude.config.ts`, `site/src/lib/page.ts`, `site/src/lib/page-transition.ts`, `site/src/components/PageTransitions.astro`, the Base.astro changes (router, `data-page-transition`, the layer, `<main tabindex="-1">`), `--color-page-transition` in `tokens.css`, the two rules at the top of `global.css`, and the `pageTransition` field (Page transition fieldset) and query line. Then move every page script to `onEveryPage()`: compare `motion/`, `nav/`, `carousel/index.ts` and the component `<script>`s with the starter's. Run `npm run typegen` and redeploy the Studio.
- Card style: copy `site/src/lib/cards.ts`, `site/src/components/CaseStudyCaption.astro`, the new `CaseStudyCard.astro` and `CaseStudySlide.astro`, the `index` props in `CaseStudyGrid.astro`, `CaseStudyCarousel.astro` and `work/[slug].astro`, the `cards` lines in `Base.astro`, `env.d.ts`, `--font-label` in `tokens.css`, the `@custom-variant` in `global.css`, `cardStyle`/`cardNumbers` in the settings query and schema (with the Cards fieldset). Run `npm run typegen` and redeploy the Studio.
- For this batch: copy `site/src/lib/security-headers.ts`, `consent.ts`, the new `site/src/middleware.ts`, `site/src/components/Announcement.astro`, `CookieNotice.astro` and `footer/FooterCredit.astro`, `site/src/pages/rss.xml.ts` and `llms.txt.ts`, the `FEED_QUERY`/`LLMS_QUERY` and settings projection in `queries.ts`, the footer fields in `lib/footer.ts`, the `Base.astro` changes, `scripts/backup.mjs`, `scripts/module-shots.mjs`, `studio/static/modules/`, the insert menu `views` in `studio/schemas/modules/index.ts`, and the `announcement`, `privacyPage` and `cookieNotice` fields with the Privacy group in `settings.ts`. Add `backups/` to `.gitignore`, run `npm run typegen` and redeploy the Studio.
- Copy `site/src/middleware.ts`, `site/src/lib/redirects.ts`, `basic-auth.ts` and `structured-data.ts`, `site/src/pages/favicon.ico.ts`, `scripts/webhook.mjs` (and the `webhook` script in `package.json`), the two `BASIC_AUTH_*` entries in `site/astro.config.mjs`, the `basicAuthOn` check in `site/src/lib/cache.ts`, the `redirects` field and group in `studio/schemas/documents/settings.ts`, and the share and structured data changes in `Base.astro`, `[...slug].astro`, `work/[slug].astro` and `blog/[slug].astro`. Run `npm run typegen` and redeploy the Studio.
- Redirects in `vercel.json` or `_redirects` keep working (the host runs them first); move them into Site settings so editors can maintain them.

### Changed
- **Normal letter spacing for large type**: a new `--tracking-heading` token (class `tracking-heading`) replaces every hard-coded tight tracking (`tracking-tight`, `-0.03em`, `-0.045em`…) in the type tokens, rich text, heroes, Big statement, Expanding media, Work index, Horizontal story, the menus and the Big CTA footer. It's 0 in this version; one value tightens everything again for a client who wants it. To upgrade, copy the token and swap those classes for `tracking-heading`.

### Fixed
- **Work index preview stuck on scroll**: the hover image stayed on screen, attached to the cursor, when the list scrolled away under a still mouse (scrolling fires no pointer events). It now checks what's under the cursor on every scroll and follows the new row or hides (`site/src/motion/portfolio.ts`).

### Upgrading an older project
- Copy `--font-weight-strong` and `--spacing-gutter`/`--spacing-gutter-y` from `site/src/styles/tokens.css`, the `b, strong, th` rule and the `prose-site` h4 line in `global.css`, and the grid gap lines in `site/src/layouts/Base.astro` and `lib/sanity/queries.ts`.
- Replace `font-bold`/`font-semibold` with `font-strong`. Swap the fixed gaps in card grids, the gallery and `slideGap` (`lib/carousel.ts`) for the gutter classes.
- Copy the Featured case study component, schema and query, and the Big statement component.
- For pinned carousels, copy the `case-study-carousel` folders (site and studio, including `CaseStudySlide.astro`), `studio/schemas/shared/carousel-motion.ts`, and the `initHorizontalStories` changes in `site/src/motion/scroll-modules.ts`. Run `npm run typegen` and redeploy the Studio.

### Added
- **Grid gap** in Site settings → Layout & style (0 to 80 px, default 24): the space between cards, gallery images and carousel slides, through the new `--spacing-gutter` token. Rows of cards with captions get 32 px more. The Asymmetric grid keeps its own spacing.
- **Pinned scrolling for the Case study carousel**: a new **Scrolling** setting, offered when the carousel shows six or more case studies. Pinned holds the section while scrolling moves the cards sideways, with a progress line and sideways image drift, using the Horizontal story engine. Phones, the preview and reduced motion get a swipeable row. Speed effect is hidden in Pinned mode, and the drift direction labels now say "movement" instead of "drag".
- **`--font-weight-strong`** token (class `font-strong`): the heaviest weight in the theme. Bold, `<strong>`, table headers and the Image trail heading now use it.

### Changed
- **No bold in this version**: `--font-weight-strong` is medium (500), so nothing on the site is heavier than medium. Raise the token per client to bring bold back.
- **Featured case study** is now side by side: a large cover image with a narrow panel lined up with its top (label, title, summary, client, year, services, "View case study"). The image drifts inside its frame on scroll. New **Image side** setting (left or right).
- **Big statement** runs the full width of the content area instead of stopping at about 26 characters a line.

## 0.7.0 · 2026-11-09 · Layout & style settings, three new heroes, descender fix

### Upgrading an older project
- Redeploy the Studio (`npm run deploy:studio`) so editors get the Layout & style tab.
- Copy `site/src/styles/tokens.css` (corner tokens), the `:root` corner block in `site/src/styles/global.css` and the theme lines in `site/src/layouts/Base.astro`. Then replace `rounded-card` with `rounded-media` on large single images, `rounded-field` on form fields, and `rounded-full` with `rounded-button` on buttons (see the handbook: Brand and styling).
- Run `npm run typegen`.
- For the new heroes, copy the three module folders (`hero-video`, `hero-trail`, `hero-split`) in `studio/schemas/modules/` and `site/src/modules/`, register them (six places, `docs/MODULES.md`), plus `site/src/nav/header-overlay.ts`, `site/src/motion/hero-trail.ts`, the Header, Section, Video and Media changes, `--font-accent` in `tokens.css`, and the header-over, trail and settle rules in `global.css`. Update the `needsHeading` check in `site/src/pages/[...slug].astro`. Redeploy the Studio.
- Copy the reveal-mask rules in `global.css`, the `linesClass` line and 135% slide in `site/src/motion/index.ts`, and the menu/footer markup changes (`MenuCurtain`, `MenuPreviewIndex`, `FooterBigCta`, `nav/variants/curtain.ts`, `preview-index.ts`).

### Added
- **Three new heroes** (27 modules now), each with a sample page:
  - **Hero · Video** (`/hero-video`): full screen, a silent looping Vimeo/YouTube/Mux video behind white text, Corner or Centred layout, a **Darken video** slider, pause button. Shows the poster until a video link is added.
  - **Hero · Image trail** (`/hero-trail`): full screen, bold centred heading, images drop along the mouse and fade. Image size and trail spacing sliders, optional inverted heading. Phones, reduced motion and preview get a still scatter of the first six images.
  - **Hero · Editorial split** (`/hero-split`): large heading with italic words in the new `--font-accent`, a tall image or looping video that settles from a slight zoom, a caption and up to four key facts; image on either side.
- **Header over full-screen heroes**: when a Video or Image trail hero opens the page, it slides under the header, which goes see-through (white text over video) until the visitor scrolls past (`src/nav/header-overlay.ts`). Without JavaScript the header stays solid.
- `<Video fill forceLoop>`: a silent loop that covers any box (embeds are cropped like `object-fit: cover`), with a movable pause button (`controlsClass`). `<Media>` passes `fill` through. `<Section>` takes `headerOver` and `attrs`.
- **Layout & style** tab in Site settings: **Content width** (slider, 960 to 2560 px), **Corner rounding** (slider, 0 to 40 px) and **Button shape** (Pill or Match corners). They apply site-wide as soon as they're published.
- Corner rounding scales with the element: thumbnails 0.5×, form fields 0.75×, cards 1×, large media 1.5× (1× on phones). New classes `rounded-thumb`, `rounded-field`, `rounded-media` and `rounded-button` alongside `rounded-card`.
- Number sliders in the Studio can show a unit (`rangeField({unit: 'px'})`) and sit in a field group.

### Fixed
- Pages opening with any hero module no longer get an extra hidden `h1`; the Preview Index menu also takes its image from the new heroes.
- Text reveals cut off descenders (g, p, y) on large headings, the Curtain and Preview Index menus and the Big CTA footer, during and after the animation. The masks now clip with a `clip-path` that reaches past the line (`reveal-mask` utility; SplitText masks get `split-line-mask`) instead of `overflow: hidden`, and text slides from 135% instead of 110% so it still starts fully hidden.
- The Hero image's bottom corners weren't rounded: the section spacing sat inside the rounded frame.

## 0.6.0 · 2026-11-08 · Media tab, carousels, scroll-driven modules and portfolio grids

24 modules now, up from 16 in 0.5.0.

### Upgrading an older project
- Run `npm install`: new packages are `smooothy` (site), `sanity-plugin-media` and `@sanity/ui` (Studio), and `playwright-core` (dev only, for handbook previews).
- Redeploy the Studio (`npm run deploy:studio`) so editors get the Media tab and the new modules.
- Copy the new module folders across if the project should have them (see `docs/MODULES.md` for the six places each module lives).

### Added
- **Two portfolio grid modules**: Asymmetric grid (staggered columns of mixed sizes, Stagger or Scatter pattern, columns drift at different speeds on scroll; one alternating column on phones) and Work index (large-type project list; hovering fades the other rows and shows the project image beside the cursor; inline thumbnails on phones). Motion in `site/src/motion/portfolio.ts`. The sample Work page uses both.
- **Three scroll-driven modules**: Big statement (words light up as you scroll; italic, accent and inline images; text size and fade sliders), Expanding media (image or video grows from a rounded frame to full screen; the heading splits in two and slides out to the screen edges, or fades; starting size and rounding sliders) and Horizontal scroll story (section pins while panels move sideways; Process or Timeline style, panel width slider, parallax). Plain layouts with reduced motion, in preview and without JavaScript; the story stacks on phones. Motion lives in `site/src/motion/scroll-modules.ts`. Sample content uses all three.
- **Module previews** in the handbook: a screenshot of every module on its page. `npm run handbook:shots` (with `npm run dev` running) retakes them all from the sample content, so they stay current when modules change. Uses `playwright-core` (dev only) with Chrome.
- Handbook: what to upload (size, weight, format), which formats visitors get (AVIF/WebP via `auto=format`), storage and bandwidth limits per plan, and why video goes through Vimeo/YouTube or Mux rather than straight into Sanity.
- **Three carousel modules**: Image carousel (images or videos; slide size, loop, parallax; also in case-study stories), Case study carousel (cards with parallax covers, optional "All work" link) and Testimonials (one quote at a time, looping).
- **Carousel engine**: [smooothy](https://github.com/vallafederico/smooothy) for drag, inertia and snapping, wrapped in `site/src/carousel/index.ts` with arrows, counter, arrow-key and Tab support, screen reader labels, reduced motion and a no-JavaScript fallback. Without the loop, the last slide stops flush with the right edge. Sample content uses all three.
- **Motion settings** on the Image and Case study carousels: turning Parallax on reveals Parallax amount (slider), Drift direction (against / with the drag) and Speed effect (slider: images shrink slightly while dragged fast).
- **Slider control** for number fields in the Studio (`rangeField()`), used by the motion settings. Draws its own track with a filled part up to the handle (the Studio's style reset hid the native track), in light and dark mode.
- **Media tab** in the Studio (`sanity-plugin-media`): browse, search, tag and folder every image, set alt text and credits once per image, see where each is used, bulk delete. It also becomes the image picker, so editors reuse images instead of re-uploading.
- Alt text set on an image in the Media tab is now the default everywhere it's used; a field's own alt text overrides it. The Studio only warns when an image has neither.
- Seeded images get their alt text on the image and a **sample** tag, so they can be found and deleted in one go before launch.

### Fixed
- Carousels were pushed far off the page whenever motion was on (fine in preview): their parallax setting used the same `data-parallax` attribute as the page parallax preset. Carousel settings are now `data-drift` and `data-drift-direction`, and the motion presets list their reserved names.
- Studio Presentation showed "Unable to connect" in local development: the click-to-edit code wasn't pre-bundled by Vite, so it failed to load. It's now pre-bundled (`optimizeDeps` in `site/astro.config.mjs`).

### Changed
- Handbook: tables span the full content width (they still scroll sideways on phones).
- Handbook: removed mentions of other client projects.
- Handbook: Turnstile setup per client (one widget per site in August's Cloudflare account, set up when the site gets its real domain) in Contact form, and in the launch checklist.
- Handbook: removed the "Why not Webflow?" section from Tech stack.

## 0.5.0 · 2026-11-08 · Audits, handbook and changelog

From an Astro best-practices audit and a WCAG 2.2 AA accessibility audit.

### Upgrading an older project
- Add `PREVIEW_HOST` to the site's environment once it's live, add the preview domain to the host, and point `SANITY_STUDIO_PREVIEW_URL` at it (see the handbook: Editing, preview and approval).
- Editors previewing must re-open the preview from the Studio once (a new preview cookie is set).

### Added
- **Handbook** (`handbook/`, Starlight): searchable documentation of the stack, workflow, every module, menu, footer and setting. `npm run handbook` to run it locally.
- **This changelog**, shown in the handbook.
- **Preview domain** (`PREVIEW_HOST`): live sites preview through e.g. `preview.client.com`, which is never cached, so editors always see drafts while clicking around.
- **"Back in a moment" page** with a 503 when Sanity can't be reached, instead of a server error. Never cached.
- **Pause button** on silent looping videos (Vimeo, YouTube, Mux). Loops start paused for reduced-motion visitors.
- **Accessibility page** in the handbook and an accessibility rule in `CLAUDE.md`.
- Studio warnings for missing alt text and video titles.

### Fixed: security
- Draft content could be unlocked by setting the preview cookie by hand. Preview now also needs an httpOnly proof cookie that can only be made with the read token.
- Contact form: redirects only go back to pages on the site; line breaks are stripped from single-line fields (they went into the email subject); a malformed request returns 400 instead of crashing; with only the Turnstile site key set, the form now refuses messages instead of skipping the check.
- Publish webhook compares the secret in constant time and no longer echoes errors.

### Fixed: accessibility
- Focus ring now uses the ink colour, so it shows on filled buttons and in Contrast sections (it was invisible on dark buttons).
- Skip link and "Back to top" now move keyboard focus, not just the scroll position.
- Focus rings on menu links were clipped by the animation masks (Curtain, Preview Index, Accordion).
- Content that hadn't animated in yet stayed invisible when reached with Tab; it now appears at once.
- Every page has an `h1`; list modules without a heading get a hidden `h2` so card headings don't skip a level.
- Island menu is now a disclosure (its toggle sits outside the panel) rather than a modal dialog.
- Sticky header and Island bar no longer cover focused elements; the Reveal footer scrolls into view when a link in it gets focus.
- Contact form: visible required/optional labels, field borders at 3:1 contrast, errors listed and announced, focus moved to the first problem, button stays focusable while sending, no-JS error message.
- Links that open a new tab say so to screen readers; arrows and menu numbers are hidden from them; menu links mark the current page; card images inside links have empty alt text.
- Featured case study no longer puts a video player inside a link.
- Reduced motion now also covers the accordion menu, Preview Index hover image, Big CTA hover and card zoom.
- Page language comes from `august.config.json`.

### Fixed: other
- First hero image and case-study hero no longer fade in (faster main image, no flash). Animated content is hidden before first paint instead of flashing, with a fallback if scripts fail.
- Click-to-edit markers no longer leak into email, phone, social and team links in preview.
- `/about/` and `/about` share one canonical URL.
- Unknown pages are titled "Page not found".
- Sitemap escapes URLs and returns 503 if Sanity is down.
- Logo wall images have dimensions (no layout shift) and SVG logos are served as SVG.
- Anchor links work for `/page#section` on the same page and for IDs starting with a number.
- Turnstile loads once even with two forms on a page.

## 0.4.0 · 2026-11-08 · Brand, menus and footers

### Added
- **August brand marks** as SVGs that take the text colour (`site/src/assets/brand/`), rendered with `<Logo variant="...">`: wordmark, stacked, outline, icon, crest, lockups, script tagline. Favicon and the Studio icon come from the August icon.
- **Four menu styles**, picked in Site settings → Navigation: Curtain, Preview Index, Accordion, Island. Shared behaviour for all of them in `site/src/nav/controller.ts` (focus moves into the menu, Tab stays inside, Escape closes, page behind is inert, scroll locks, reduced motion respected).
- **Menu groups**: a menu item can hold sub-links (e.g. About → Services, Team). Items can carry a preview image (used by Preview Index).
- **Header links setting**: show the links in the header on desktop automatically, always or never.
- **Four footer styles**, picked in Site settings → Footer: Wordmark, Reveal, Big CTA, Minimal. Shared columns and credit bar. Every style keeps "Site by August".
- **Footer button** field for the Big CTA footer.
- **Dev previews**: add `?menu=` and `?footer=` to any local URL to try a style without touching the Studio.

### Changed
- Footer redesigned: closing line, link columns, credit bar and the wordmark set edge to edge, rising in as the page ends.
- 404 page shows the August crest.

## 0.3.0 · 2026-11-08 · Real sample photography

### Added
- `assets/web/`: 43 photographs resized for the web (2000px, sRGB JPEG) and grouped into six sample projects in `assets/web/manifest.json`. The originals in `assets/High Resolution/` stay out of git.

### Changed
- `npm run seed` uploads these photos for the sample case studies (falls back to generated placeholders). `npm run seed -- --force` resets sample content and removes old sample IDs.

## 0.2.0 · 2026-11-08 · Sample content

### Added
- `npm run seed` (run by `new-project`): Site settings, home/work/about/contact/blog pages that use every module, six case studies, four team members, four services and three posts, all labelled "Sample".
- Generated placeholder images (no image files needed) in `scripts/placeholders.mjs`.

## 0.1.0 · 2026-11-08 · First version

### Added
- **Site**: Astro 7 (server rendered) with Tailwind 4 design tokens, deployable to Vercel or Cloudflare (`august.config.json` → `host`). Pages are cached at the edge for 60 seconds and cleared on publish.
- **Studio**: Sanity Studio 6 in `studio/`, with a page builder of 16 modules, case studies, team, services, blog posts (optional), Site settings and saved form submissions.
- **Preview inside Sanity**: the Presentation tool opens the site in draft mode with click-to-edit overlays. Editors preview drafts; the approver publishes.
- **Contact form**: spam honeypot plus optional Cloudflare Turnstile, email through Resend, every submission saved in Sanity.
- **Motion**: GSAP (ScrollTrigger, SplitText) and Lenis smooth scrolling through data attributes (`data-reveal`, `data-split`, `data-parallax`). Off for reduced motion and in preview.
- **Video**: one field for Vimeo/YouTube links, or Mux uploads when `features.mux` is on.
- **French-ready**: document translations switch on with `features.french`.
- **Setup script**: `npm run new-project` creates the Sanity project in the August organisation, tokens, CORS, env files, sample content and deploys the Studio.
- **AI helpers** in `.claude/skills/`: new-project, add-module, load-content, launch-handover. `CLAUDE.md` holds the rules Claude follows in this repo.
- **Docs**: `docs/MODULES.md`, `docs/LAUNCH-CHECKLIST.md`, `docs/EDITING-GUIDE.template.md`.
