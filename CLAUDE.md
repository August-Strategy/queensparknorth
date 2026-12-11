# August starter — instructions for Claude

This repo is an **August Strategy** client website built from the `august-astro-base` template: **Astro 7** (site) + **Sanity Studio 6** (content), Tailwind v4 design tokens, GSAP + Lenis motion. One repo, two apps:

| Folder | What | Runs on |
|---|---|---|
| `site/` | The public website, server-rendered so Sanity's live preview can show drafts | Vercel or Cloudflare (`august.config.json` → `host`) |
| `studio/` | The Sanity editor | `<client>.sanity.studio` |
| `august.config.json` | Client name, host, Sanity project, features (blog, mux, french), routes. **Both apps read it.** | — |
| `handbook/` | Documentation site for the starter (Starlight). Not part of client sites | — |

Skills in `.claude/skills/` cover the common jobs: **new-project**, **add-module**, **load-content**, **launch-handover**. Use them.

## Commands

```bash
npm run dev          # site :4321 + studio :3333
npm run check        # astro check + schema validation
npm run build        # builds studio then site; run before every push
npm run typegen      # regenerate site/src/sanity.types.ts from the schema
npm run new-project  # set up a fresh copy for a client
npm run seed         # sample pages, case studies, team, services, posts + Site settings (safe to re-run)
npm run seed -- --force   # replace the sample content with fresh copies
npm run webhook      # at launch: create the publish webhook for the live domain
npm run backup       # save the dataset to backups/ (git-ignored); run before imports and migrations
npm run handbook     # the handbook on :4330
npm run handbook:shots    # retake module previews for the handbook and the Studio's Add item menu (dev server must be running)
```

`STARTUP.md` is the short how-to-run guide for people; `CHANGELOG.md` logs every change. There are 27 modules (`docs/MODULES.md`), including three extra heroes; their sample pages are `/hero-video`, `/hero-trail` and `/hero-split`.

Always run `npm run check` and `npm run build` after a change, and read the output. Don't push a failing build.

## The module contract (most changes touch this)

Pages are stacks of **modules**. Each module is exactly four things, all named after the same schema name (camelCase, e.g. `logoWall`):

1. `studio/schemas/modules/<kebab-name>.ts` — schema, built with `defineModule()` (adds tone/anchor section options, preview, insert-menu group)
2. registered in `studio/schemas/modules/index.ts` → `allModules` (and `storyModuleNames` if it belongs in case-study stories)
3. `site/src/modules/<kebab-name>/query.ts` — the GROQ projection, composed from `site/src/lib/sanity/fragments.ts`
4. `site/src/modules/<kebab-name>/<PascalName>.astro` — the component, wrapped in `<Section block={block}>`

…and registered in **both** `site/src/modules/registry.ts` (query) and `site/src/modules/Modules.astro` (component). Full details: `docs/MODULES.md`.

## Rules

1. **Content model: data, not presentation.** Name fields for what they are (`heading`, `summary`), not how they look. Offer at most two variants per module; more means a new module.
2. **Never delete a schema field that may hold content.** Deprecate it (`deprecated`, `readOnly`, `hidden`) — see the Sanity schema rules.
3. **Stega:** in preview, strings carry invisible click-to-edit markers. Wrap any value used for logic, classes, attributes, URLs or `<head>` in `clean()` (`site/src/lib/clean.ts`). Never clean text you render.
4. **Images** always go through `<SanityImage>` (srcset, hotspot, alt) and are queried with the `image` fragment, which falls back from the field's `alt` to the alt text set on the asset in the Media tab (`sanity-plugin-media`). Every image field uses `imageField()` or `altTextCheck`. Reuse uploaded assets; never create "image" documents to hold images. **Video** always goes through `<Video>`/`<Media>`, never uploaded as a file to Sanity. Don't hand-roll `<img>` or iframes for Sanity content.
5. **Styling:** use the tokens in `site/src/styles/tokens.css` via Tailwind classes (`bg-paper`, `text-ink`, `text-title`, `py-section`). Corners use the class for what the element is (`rounded-thumb`, `rounded-field`, `rounded-card`, `rounded-media`, `rounded-button`), never a hard-coded radius; space between repeated items (cards, gallery images, slides) uses `gap-gutter`/`gap-x-gutter`/`gap-y-gutter-y`/`pr-gutter`, never a fixed gap: editors set the base rounding, grid gap, content width and button shape in Site settings → Layout & style. The heaviest weight is `font-strong` (`--font-weight-strong`); don't use `font-bold`. Large type uses `tracking-heading` (`--tracking-heading`, normal by default), never `tracking-tight` or a hard-coded negative value. Per-client restyling starts in `tokens.css`, not in components.
6. **Carousels:** every slider uses `<Carousel>` (`site/src/components/Carousel.astro`) with `slideAttrs()` on each slide; the engine (smooothy) is only ever imported in `site/src/carousel/index.ts`. Don't add another slider library or call smooothy from a module. Give the carousel's `<Section>` `class="overflow-x-clip"` so slides can run to the screen edge.
7. **Motion:** every script that touches the page registers with `onEveryPage()` (`site/src/lib/page.ts`) and cleans up through it (`page.signal` for window/document listeners, `page.onLeave()` for the rest; GSAP tweens are undone automatically). Page transitions swap pages without reloading, so a plain "on load" script only runs on the first page. Opt in with data attributes (`data-reveal`, `data-reveal="stagger"`, `data-split`, `data-parallax`) handled in `site/src/motion/index.ts`. Motion is off in preview and for reduced-motion visitors; content must read fine without it. Scroll-driven modules (statement, expanding media, horizontal story) live in `site/src/motion/scroll-modules.ts`: plain layout first, motion only when allowed, never pinning on phones.
8. **Headings:** Hero is `h1` only when it's the first module (`index === 0`). Never store heading levels in Sanity.
9. **No new packages, adapters or plugins without asking Gabriel.** The stack is deliberately small.
10. **Never invent client facts** (names, numbers, results, quotes) when writing content. Ask.
11. **Secrets** live in `site/.env` / `studio/.env` (git-ignored) and in the host's environment settings. Never commit them or paste them into chat.
12. **Approval:** content goes live when someone clicks Publish in the Studio. When loading content, create **drafts** for the client or Gabriel to review; don't publish on their behalf unless asked.
13. **Accessibility (WCAG 2.2 AA):** every page has one `h1` (`[...slug].astro` adds a hidden one when the page doesn't open with a Hero); list modules render a hidden `h2` when their heading is empty; links that open a new tab include `<NewTab />`; images inside a link that already has text get `alt=""`; decorative symbols (arrows, numbers) get `aria-hidden="true"`; don't remove focus outlines (the global ring uses `--color-ink`, so it works on filled buttons and Contrast sections); don't wrap a video in a link; anything that moves on its own needs a pause control and must respect reduced motion. Check new work with the keyboard: Tab through it, Escape out of it.
14. **Log changes to the starter** in `CHANGELOG.md` and update the matching handbook page in `handbook/src/content/docs/` in the same change.

## Languages

English at `/`, French under `/fr` when `features.french` is on (`august.config.json`; French route words in `routes.fr`). Each language has its own documents (`language` field), linked as translations by the document internationalization plugin; French Site settings are `settings-fr` and hold only per-language fields, the rest is read from `settings`. On the site:

- A component's language is `Astro.locals.lang`. Interface text goes through `t('key', lang)` from `site/src/lib/i18n.ts` (add every new string in both languages); never hard-code English in a component.
- Build URLs with `paths.*(slug, lang)` or `hrefFor(doc)`; reference projections use the `docRef` fragment (it carries `language`).
- Every query gets `$lang`; lists of documents filter with the `inLang` fragment.
- Routes share `site/src/lib/routes.ts` and `site/src/components/templates/`; `site/src/pages/fr/[...path].astro` serves French URLs.

## Brand marks

Logos live in `site/src/assets/brand/` as SVGs that use `currentColor`, rendered through `<Logo variant="...">` (`site/src/components/brand/Logo.astro`): `wordmark` (header, oversized footer), `icon` (favicon, "Site by August" credit, Studio icon), `crest` (404), `tagline` (footer), plus `stacked` and `lockup`. The template ships with August's marks as sample branding. For a client, replace the SVG files with theirs under the same names, regenerate `site/public/favicon.svg` and `studio/brand-icon.tsx` from their icon, and keep the "Site by August" credit in the footer.

## Navigation

Four menu styles ship with the base, picked per site in Site settings → Navigation → Menu style: **Curtain** (full screen, strips drop in, centred links), **Preview Index** (huge stacked links, hover shows the page's image beside the cursor), **Accordion** (numbered rows, groups expand) and **Island** (floating pill at the bottom that grows into a card). Curtain and Accordion show inline links on desktop by default; Preview Index and Island always use the toggle. "Header links" overrides that (auto / always / never).

- Items are Links or Groups (`navGroup`: a label, a link and child links). Each item can carry a preview image (used by Preview Index).
- Markup: `site/src/components/nav/Menu*.astro`. Animations: `site/src/nav/variants/*.ts`. Shared behaviour (focus trap, Escape, scroll lock, inert page, reduced motion) lives once in `site/src/nav/controller.ts`; a variant only supplies `open`/`close` timelines and an optional `setup`. Follow the `data-menu-*` contract at the top of the controller when adding a style.
- In development, add `?menu=curtain|previewIndex|accordion|island` to any URL to try a style without touching the Studio.
- On desktop inline links, a group shows as a single link to its own page; its children live in the menu and on that page.
- These are our own implementations of common patterns, inspired by menu showcases. Don't paste code from paid kits.

## Cards

Case study cards come in two styles, picked in Site settings → Layout & style → Cards: **Classic** and **Caption line** (rule + small uppercase `font-label` caption, muted until hover). The text under the image is `site/src/components/CaseStudyCaption.astro`, shared by `CaseStudyCard` (grid, "More work") and `CaseStudySlide` (carousel); `Base.astro` puts the choice in `Astro.locals.cards` and on `<html data-cards>`, and the `cards-caption:` Tailwind variant adjusts spacing around cards (e.g. `gap-y-gutter-y cards-caption:gap-y-gutter`). In development, add `?cards=classic|caption` to any URL.

## Footer

Four footer styles, picked in Site settings → Footer → Footer style: **Wordmark** (closing line, columns, and the logo edge to edge rising in at the bottom), **Reveal** (sits still under the page and is uncovered as the last section lifts away), **Big CTA** (one giant rolling link, "Footer button", else the email) and **Minimal** (a single quiet band on the page colour).

- One data shape for all of them: `buildFooter()` in `site/src/lib/footer.ts`. Components: `site/src/components/footer/Footer*.astro`; `FooterColumns` and `FooterCredit` are shared. Every style keeps the "Site by August" credit.
- Reveal only switches on when the footer fits the screen below the header (`data-reveal-on`, styles in `global.css`); otherwise it scrolls like a normal footer.
- In development, add `?footer=wordmark|reveal|bigCta|minimal` to any URL (it combines with `?menu=`).

## Routes

`/` = the page set in Site settings · `/<slug>` = pages · `/work/<slug>` = case studies · `/blog/<slug>` = posts (404 when the blog is off). Route names come from `august.config.json` → `routes`; if you rename one, rename the folder in `site/src/pages/` too.

## Preview

The Studio's Presentation tool loads the site with a signed link to `/api/draft-mode/enable`. That sets Sanity's perspective cookie plus an httpOnly proof cookie (`site/src/lib/preview.ts`, a hash of the read token), and `loadQuery()` only reads drafts when both are present, so nobody can unlock drafts by setting a cookie by hand. Published pages are edge-cached for 60s (`site/src/lib/cache.ts`) and cleared on publish by the `/api/revalidate` webhook.

Hosts' CDNs ignore cookies when serving a cached page, so on the main domain an editor clicking around in the preview could get the cached published page. Live sites therefore preview through a **preview domain** (e.g. `preview.client.com`, added to the same host project): set `PREVIEW_HOST` to that hostname on the site and `SANITY_STUDIO_PREVIEW_URL` to its URL in the Studio. Nothing on `PREVIEW_HOST` is cached, and `robots.txt` blocks it from search engines. Locally there is no cache, so `localhost` needs nothing.

If Sanity can't be reached, pages render `Unavailable.astro` with a 503 that isn't cached.

## Page transitions

Site settings → Layout & style → Page transition: None (default), Curtain, Wipe, Columns, Stack, Slide-over, Carousel (its row of pages follows the main menu, `#site-menu`). Stack and Slide-over keep a still copy of the old page in the layer while the new one is set up (`site/src/lib/interlude/old-page.ts`), so page scripts find elements with `pageAll()`/`pageOne()` from `site/src/lib/page.ts`, never `document.querySelectorAll()`. The engine is Interlude by Codrops (MIT), in `site/src/lib/interlude/` (keep its `LICENSE`); transitions are `site/src/transitions/<name>.ts`, listed in `site/src/lib/page-transition.ts`. `PageTransitions.astro` (the layer) is always on the page and runs each page's setup; `Base.astro` adds Astro's `<ClientRouter />` only when a transition is picked and never in preview. In development, `?transition=<name>` sticks for the visit (`?transition=none` clears it). Check new scripts on a page reached by a link and after Back.

## Middleware, redirects, structured data

`site/src/middleware.ts` adds **security headers** to every response (`site/src/lib/security-headers.ts`: `frame-ancestors` allows only the site, its Studio and sanity.io), then does two things: the **staging password** (only when `BASIC_AUTH_PASSWORD` is set; it also turns caching off, `site/src/lib/basic-auth.ts`) and **redirects** from Site settings → Redirects, looked up only when a response would be a 404 (`site/src/lib/redirects.ts`). Structured data (JSON-LD) is built in `site/src/lib/structured-data.ts` and passed to `Base.astro` as `structuredData`. `/rss.xml` (blog only) and `/llms.txt` are built from published content like the sitemap.

**Consent:** anything that sets cookies or tracks visitors (analytics, pixels, some embeds) must wait for `onConsent()` from `site/src/lib/consent.ts`, and the site needs the cookie notice on (Site settings → Privacy). Never load such a script directly.
