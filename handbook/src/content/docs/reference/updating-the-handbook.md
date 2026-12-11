---
title: "Updating this handbook"
description: "Where the handbook lives, how to edit a page, add a page, and publish it."
sidebar:
  order: 4
---

## Where it lives

The handbook is a small website in the `handbook/` folder of the **starter** repository (`gabrieldufresne/august-astro-base`), built with [Starlight](https://starlight.astro.build). It sits next to the code it describes, so a change to the starter and its documentation go in the same commit.

It's not part of client sites: client projects don't install it, and you can delete the folder from a client's copy.

## Edit a page

Every page is a Markdown file in `handbook/src/content/docs/`. The address follows the folder: `design/menus.md` is `/design/menus/`.

- **On GitHub**: click **Edit page** at the bottom of any page.
- **Locally**: run `npm run handbook` from the repository root and open http://localhost:4330. Changes show as you save.
- **With Claude**: "update the handbook page about footers to mention…".

## Add a page

Create a `.md` file in the right folder with a title and description at the top:

```md
---
title: "Awards module"
description: "One line that shows in search results."
---

Your text here.
```

It appears in the sidebar under its folder automatically. To change the order, add `sidebar: { order: 3 }` to the top section.

## Formatting

Markdown basics (headings, lists, tables, links), plus callouts:

```md
:::tip
Helpful hint.
:::

:::caution
Something to be careful about.
:::
```

## Module previews

Each module page shows a screenshot of the module with sample content. They live in `handbook/src/assets/modules/`, one per module. To retake them all (after changing a module's design, or adding one), run the site and then:

```bash
npm run handbook:shots
```

It opens every sample page in Chrome, finds each module and saves a fresh picture. A new module needs to appear somewhere in the sample content to get one, then add `![Name module, as it looks with sample content](../../../assets/modules/<name>.jpg)` under its heading.

## Search

Search covers every page. It's built when the handbook is built, so it works on the published handbook and with `npm run handbook:preview`, not in `npm run handbook` (dev mode).

## Publish

The handbook deploys as its own project on Vercel or Cloudflare, with **`handbook`** as the root directory, build command `npm run build` and output folder `dist`. Every push to `main` updates it.

## What to keep in sync

| When you change… | Update |
|---|---|
| A module's fields | The module's page in **Modules** |
| A menu or footer style | **Menus** or **Footers** |
| Site settings fields | **Site settings** |
| Anything worth knowing later | **CHANGELOG.md** (shows on the Changelog page) |
