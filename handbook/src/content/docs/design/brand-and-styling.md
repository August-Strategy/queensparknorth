---
title: "Brand and styling"
description: "How to restyle the starter for a client: tokens, fonts, logos and the contrast palette."
sidebar:
  order: 3
---

The starter ships in a neutral black-and-white style with August's logos as sample branding. Restyling a client takes three files.

## 1. Design tokens

`site/src/styles/tokens.css` holds every colour, font, text size and spacing value. Every module uses these, so changing a value here changes the whole site.

| Token | What it controls |
|---|---|
| `--color-paper`, `--color-ink` | Background and text |
| `--color-muted`, `--color-line` | Secondary text and borders |
| `--color-accent` | Highlight colour |
| `--color-*-contrast` | The dark palette used by Contrast sections and the footer |
| `--font-display`, `--font-body` | Heading and body fonts |
| `--font-accent` | Italic words in the Editorial split hero (defaults to the display font; a serif gives contrast) |
| `--font-label` | Small uppercase captions, e.g. the Caption line card style (class `font-label`). A system monospace by default; set the client's monospace here, or `var(--font-body)` for none |
| `--tracking-heading` | Letter spacing for large type: the display and title sizes and every big heading in the modules and menus (class `tracking-heading`). Normal (0) in this version; a small negative value such as -0.02em tightens them all |
| `--font-weight-strong` | The heaviest weight the theme uses (class `font-strong`): bold and `<strong>` text, table headers, the Image trail heading. Medium (500) in this version; raise it for a brand that wants bold |
| `--text-display`, `--text-title`, `--text-lead` | Big headline, section title and intro sizes (they scale with the screen) |
| `--spacing-section` | Space above and below each section |
| `--spacing-gutter` | Grid gap between cards, gallery images and carousel slides (`gap-gutter`, `gap-x-gutter`, `pr-gutter`; `gap-y-gutter-y` for rows of captioned cards). Set by editors, see below |
| `--radius-*` | Corner rounding, derived from one base value. See below |

## Corners and content width

Content width, corner rounding and grid gap are set by editors in **Site settings → Layout & style**, not in `tokens.css`, so a client can tune them without a code change. `Base.astro` writes them onto the page as CSS variables; `tokens.css` and `global.css` hold the fallbacks.

**Content width** sets `--container-site`, which every contained section, the header and the footer use.

**Grid gap** sets `--spacing-gutter`, the space between cards, gallery images and carousel slides. When a module lays out repeated items, use `gap-gutter` (or `gap-x-gutter` with `gap-y-gutter-y` for cards with captions) and `pr-gutter` for slides, not a fixed gap. Two-column layouts (text beside media, headings beside lists) and small gaps inside a card keep fixed spacing.

**Corner rounding** sets one base value (`--corner`). Every rounded element uses a class named for what it is, and each scales the base so corners look alike whatever the element's size:

| Class | Used on | Rounding (8 px base) |
|---|---|---|
| `rounded-thumb` | Small inline thumbnails (Work index on phones) | 0.5× (4 px) |
| `rounded-field` | Form fields | 0.75× (6 px) |
| `rounded-card` | Cards, grid, carousel and hover images | 1× (8 px) |
| `rounded-media` | Large single images and video: Hero, Text & media, Media, Featured case study, case study and post covers | 1.5× on tablets and up (12 px), 1× on phones |
| `rounded-button` | Buttons, carousel arrows, video pause, footer arrows | Pill, or the field rounding with **Match corners** |

Avatars and the inline images in Big statement stay fully round. Expanding media keeps its own **Corner rounding** slider for its starting frame. When building a module, pick the class for what the element is; don't hard-code a radius.

## 2. Fonts

Load the client's fonts in `site/src/layouts/Base.astro` (inside `<head>`) or with `@font-face` in `tokens.css`, then name them in `--font-display` and `--font-body`. Check the licence covers web use.

## 3. Logos

Logos live in `site/src/assets/brand/` as SVG files that take the text colour, so they work on light and dark backgrounds. Replace them with the client's under the same names:

| File | Used in |
|---|---|
| `wordmark.svg` | Header, Minimal footer, the oversized Wordmark footer |
| `icon.svg` | Island menu, footer credit, favicon, Studio icon |
| `crest.svg` | 404 page |
| `script-tagline.svg` | Wordmark footer |
| `wordmark-stacked.svg`, `lockup.svg`, … | Available for custom layouts |

Then regenerate `site/public/favicon.svg` and `studio/brand-icon.tsx` from the client's icon (ask Claude). Keep the **"Site by August"** credit in the footer.

## Contrast sections

Every module has a **Tone** option: *Default* or *Contrast*. Contrast swaps paper and ink for that section (dark background, light text) using the `-contrast` tokens. The footer and menus use the contrast palette too.
