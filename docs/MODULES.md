# Modules

Pages in Sanity are a list of **modules** (sections). Editors add, reorder and remove them; each one renders with its own Astro component.

## The 27 starter modules

| Schema name | Studio title | Group | What it's for | Also in case-study stories |
|---|---|---|---|---|
| `hero` | Hero | Content | Opening statement, optional media, up to 2 buttons | |
| `heroVideo` | Hero · Video | Content | Full screen, silent looping video behind the heading; header turns white over it | |
| `heroTrail` | Hero · Image trail | Content | Full screen, heavy centred heading, images drop along the cursor | |
| `heroSplit` | Hero · Editorial split | Content | Large heading (italic words in the accent font) beside a tall image or video, key facts | |
| `bigStatement` | Big statement | Content | Large paragraph, words light up on scroll | ✓ |
| `horizontalStory` | Horizontal scroll story | Content | Pinned section, panels move sideways | |
| `richTextModule` | Text | Content | Paragraphs, headings, lists, inline images and video | ✓ |
| `textMedia` | Text and media | Content | Text beside an image or video, either side | ✓ |
| `stats` | Stats | Content | Up to 6 key numbers | ✓ |
| `quote` | Quote | Content | Testimonial or pull quote | ✓ |
| `testimonials` | Testimonials | Content | Several quotes, one at a time (carousel) | |
| `faq` | FAQ | Content | Expandable questions | |
| `mediaModule` | Image or video | Media | One large image or video, contained or edge to edge | ✓ |
| `expandingMedia` | Expanding media | Media | Image or video grows to full screen on scroll | ✓ |
| `gallery` | Gallery | Media | Grid of images | ✓ |
| `mediaCarousel` | Image carousel | Media | Images or videos in a draggable row | ✓ |
| `logoWall` | Logo wall | Media | Client or partner logos | |
| `caseStudyGrid` | Case study grid | Lists | Latest or hand-picked case studies | |
| `asymmetricGrid` | Asymmetric grid | Lists | Staggered columns of mixed sizes, drift on scroll | |
| `workIndex` | Work index | Lists | Large-type list, image follows cursor | |
| `caseStudyCarousel` | Case study carousel | Lists | Case study cards in a draggable row; Pinned sideways scroll with 6+ case studies | |
| `featuredCaseStudy` | Featured case study | Lists | Large image beside a narrow info panel, image drifts on scroll | |
| `teamGrid` | Team grid | Lists | Everyone or hand-picked team members | |
| `servicesList` | Services list | Lists | All or hand-picked services | |
| `postList` | Blog posts | Lists | Latest posts, optional category (blog only) | |
| `cta` | Call to action | Actions | Heading, line of text, buttons | |
| `contactForm` | Contact form | Actions | Emails + saves submissions | |

**Queen's Park North only:** `parkMap` (Park map, Media): the full-screen 3D park map from `interactive-map/`. It mounts when the section nears the screen and is freed when the page is left. See `interactive-map/README.md`.

Every module also has **Section options**: *Tone* (Default / Contrast, which flips the palette) and *Anchor* (an ID for `/#anchor` links).

## The contract

A module is one name used in six places. Example for a module called `logoWall`:

| # | File | What goes there |
|---|---|---|
| 1 | `studio/schemas/modules/logo-wall.ts` | `export const logoWall = defineModule({...})` |
| 2 | `studio/schemas/modules/index.ts` | add `logoWall` to `allModules` (and `storyModuleNames` if needed) |
| 3 | `site/src/modules/logo-wall/query.ts` | `export const query = \`heading, logos[]{...}\`` |
| 4 | `site/src/modules/logo-wall/LogoWall.astro` | the component, wrapped in `<Section block={block}>` |
| 5 | `site/src/modules/registry.ts` | `logoWall` → its query |
| 6 | `site/src/modules/Modules.astro` | `logoWall: LogoWall` |

`defineModule()` adds the section options, a consistent preview (title + module name + thumbnail) and the insert-menu group. `modulesProjection` in `registry.ts` builds one GROQ projection for all modules, so every page, case study and future document type that uses modules gets them for free.

In development, a module that exists in Sanity but has no component shows a note on the page telling you which file to add it to.

## Building blocks to reuse

**Studio:** `caseStudyPickerFields()` (Latest / Hand-picked / How many, `studio/schemas/shared/case-study-picker.ts`), `rangeField()` (a number edited with a slider, `studio/components/range-field.tsx`), `carouselMotionFields()` (parallax + fine-tuning, `studio/schemas/shared/carousel-motion.ts`), `media` (image or video), `video` (Vimeo/YouTube link or Mux), `link` (page, website or email), `richText`, `seo`, `imageField()`, `slugField()`.

**Full-screen heroes:** as the first module, pass `headerOver="light"` (white header) or `"clear"` (transparent) to `<Section>` and add the `hero-under-header` class; `src/nav/header-overlay.ts` does the rest. `<Video fill forceLoop>` covers any positioned box with a silent loop. Any module whose `_type` starts with `hero` counts as the page's opening heading (no hidden h1 is added).

**Site:** `<Carousel>` + `slideAttrs()` (any slider: see `site/src/carousel/index.ts`), `<Section>`, `<SanityImage>`, `<Media>`, `<Video>`, `<LinkButton>`, `<RichText>`, `<CaseStudyCard>`, `<PostCard>`; GROQ fragments in `site/src/lib/sanity/fragments.ts`; `clean()` for stega; motion attributes `data-reveal`, `data-reveal="stagger"`, `data-split`, `data-parallax="0.15"`.

## Removing a module from a project

If no page uses it yet: remove it from `allModules` and both site registries, then delete its files. If content may exist: keep the schema registered but drop it from the insert menu by filtering it out of `pageModuleNames` in `studio/schemas/modules/index.ts`.
