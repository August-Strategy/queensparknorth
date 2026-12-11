---
title: "Editing, preview and approval"
description: "How editors see their changes on the real site before publishing, and who approves."
sidebar:
  order: 2
---

Every August site has a **preview and approval step**. Nothing goes live by accident.

## How preview works

1. An editor opens a page in the Studio and makes changes. They're saved as a **draft** automatically.
2. They open **Presentation** (top of the Studio). It shows the real website, with their draft changes, inside the Studio.
3. Clicking any text or image on that preview jumps to the field that controls it ("click to edit").
4. **Open in new tab** gives a full-screen preview to share in a meeting.

Behind the scenes, the Studio opens the site through a signed link (`/api/draft-mode/enable`). That sets two private preview cookies for that browser only, one of which can only be created with the site's secret token, so nobody can see drafts by faking a cookie. The site then reads drafts with a read-only token that is never sent to visitors. Animations are switched off in preview so the click-to-edit outlines line up.

## The preview domain

Live sites are previewed through a second address, such as `preview.client.com`, pointing at the same site. Pages there are never cached, so editors always see their latest drafts as they click around (on the main domain, the host's cache could hand them the published page instead). Search engines are told to ignore it.

Set it up once at launch (it's on the [launch checklist](/launch/checklist/)):

1. Add `preview.client.com` as a domain on the site's Vercel or Cloudflare project.
2. Set `PREVIEW_HOST=preview.client.com` in the site's environment.
3. Set `SANITY_STUDIO_PREVIEW_URL=https://preview.client.com` for the Studio and redeploy it.

While building locally, nothing is cached, so this isn't needed.

:::note
Preview happens inside Sanity, not on separate "preview deployments". Preview deployments on Vercel or Cloudflare are only for August's own code changes.
:::

## Who approves

Agree this with the client at kickoff: **who previews, and who publishes**.

| Sanity plan | Roles available | Typical setup |
|---|---|---|
| Free | Administrator, Viewer | August edits and publishes after the client approves the preview link |
| Growth ($15/seat/month) | adds Contributor (drafts only) and Editor (can publish) | Client team drafts; one approver publishes |

## Leaving preview

Outside the Studio, an **Exit preview** button appears in the bottom corner of a previewed page. It clears the preview cookie.
