---
name: add-module
description: Add a new page-builder module (section) to an August starter site — Sanity schema, Astro component, GROQ query, registry entries and preview — from a description or a Figma frame. Use when Gabriel asks for a new section, block or module, or to turn a Figma design into a module.
---

# Add a module

Read `docs/MODULES.md` first; it is the contract. A module is incomplete until all six steps are done.

## 0. Understand it
- From a description: confirm the content it holds (fields), not just the look. Push back on presentation-only fields.
- From Figma: use the Figma MCP (`get_design_context` / `get_screenshot` on the frame). Map the design's colours, type and spacing to existing tokens in `site/src/styles/tokens.css`; propose new tokens rather than hard-coding values.
- Check an existing module can't do it with a small option first. Two variants max per module.

## 1. Schema — `studio/schemas/modules/<kebab-name>.ts`
```ts
import {defineField} from 'sanity'
import {SomeIcon} from '@sanity/icons/Some'   // subpath imports only
import {defineModule} from './define-module'

export const myModule = defineModule({
  name: 'myModule', title: 'My module', icon: SomeIcon,
  group: 'content' | 'media' | 'lists' | 'actions',
  description: 'One line editors will understand.',
  fields: [ defineField({name: 'heading', type: 'string'}), /* ... */ ],
})
```
Reuse shared types: `media`, `video`, `link`, `richText`, `imageField()` from `../shared/fields`. Add validation where content is required. Every array item needs a `preview`.

## 2. Register in the Studio
Add it to `allModules` in `studio/schemas/modules/index.ts`. If it belongs in case-study stories, add its name to `storyModuleNames`.

## 3. Query — `site/src/modules/<kebab-name>/query.ts`
```ts
import {image, link, media} from '../../lib/sanity/fragments'
export const query = /* groq */ `heading, items[]{_key, ...}, media{${media}}`
```
Always include `_key` on array items. Expand references only where the module needs them.

## 4. Component — `site/src/modules/<kebab-name>/<PascalName>.astro`
- Props: `const {block, index} = Astro.props`
- Wrap in `<Section block={block}>` (handles tone, anchor, container, spacing).
- Images: `<SanityImage>`; video/image: `<Media>`; buttons: `<LinkButton>`; rich text: `<RichText>`.
- `clean()` any value used for logic or classes (e.g. `clean(block.layout) === 'wide'`).
- Motion via `data-reveal`, `data-reveal="stagger"`, `data-split`, `data-parallax`.
- If it needs its own script: put the code in a file (e.g. `site/src/motion/<name>.ts`) that registers with `onEveryPage()` from `site/src/lib/page.ts`, and have the component's `<script>` just import it. Pass `page.signal` to window/document listeners and use `page.onLeave()` for timers or library instances. Find elements with `pageAll()`/`pageOne()` (same file), not `document.querySelectorAll()`: some transitions keep a copy of the old page on screen. Never run setup code directly in a `<script>`: with a page transition on, it would only run on the first page.
- Headings: `h2` (only Hero uses `h1` at index 0).
- Languages: interface text (labels, screen reader text) through `t('key', Astro.locals.lang)` from `site/src/lib/i18n.ts`, with the string added in English and French. A query that lists documents (`*[_type == "caseStudy" ...]`) adds `&& ${inLang}` (from fragments) so French pages list French documents. URLs via `paths.*(slug, Astro.locals.lang)` or `hrefFor()`.
- Use token classes, keep it responsive (mobile first), and make empty states graceful.

## 5. Register on the site
Add the query to `site/src/modules/registry.ts` and the component to `site/src/modules/Modules.astro`, using the **same key** as the schema name.

## 6. Verify
```bash
npm run check && npm run build
```
Then in `npm run dev`: add the module to a page in the Studio → Presentation, fill every field, check click-to-edit works on its text, check mobile width, and check it with tone = Contrast. If it has a script, also check it with `?transition=curtain` on a page reached by a link and after pressing Back. Tab through it with the keyboard (visible focus, sensible order) and check the accessibility rule in `CLAUDE.md`. Report what you built and anything you couldn't verify.

## 7. Document it
- If this is the **starter** repo: add the module to the right page in `handbook/src/content/docs/modules/` (fields table: field, type, notes) and to the table in `modules/overview.md`, and add a line to `CHANGELOG.md` under **Unreleased**. Add it to the sample content (`scripts/seed.mjs`, and the demo dataset), run `npm run handbook:shots` with the dev server running, and put its preview image under its heading.
- If this is a **client** repo: note it in that project's editing guide instead.
