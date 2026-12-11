---
title: "Pages"
description: "Building pages from modules, the home page, and SEO fields."
sidebar:
  order: 1
---

A **page** is a title, an address (slug) and a list of [modules](/modules/overview/).

| Field | Notes |
|---|---|
| Title | The page's name. Also the browser tab title unless SEO says otherwise |
| Slug | The address, e.g. `about` → `/about`. Lowercase letters, numbers and hyphens |
| Modules | The sections, top to bottom |
| SEO | See below |

## The home page

The page shown at `/` is whichever page is set in **Site settings → General → Home page**.

## SEO fields

Pages, case studies and posts each have an **SEO** tab:

| Field | Notes |
|---|---|
| Title | Shown in search results and browser tabs. Defaults to the page title |
| Description | The summary under the title in search results |
| Share image | Shown when the page is shared on social media. 1200 × 630 works best |
| Hide from search engines | Keeps the page out of Google (and out of the sitemap) |

When a page has no SEO description or share image, the defaults from **Site settings → SEO** are used.

## Automatic extras

- `/sitemap.xml` lists every published page, case study and post.
- `/robots.txt` points search engines to the sitemap.
- A made-up address shows the 404 page.
