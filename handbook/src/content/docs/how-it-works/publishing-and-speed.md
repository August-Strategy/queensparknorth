---
title: "Publishing and speed"
description: "How pages are cached, and how publishing makes changes appear right away."
sidebar:
  order: 3
---

## Pages are built on request, then cached

The site is **server rendered**: when someone visits a page, the host builds it from the latest published content. The result is then **cached at the edge** (on servers near the visitor):

- For **60 seconds** the cached page is served as is.
- For up to **10 more minutes**, visitors still get the cached page instantly while a fresh one is built in the background.

This keeps the site fast without rebuilding the whole site every time someone fixes a typo.

## Publishing clears the cache

When an editor publishes, Sanity calls the site's `/api/revalidate` address (a **webhook**). The site checks a shared secret, then clears its cache, so the next visitor sees the change.

Set the webhook up once per project, at launch, once the site answers on its real domain:

```bash
npm run webhook
```

It uses your Sanity login and `SANITY_REVALIDATE_SECRET` from `site/.env` (the host must have the same value), and points the webhook at `siteUrl` in `august.config.json`. Pass `-- --url https://client.com` for another address. Running it again replaces the old webhook, e.g. after a domain change. Form submissions don't trigger it.

To add it by hand instead: sanity.io/manage → API → Webhooks, URL `https://<site>/api/revalidate`, on create, update and delete, HTTP header `Authorization: Bearer <SANITY_REVALIDATE_SECRET>`.

Without the webhook, changes still appear, just up to a minute later.

## Preview is never cached

Draft previews skip the cache entirely, and so does the [preview domain](/how-it-works/editing-and-preview/#the-preview-domain), so editors always see their latest changes and visitors never see drafts.

## If Sanity is down

Pages show a short "Back in a moment" message with the right error code, so search engines try again later, and the error is never cached.

## Images

Images are served by Sanity's image CDN, resized and converted to modern formats on the fly. Editors can set a **hotspot** on each image so crops keep the important part in frame.
