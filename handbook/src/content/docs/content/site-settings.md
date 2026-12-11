---
title: "Site settings"
description: "Every field in Site settings, the one document shared by the whole site."
sidebar:
  order: 5
---

**Site settings** is a single document (pinned at the top of the Studio's sidebar) for everything shared across pages.

Each tab groups related fields into titled boxes: Layout & style has **Spacing** and **Shape**, Navigation has **Menu style** and **Menu content**, Footer has **Footer style** and **Footer content**, Contact has **How to reach you** (email and phone side by side) and **Contact form**. The boxes only change the form; the data underneath is the same.

## General

| Field | Notes |
|---|---|
| Site title | **Required.** Used in browser tabs and the footer |
| Home page | **Required.** The page shown at `/` |
| Announcement bar | **Show**, **text** (one line, under 120 characters) and an optional **link**. A strip above the header on every page that scrolls away with it. Visitors can close it; it comes back when the text changes |

## Layout & style

| Field | Notes |
|---|---|
| Content width | Slider, 960 to 2560 px (default 1440). The widest the page content gets. Full-width modules still run edge to edge |
| Corner rounding | Slider, 0 to 40 px (default 8). One value for the whole site, scaled per element. See [Brand and styling](/design/brand-and-styling/#corners-and-content-width) |
| Grid gap | Slider, 0 to 80 px (default 24). Space between cards, gallery images and carousel slides. Rows of cards with captions under them get 32 px more. The Asymmetric grid keeps its own spacing |
| Button shape | Pill (default) or Match corners. Also sets round icon buttons and the Island menu |
| Card style | **Classic** (default: title and year under the image, client below) or **Caption line** (a thin line under the image, then title, services and year in small uppercase, muted grey until the card is hovered or focused). Applies to every case study card: the Case study grid, the Case study carousel and "More work" on case studies. Services are left out in carousels, where cards are narrow |
| Page transition | **None** (default), **Curtain**, **Wipe**, **Columns**, **Stack**, **Slide-over** or **Carousel**: an animation between pages. See [Motion](/how-it-works/motion/#page-transitions) |
| Number the cards | Caption line only. Adds 01, 02… before each title, in the order shown. Off by default |

## Navigation

| Field | Notes |
|---|---|
| Menu style | Curtain, Preview Index, Accordion or Island. See [Menus](/design/menus/) |
| Menu links in the header on desktop | Automatic, Show or Hide |
| Main menu | Links and menu groups, in order |
| Header button | The button at the right of the header |

## Footer

| Field | Notes |
|---|---|
| Footer style | Wordmark, Reveal, Big CTA or Minimal. See [Footers](/design/footers/) |
| Footer button | Big CTA only: the giant link |
| Footer heading | The large closing line |
| Footer text | A line about the studio |
| Footer links | Empty = top level of the main menu |
| Social links | Label + address |

## Contact

| Field | Notes |
|---|---|
| Email | Shown in the footer and menus |
| Phone | |
| Address | |
| Contact form recipients | Who receives contact form emails. Empty = the address set during setup |

## SEO

| Field | Notes |
|---|---|
| Default SEO | Description and share image used when a page has none of its own |
| Logo | The logo search engines show beside the business. Square or wide, plain background, at least 112 × 112 px; PNG, JPG or SVG (sent to search engines as PNG). The header and footer keep using the logo files in the code |

The site title, contact details, social links and default share image also describe the business to search engines on the home page. See [Search and sharing](/how-it-works/search-and-sharing/).

## Privacy

| Field | Notes |
|---|---|
| Privacy policy page | Linked as "Privacy policy" at the bottom of every page and from the cookie notice. Build it like any page; a Text module works well. The seed adds a sample with only a common outline: **the wording comes from the client or their lawyer** |
| Cookie notice | **Ask visitors** (on/off), the **text**, and the two button labels. A small card at the bottom of the screen with Accept and Decline, equally prominent. The answer is remembered in that browser, and "Cookie choices" at the bottom of every page lets visitors change it |

**When to turn the cookie notice on:** only when the site adds something that sets cookies or tracks visitors (most analytics, ad pixels, some embeds). The starter itself sets none, so a site without them doesn't need the notice. Cookie-free analytics (Plausible, Umami, Vercel Web Analytics) usually don't need it either; check with the client, especially under Québec's Law 25 or the GDPR.

**For developers:** anything that needs consent must wait for it. Use `onConsent()` from `site/src/lib/consent.ts`, or `window.augustConsent.granted()` and the `august:consent` event from a plain script. Nothing is granted while the notice is off.

## Redirects

Send old addresses to new ones, usually the old site's URLs after a redesign, so bookmarks, links from other sites and search rankings keep working.

| Field | Notes |
|---|---|
| Old address | A path on this site, e.g. `/about-us`. End with `/*` to catch everything under it, e.g. `/news/*` |
| New address | A path (`/about`) or a full address on another site (`https://…`). With a `/*` old address, a `*` here is replaced with the rest of the path: `/news/*` → `/blog/*` sends `/news/hello` to `/blog/hello` |
| Permanent | On (301) for moved pages, so search engines move the ranking over. Off (302) for temporary detours |

- A redirect only applies when **nothing lives at the old address**. A live page always wins, so a redirect can't hide one by accident.
- Matching ignores capital letters and a trailing slash. The visitor's query string (e.g. `?utm_source=…`) is kept.
- The Studio refuses an address listed twice, an old address that equals the new one, and paths the site uses itself (`/api`).
- Changes apply when you publish Site settings.
- For a long list from the old site, give Claude the old URLs and the new sitemap: it can map them and add them as a draft for you to check.
