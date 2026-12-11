---
title: "Search and sharing"
description: "What the site tells search engines and social apps, and where each piece comes from."
sidebar:
  order: 8
---

Most of this is automatic. Editors fill in the fields; the site turns them into the hidden tags that Google, LinkedIn, Slack and iMessage read.

## Titles and descriptions

Each page, case study and post has an **SEO** section. Empty fields fall back:

| | Page | Case study | Post |
|---|---|---|---|
| Title | Page title | Title | Title |
| Description | Site settings → Default SEO | Summary | Excerpt |
| Share image | Site settings → Default SEO | Cover image | Cover image |

**Hide from search engines** adds `noindex` and leaves the page out of the sitemap.

## Share images

When a link is pasted into LinkedIn, Slack or a message, the preview card shows the share image. The site always crops it to the card shape (1200 × 630) **around the image's hotspot**, so a tall photo still shows the right part. The card also gets the image's alt text and the site title.

## Structured data

A hidden block of JSON-LD tells search engines what the content *is*, which helps with richer results (business details, article dates, the image beside a result):

- **Home page:** the business (Organization) and the website, from Site settings: site title, logo (SEO → Logo), email, phone, address, social links and the default share image. Empty fields are left out.
- **Blog posts:** an article (BlogPosting) with headline, excerpt, cover image, publish date and author.

Code: `site/src/lib/structured-data.ts`, rendered by `Base.astro`. To check a page, paste its live URL into Google's Rich Results Test.

## Missing pages and redirects

- An address with no page returns a real **404** status, so search engines drop it, and shows the 404 page.
- Before answering 404, the site checks **Site settings → Redirects** for that address (see [Site settings](/content/site-settings/#redirects)). Live pages never pay for that lookup. The code is in `site/src/middleware.ts` and `site/src/lib/redirects.ts`.
- `/favicon.ico`, which browsers and Google ask for whatever the page says, is sent to `favicon.svg` instead of rendering a 404.

## Sitemap and robots

`/sitemap.xml` lists every page, case study and post that isn't hidden from search engines. `/robots.txt` allows indexing on the live domain only; preview deployments and the [staging password](/how-it-works/hosting/#staging-password) keep search engines out before launch.

## RSS feed

When the blog is on, `/rss.xml` lists the newest 50 posts (title, link, date, excerpt, author) for feed readers and newsletter tools, such as Mailchimp's RSS-to-email. Every page points to it, so browsers and tools find it on their own. With the blog off, it answers 404.

## llms.txt for AI assistants

`/llms.txt` is a plain-text guide to the site for AI assistants and agents (the [llms.txt](https://llmstxt.org) convention): the site title and default description, then every page, case study and post with its one-line summary. It's built from the published content, so there's nothing to maintain. Anything hidden from search engines is left out.

All three (sitemap, feed, llms.txt) are cached for an hour and cleared on publish.
