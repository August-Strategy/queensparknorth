---
title: "The big picture"
description: "How the site, the Studio and the host fit together, from an edit to a published page."
sidebar:
  order: 1
---

## The three pieces

```
  Editors                  Sanity (cloud)               Visitors
 ┌──────────┐  saves   ┌────────────────────┐  reads  ┌──────────────┐
 │  Studio  │ ───────▶ │  Content: pages,    │ ◀────── │  Website     │
 │ (Sanity) │          │  case studies, ...  │         │  (Astro on   │
 └──────────┘          └────────────────────┘         │  Vercel or   │
       │                        │ on publish            │  Cloudflare) │
       │ preview                └──── webhook ───────▶ └──────────────┘
       └──────────── opens the site in draft mode ───────────▲
```

1. **Editors** write in the Studio. Their changes are saved as **drafts**.
2. In the Studio, the **Presentation** tool shows the real website with those drafts, so editors see exactly what will go live. See [Editing, preview and approval](/how-it-works/editing-and-preview/).
3. Someone with permission clicks **Publish**. Sanity tells the website (a "webhook"), which clears its cache so the change appears within seconds.
4. **Visitors** get fast, cached pages. See [Publishing and speed](/how-it-works/publishing-and-speed/).

## What a page is made of

```
Page "About"
 ├── Hero                (module)
 ├── Text and media      (module)
 ├── Services list       (module, pulls in Service documents)
 ├── Team grid           (module, pulls in Team member documents)
 └── Call to action      (module)
```

- **Documents** are things you create in the Studio's sidebar: pages, case studies, team members, services, blog posts, and one Site settings document. See [Content types](/content/pages/).
- **Modules** are the sections inside a page (or inside a case study's story). See [Modules](/modules/overview/).
- **Site settings** hold everything shared across pages: the menu, footer, contact details and default SEO.

## Where things live in the code

| Folder | What's inside |
|---|---|
| `august.config.json` | The project's one source of truth: client name, host, Sanity project, features (blog, Mux, French), route names |
| `site/src/modules/` | One folder per module: its look (`.astro`) and the content it asks for (`query.ts`) |
| `site/src/components/` | Shared pieces: header, footer, menus, images, video, buttons |
| `site/src/styles/tokens.css` | Colours, fonts, sizes. The one file to restyle per client |
| `site/src/motion/` | Animation presets |
| `site/src/pages/` | Routes (pages, case studies, posts) and the small APIs (preview, contact form, cache refresh) |
| `studio/schemas/` | What can be edited: documents, modules, shared fields |
| `scripts/` | The setup and sample-content scripts |
| `.claude/skills/` | Instructions Claude follows for common jobs |
