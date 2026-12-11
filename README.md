# August starter (Astro + Sanity)

August Strategy's base for agency and marketing sites: case studies, team, services, blog, built from reusable modules with live preview inside Sanity.

- **Site:** Astro 7, server-rendered with edge caching, Tailwind v4 design tokens, GSAP + Lenis motion. Deploys to **Vercel or Cloudflare** (one setting).
- **Studio:** Sanity Studio 6 with a module page builder, Presentation (live preview and click-to-edit), Submissions inbox.
- **AI harness:** `CLAUDE.md` plus skills for new projects, new modules, loading client content, and launch/handover.

## Handbook

The full guide to the starter (stack, workflow, every module, menu, footer and setting) is the handbook in `handbook/`. Run it with `npm run handbook` and open http://localhost:4330. Changes are logged in `CHANGELOG.md`. For a quick reminder of how to start everything, see `STARTUP.md`.

## Start a client project

```bash
gh repo create gabrieldufresne/<client> --template gabrieldufresne/august-astro-base --private --clone
cd <client>
npm install
npm run new-project
npm run dev
```

Site: http://localhost:4321 · Studio: http://localhost:3333

Or open the folder in Claude Code and say **"set up a new project for <client>"**.

## What's where

```
STARTUP.md             how to run the starter, the handbook and a new client project
august.config.json     client, host, Sanity project, features (blog, mux, french), routes
site/                  Astro website
  src/modules/         one folder per module (27): Component.astro + query.ts
  src/styles/tokens.css  colours, type, spacing per client
  src/motion/          GSAP + Lenis presets, scroll-driven modules, portfolio grids
  src/carousel/        the carousel engine (smooothy, wrapped)
  src/nav/             the four menu styles
  src/components/footer/  the four footer styles
  src/pages/api/       preview on/off, contact form, cache refresh
studio/                Sanity Studio
  schemas/modules/     page-builder modules (defineModule)
  schemas/documents/   page, caseStudy, teamMember, service, post, settings, formSubmission
  components/          custom Studio controls (slider)
scripts/               new-project, seed, module previews for the handbook
handbook/              the documentation site (Starlight)
docs/                  modules, launch checklist, client editing guide template
.claude/skills/        new-project, add-module, load-content, launch-handover
CHANGELOG.md           every change, newest first
```

## Sample content

`npm run seed` (run automatically by `new-project`) fills a new project with sample case studies, team, services, posts and pages that use every module. Case studies use the photography in `assets/web/`, grouped into six projects in `assets/web/manifest.json` (2000px sRGB JPEGs resized from `assets/High Resolution/`, which stays out of git). Everything is labelled "Sample"; replace or delete it before launch. `npm run seed -- --force` resets it.

## Menu and footer styles

Four menu styles are built in: Curtain, Preview Index, Accordion and Island. Pick one in the Studio under Site settings → Navigation. To compare them locally, add `?menu=curtain`, `?menu=previewIndex`, `?menu=accordion` or `?menu=island` to any URL while `npm run dev` is running.

Four footer styles too: Wordmark, Reveal, Big CTA and Minimal, under Site settings → Footer. Try them with `?footer=wordmark`, `?footer=reveal`, `?footer=bigCta` or `?footer=minimal` (combine with `&menu=...`). Details for both are in `CLAUDE.md`.

## Features

Switch in `august.config.json`, then restart dev:
- `blog`: posts, the Blog menu and `/blog/<slug>`
- `mux`: Mux uploads in every video field (add the Mux token in the Studio's Videos tool)
- `french`: document translations in the Studio (front-end routing for `/fr` is set up per project)

## Environment

See `site/.env.example` and `studio/.env.example`. The setup script fills them in. On the host, add the same variables in its settings.
