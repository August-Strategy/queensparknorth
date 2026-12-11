---
title: "Menus"
description: "The four menu styles, the navigation settings, and how the menu behaves for keyboard and screen reader users."
sidebar:
  order: 1
---

Pick a style in the Studio: **Site settings → Navigation → Menu style**. To compare styles locally, add `?menu=` to any address (see [Day to day](/start/day-to-day/#trying-styles-without-touching-content)).

## The four styles

### Curtain
A full-screen menu. Vertical strips drop in a wave from the centre, then large centred links rise in, each with a small number. Sub-links sit in a small row under their group.
**Desktop:** links show in the header (by default).

### Preview Index
Huge stacked links at the bottom left, with sub-links and contact details in a side column. On desktop, hovering a link shows that page's image next to the cursor and fades the other links.
**Desktop:** menu button only (by default). Needs a hero or cover image on linked pages for the hover to show.

### Accordion
Full-width numbered rows. Plain links show an arrow; groups show a **+** that opens to reveal their sub-links (with an *Overview* link to the group's own page). One group open at a time.
**Desktop:** links show in the header (by default).

### Island
A floating dark pill at the bottom of the screen with the logo, the menu button and the header button. Opening it grows the pill into a card with the links; the page behind blurs.
**Desktop:** menu button only, always in the pill.

## Navigation settings

| Setting | What it does |
|---|---|
| **Menu style** | Curtain, Preview Index, Accordion or Island |
| **Menu links in the header on desktop** | *Automatic* (follows the style, as above), *Show* or *Hide* |
| **Main menu** | The menu items, in order. Each is a **Link** or a **Menu group** |
| **Header button** | The button on the right of the header (and in the Island pill) |

A **Link** goes to a page on the site, another website or an email address. Internal links can also jump to a section with an anchor (e.g. `services` for the section whose anchor is `services`).

A **Menu group** has a label, an optional main link (where the label goes), and **sub-links**. On desktop header links, a group shows as a single link to its main page.

Footer links and contact details from Site settings also appear inside the menus.

## Accessibility built in

All four styles share the same behaviour (`site/src/nav/controller.ts`):

- The menu button says whether the menu is open, and its label changes to "Close".
- Opening moves focus into the menu; <kbd>Tab</kbd> stays inside it; <kbd>Esc</kbd> closes it and returns focus to the button.
- The page behind can't be reached or scrolled while the menu is open.
- With reduced motion on, menus appear with a quick fade instead of animating.

## Adding a fifth style

Ask Claude, or: add a component in `site/src/components/nav/`, its open and close animations in `site/src/nav/variants/`, and the option in the Studio's settings schema. Follow the `data-menu-*` markup contract at the top of the controller.
