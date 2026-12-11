---
title: "Tech stack"
description: "Every tool in the starter, what it does in plain words, and what it costs."
---

We picked each tool for three reasons: it works well with Claude Code, it's easy for clients, and it has a free tier that covers a typical marketing site.

## The core

| Tool | What it does | In plain words |
|---|---|---|
| **[Astro](https://astro.build)** 7 | Builds the website | Turns content into fast web pages. It sends almost no JavaScript to visitors, so sites load quickly. Pages are built on request and then cached. |
| **[Sanity](https://www.sanity.io)** (Studio 6) | Stores and edits content | The "CMS". Editors log in to the Studio to write pages, upload images and approve changes. Content lives in Sanity's cloud. |
| **[Tailwind CSS](https://tailwindcss.com)** 4 | Styles the site | A way to style pages with short class names. All colours, fonts and spacing come from one file of design tokens. |
| **[smooothy](https://github.com/vallafederico/smooothy)** | Carousels | Gives the carousel modules their smooth drag-and-snap feel. Tiny, free (MIT) |
| **[GSAP](https://gsap.com)** + **[Lenis](https://lenis.darkroom.engineering)** | Motion | GSAP animates (reveals, split-text headings, parallax, menus). Lenis makes scrolling smooth. Both switch off for people who ask their device for less motion. |

## Hosting

The site runs on **Vercel** or **Cloudflare**. Both are supported; you pick one per project with a single setting (`host` in `august.config.json`).

| | Vercel | Cloudflare |
|---|---|---|
| Best when | The client already uses Vercel, or we want the simplest setup | We want the cheapest scale, or the client's domain is already on Cloudflare |
| Free tier | Hobby plan is non-commercial; client sites need Pro ($20/month per seat) | Free plan allows commercial use |

The **Studio** is hosted by Sanity for free at `<client>.sanity.studio`.

## Services the site connects to

| Service | Used for | Cost |
|---|---|---|
| **[Resend](https://resend.com)** | Sends contact form emails | Free up to 3,000 emails a month |
| **[Cloudflare Turnstile](https://www.cloudflare.com/products/turnstile/)** | Stops spam on the contact form, without puzzles | Free |
| **[Mux](https://www.mux.com)** (optional) | Hosts uploaded video and streams it at the right quality | Pay as you go; most marketing sites stay within the free allowance |
| **Vimeo / YouTube** | The default for video: paste a link | Whatever the client already pays |
| **[Sanity Media plugin](https://www.sanity.io/plugins/sanity-plugin-media)** | The Media tab: one library of every image, with alt text, tags and folders | Free |

## Sanity plans

New projects start in the **August Strategy** organisation on Sanity's **Free** plan (Admin and Viewer roles only). If a client needs people who can draft but not publish, the **Growth** plan ($15 per seat per month) adds Contributor and Editor roles. At launch, the project is transferred to the client's own Sanity organisation.

## Building with Claude

The repository is set up so Claude Code can do most of the routine work: `CLAUDE.md` lists the rules for the codebase, and four **skills** handle common jobs (new project, add a module, load content, launch and handover). See [Working with Claude](/reference/working-with-claude/).
