---
title: "Accessibility"
description: "The accessibility baseline every August site meets, and how to keep it when adding things."
sidebar:
  order: 2
---

Every site built on the starter aims for **WCAG 2.2 AA**, the standard most accessibility laws point to. Most of it is built in; the rest is a habit when adding modules or content.

## Built in

| Area | What the starter does |
|---|---|
| **Keyboard** | Everything works with Tab, Enter and Escape. A *Skip to content* link comes first. Menus move focus inside, keep it there, and return it to the menu button on close |
| **Focus** | A visible ring on every link, button and field, in the ink colour, so it shows on light, dark and filled buttons. Sticky bars never cover the focused element |
| **Headings** | One main heading per page (added automatically when a page doesn't start with a Hero), and no skipped levels |
| **Motion** | Everything respects the device's *reduce motion* setting. Silent looping videos have a pause button and start paused for reduced motion |
| **Contrast** | Text colours pass AA (muted grey on white is 5.1:1). Form field borders pass 3:1 |
| **Links** | Links that open a new tab say so to screen readers. Decorative arrows and numbers are hidden from them |
| **Forms** | Labels on every field, required/optional marked, errors listed and announced, focus moved to the first problem |
| **Images** | Alt text on every image field, with a warning in the Studio when it's missing |
| **Language** | The page language comes from `august.config.json` |

## When you add something

- Tab through it: can you reach everything, see where you are, and get out with Escape?
- Use a real heading level (`h2` for a module, `h3` inside it). Never set heading levels from Sanity.
- Put `<NewTab />` inside any link that opens a new tab.
- Mark decorative symbols `aria-hidden="true"`.
- Anything that moves on its own needs a pause control.
- Check it with the device's reduce-motion setting on.

The full rule Claude follows is in `CLAUDE.md` (the Accessibility rule).

## Content checks before launch

- Every image has alt text (or is purely decorative).
- Every video has a title; videos with speech have captions on Vimeo/YouTube/Mux.
- Link text makes sense on its own ("See our work", not "Click here").
