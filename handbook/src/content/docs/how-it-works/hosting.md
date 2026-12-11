---
title: "Hosting and environment"
description: "Choosing Vercel or Cloudflare, and the settings every deployment needs."
sidebar:
  order: 7
---

## Choosing the host

Set `host` in `august.config.json` to `"vercel"` or `"cloudflare"`. The site builds for that host automatically. To try the other one without changing the file, set `DEPLOY_TARGET=cloudflare` (or `vercel`) when building.

**Trying a production build locally.** The Vercel adapter can't be previewed on your machine, but the Cloudflare build can, in the same runtime Cloudflare uses. Stop `npm run dev` first (Astro runs one server per project), then build and serve with the same target:

```bash
DEPLOY_TARGET=cloudflare npm run build -w site
DEPLOY_TARGET=cloudflare npm run preview -w site
```

The Studio is always hosted by Sanity (`npm run deploy:studio`).

## Environment variables

These live in `site/.env` locally (the setup script fills them in) and in the host's settings for the live site. Variables starting with `PUBLIC_` are safe to show in the browser; the others are secrets and never leave the server.

| Variable | Purpose |
|---|---|
| `PUBLIC_SITE_URL` | The site's address, used for links, the sitemap and share previews |
| `PUBLIC_SANITY_PROJECT_ID`, `PUBLIC_SANITY_DATASET` | Which Sanity project and dataset to read |
| `PUBLIC_SANITY_STUDIO_URL` | Where the Studio lives, for click-to-edit links |
| `SANITY_API_READ_TOKEN` | Reads drafts for preview |
| `SANITY_API_WRITE_TOKEN` | Saves contact form submissions |
| `SANITY_REVALIDATE_SECRET` | Protects the publish webhook |
| `PREVIEW_HOST` | The [preview domain](/how-it-works/editing-and-preview/#the-preview-domain), e.g. `preview.client.com`. Live sites only |
| `RESEND_API_KEY`, `CONTACT_FROM_EMAIL`, `CONTACT_TO_EMAIL` | Contact form email |
| `PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Optional spam check |
| `BASIC_AUTH_PASSWORD`, `BASIC_AUTH_USERNAME` | Optional [staging password](#staging-password). Remove at launch |

## Staging password

Before launch, the site is online but shouldn't be public. Set `BASIC_AUTH_PASSWORD` on the host (and `BASIC_AUTH_USERNAME`, which defaults to `august`), then redeploy. Every page then asks for the username and password before showing anything, and search engines are told not to index it.

- Share the password with the client the same way as any other login, never in the Studio.
- While it's on, **nothing is cached**, so a host's CDN can't hand a stored page to someone who never typed the password.
- The Studio's preview keeps working: preview links are signed, and editors already in preview get through. The publish webhook gets through too.
- **At launch, delete both variables and redeploy.** The launch checklist has a line for it.

Locally, leave them empty. To try it, set them in `site/.env` and restart `npm run dev`.

## Security headers

Every response from the server carries a few standard headers (`site/src/lib/security-headers.ts`, added in `site/src/middleware.ts`):

| Header | What it does |
|---|---|
| `Content-Security-Policy: frame-ancestors …` | Only the site itself, its Studio (`<client>.sanity.studio`, or `PUBLIC_SANITY_STUDIO_URL`) and sanity.io may show it inside a frame. Stops other sites from hiding it under a fake page (clickjacking) |
| `X-Content-Type-Options: nosniff` | Browsers trust the file type the server states |
| `Referrer-Policy: strict-origin-when-cross-origin` | Other sites see which site a visitor came from, not the full address |
| `Permissions-Policy` | The site never asks for the camera, microphone, location or payments |
| `Strict-Transport-Security` | Live https only: browsers always use https for the next year |

If the Studio moves to a custom domain, set `PUBLIC_SANITY_STUDIO_URL` to it on the host, or the Studio's preview will be refused. If a client embeds a tool that needs the camera or location (a booking widget, a map with "find me"), loosen `Permissions-Policy` for that project.

The Studio has its own small file, `studio/.env`: the project ID, dataset, and `SANITY_STUDIO_PREVIEW_URL` (the site the preview opens).

## Features you can switch on

In `august.config.json` → `features`, then restart `npm run dev`:

| Feature | Adds |
|---|---|
| `blog` | Blog posts in the Studio, the Blog posts module, and `/blog/<slug>` pages |
| `mux` | Mux uploads in every video field |
| `french` | French under `/fr`: translated pages, case studies, posts and services, French Site settings, a language switch, hreflang. See [French and English](/content/languages/) |

Route names (`/work`, `/blog`) are set in `routes`. If you rename one, rename its folder in `site/src/pages/` too.
