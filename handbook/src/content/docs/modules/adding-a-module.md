---
title: "Adding a module"
description: "How to add a new section to the starter or to one client's site."
sidebar:
  order: 6
---

## The quick way

In Claude Code, say **"add a module"** and describe it, or paste a Figma frame link. The `add-module` skill asks what content the section holds, then builds every piece, checks it, and updates this handbook and the changelog.

:::tip
Describe the **content**, not just the look. "A list of awards, each with a name, year and optional link" makes a better module than "a three-column grid".
:::

## What gets created

A module is one name used in six places. For a module called `awards`:

| # | File | What it holds |
|---|---|---|
| 1 | `studio/schemas/modules/awards.ts` | The fields editors fill in (`defineModule`) |
| 2 | `studio/schemas/modules/index.ts` | Adds it to the list of modules (and to case-study stories if wanted) |
| 3 | `site/src/modules/awards/query.ts` | The content the site asks Sanity for |
| 4 | `site/src/modules/awards/Awards.astro` | What it looks like |
| 5 | `site/src/modules/registry.ts` | Connects the name to its query |
| 6 | `site/src/modules/Modules.astro` | Connects the name to its component |

`defineModule()` adds the Section options (Tone, Anchor), a consistent preview in the page's module list, and its group in the **+ Add item** menu.

The **+ Add item** menu shows a picture of each module (`studio/static/modules/<name>.jpg`). For a new module, add it to a sample page, then run `npm run handbook:shots` with `npm run dev` running: it saves the handbook image and the Studio thumbnail together. Until then the module shows a blank tile; editors can switch the menu to a plain list.

In development, if a module exists in Sanity but has no component yet, the page shows a note saying which file to add it to.

## Starter or client only?

- **Useful for most clients** (e.g. a better testimonial slider): add it to the **starter** repository so every future project gets it, and log it in the changelog.
- **Specific to one client**: add it only in that client's repository.

## Removing a module

If no page uses it yet: remove it from the lists in steps 2, 5 and 6, then delete its files. If content may already use it: keep it registered but hide it from the **+ Add item** menu. The full detail is in `docs/MODULES.md`.
