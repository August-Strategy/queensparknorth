# Startup

A quick reminder of how to get the August starter, its Studio and the handbook running. Everything happens from this folder: `~/Sites/august-astro-base`.

## 1. Run the starter (site + Studio)

```bash
cd ~/Sites/august-astro-base
npm run dev
```

| What | Address |
|---|---|
| Website | http://localhost:4321 |
| Studio (editing) | http://localhost:3333 |

Both run in one terminal window. Stop them with `Ctrl + C`.

This copy of the starter is wired to the **August Starter Demo** Sanity project (`xy8gwv0s`), which holds all the sample content. Log in to the Studio with your usual Sanity login (gabriel@auguststrategy.com).

**First time on a new machine?** Run `npm install` once before `npm run dev`. The `.env` files with the demo project's keys aren't in git; copy them from your other machine (`site/.env` and `studio/.env`).

### Handy while building

- Try other menu and footer styles without touching content: add `?menu=curtain`, `?menu=previewIndex`, `?menu=accordion` or `?menu=island`, and `?footer=wordmark`, `?footer=reveal`, `?footer=bigCta` or `?footer=minimal` to any address. For example: http://localhost:4321/about?menu=island&footer=reveal
- The demo pages that show off the motion modules: **Home** (Big statement, carousels), **About** (Expanding media, Horizontal scroll story, Image carousel), **Work** (Asymmetric grid, Work index).

## 2. Open the handbook

```bash
cd ~/Sites/august-astro-base
npm run handbook
```

Open http://localhost:4330. Pages update as you edit them in `handbook/src/content/docs/`.

**Search** only works on the built version:

```bash
npm run handbook:preview
```

After changing a module's design, retake its preview images (the starter must be running in another window with `npm run dev`):

```bash
npm run handbook:shots
```

## 3. Before you push

```bash
npm run check
npm run build
```

Both should finish without errors. Then commit and push to `gabrieldufresne/august-astro-base`. Log what changed in `CHANGELOG.md`.

## 4. Start a new client site

```bash
gh repo create gabrieldufresne/<client> --template gabrieldufresne/august-astro-base --private --clone
cd <client>
npm install
npm run new-project
npm run dev
```

`new-project` asks a few questions, creates the client's Sanity project in the August organisation, fills it with sample content and deploys their Studio. Or open the folder in Claude Code and say "set up a new project for <client>".

Full walkthrough: handbook → Start here → Start a client project.

## If something looks wrong

| You see | Why | Fix |
|---|---|---|
| The Studio shows something different from the website | The Studio shows your **draft**; the site shows what's **published** | Publish the document, or discard the draft |
| A change in Sanity doesn't show on the site yet | Sanity's content cache can lag up to a minute | Refresh again after a moment |
| No animations in the Studio's preview | Motion is switched off there on purpose, so click-to-edit lines up | Open the page in a normal browser tab |
| Presentation says "Unable to connect" | The site wasn't running, or the dev server needs a restart | Make sure `npm run dev` is running, then reload the Studio |
| New modules missing from the Studio's "Add item" menu | The Studio hasn't reloaded since the code changed | Reload the Studio; if still missing, restart `npm run dev` |
| `npm run handbook:shots` seems stuck | The starter isn't running | Start `npm run dev` in another window first |

## Where things are

| | |
|---|---|
| Starter code | `~/Sites/august-astro-base` |
| GitHub | https://github.com/gabrieldufresne/august-astro-base (private template) |
| Demo Sanity project | August Starter Demo (`xy8gwv0s`), August Strategy organisation |
| Handbook pages | `handbook/src/content/docs/` |
| What changed, and when | `CHANGELOG.md` |
| Rules Claude follows here | `CLAUDE.md` |
| Old test copy (out of date, ignore) | `~/Sites/august-starter-demo` |
