---
title: "Day to day"
description: "The normal rhythm of building a client site with the starter."
---

## A typical build

1. **Brand it.** Swap the logos in `site/src/assets/brand/`, set colours and fonts in `site/src/styles/tokens.css`, and pick a [menu](/design/menus/) and [footer](/design/footers/) style in Site settings.
2. **Load content.** Ask Claude to "load the content" from the client's deck, doc or image folder. It creates drafts in Sanity for case studies, team, services and page copy.
3. **Build pages.** In the Studio, open a page and add modules. Most pages need nothing new.
4. **Add what's missing.** If a design needs a section the starter doesn't have, ask Claude to "add a module" (from a description or a Figma frame). See [Adding a module](/modules/adding-a-module/).
5. **Review.** Share the Studio preview with the client. They see drafts on the real site before anything is published.
6. **Launch.** Work through the [launch checklist](/launch/checklist/), then [hand over](/launch/handover/).

## Commands you'll use

| Command | What it does |
|---|---|
| `npm run dev` | Runs the site and Studio locally |
| `npm run check` | Checks the code for mistakes |
| `npm run build` | Builds everything, like the host will |
| `npm run typegen` | Updates TypeScript types after changing the Studio schema |
| `npm run seed` | Adds sample content (`-- --force` to reset it) |
| `npm run deploy:studio` | Publishes the Studio to `<client>.sanity.studio` |
| `npm run handbook` | Opens this handbook locally (http://localhost:4330) |
| `npm run handbook:preview` | Builds the handbook and serves it with search working |
| `npm run handbook:shots` | Retakes the module preview images for this handbook and the Studio's **+ Add item** menu (needs `npm run dev` running) |
| `npm run backup` | Saves the whole dataset to `backups/` (not committed). Run it before an import, a migration or a transfer. `-- --no-assets` skips the images |
| `npm run webhook` | At launch: creates the publish webhook for the live domain |

## Trying styles without touching content

While the site runs locally, add these to any address:

- `?menu=curtain`, `?menu=previewIndex`, `?menu=accordion`, `?menu=island`
- `?footer=wordmark`, `?footer=reveal`, `?footer=bigCta`, `?footer=minimal`

## Things that can look broken but aren't

- **The Studio shows something different from the site.** The Studio (and its preview) shows your **draft**; the site shows what's **published**. Publish, or check the draft badge at the top of the document.
- **A change takes a minute to appear locally.** Published content comes through Sanity's CDN, which can lag up to a minute. Refresh again.
- **Animations don't play in the Studio preview.** Motion is switched off there on purpose, so click-to-edit outlines line up.

For example: `http://localhost:4321/about?menu=island&footer=reveal`. These only work in development.
