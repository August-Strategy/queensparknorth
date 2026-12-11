---
title: "How modules work"
description: "What a module is, the twenty-four built in, and the options every module shares."
sidebar:
  order: 1
---

A **module** is one section of a page. Editors build a page by adding modules from the **+ Add item** menu, dragging them into order, and filling them in. The same modules can be used on any page.

## All twenty-four modules

The Studio groups them in four tabs.

| Module | Group | What it's for | In case-study stories |
|---|---|---|---|
| [Hero](/modules/content/#hero) | Content | Opening statement, optional image or video, up to 2 buttons | |
| [Big statement](/modules/content/#big-statement) | Content | Large paragraph whose words light up as you scroll | ✓ |
| [Horizontal scroll story](/modules/content/#horizontal-scroll-story) | Content | Panels move sideways while the section holds still | |
| [Text](/modules/content/#text) | Content | Paragraphs, headings, lists, inline images | ✓ |
| [Text and media](/modules/content/#text-and-media) | Content | Text beside an image or video | ✓ |
| [Stats](/modules/content/#stats) | Content | Up to 6 key numbers | ✓ |
| [Quote](/modules/content/#quote) | Content | Testimonial or pull quote | ✓ |
| [Testimonials](/modules/content/#testimonials) | Content | Several quotes, one at a time (carousel) | |
| [FAQ](/modules/content/#faq) | Content | Questions that open and close | |
| [Image or video](/modules/media/#image-or-video) | Media | One large image or video | ✓ |
| [Expanding media](/modules/media/#expanding-media) | Media | Image or video grows from a frame to the full screen | ✓ |
| [Gallery](/modules/media/#gallery) | Media | Grid of images | ✓ |
| [Image carousel](/modules/media/#image-carousel) | Media | Images or videos in a draggable row | ✓ |
| [Logo wall](/modules/media/#logo-wall) | Media | Client or partner logos | |
| [Case study grid](/modules/lists/#case-study-grid) | Lists | Latest or hand-picked case studies | |
| [Asymmetric grid](/modules/lists/#asymmetric-grid) | Lists | Case studies in staggered columns of mixed sizes that drift on scroll | |
| [Work index](/modules/lists/#work-index) | Lists | Large-type project list, image follows the cursor | |
| [Case study carousel](/modules/lists/#case-study-carousel) | Lists | Case study cards in a draggable row | |
| [Featured case study](/modules/lists/#featured-case-study) | Lists | Large image beside a narrow info panel | |
| [Team grid](/modules/lists/#team-grid) | Lists | Everyone or hand-picked team members | |
| [Services list](/modules/lists/#services-list) | Lists | All or hand-picked services | |
| [Blog posts](/modules/lists/#blog-posts) | Lists | Latest posts (only when the blog is on) | |
| [Call to action](/modules/actions/#call-to-action) | Actions | Heading, line of text, buttons | |
| [Contact form](/modules/actions/#contact-form) | Actions | The contact form | |

**In case-study stories**: a case study's *Story* uses a smaller set of modules, the ones marked ✓, so case studies stay focused on the work.

## Options every module has

Open **Section options** at the bottom of any module:

| Option | What it does |
|---|---|
| **Tone** | *Default*, or *Contrast* to flip the section to the dark palette |
| **Anchor** | An ID so links can jump to this section, e.g. `team` makes `/about#team` work. Lowercase letters, numbers and hyphens |

## Shared field types

Several modules use the same building blocks:

- **Media**: choose an image or a video. See [Images and video](/how-it-works/media-and-video/).
- **Buttons** (links): each one goes to a page on the site (optionally to a section anchor), another website, or an email address.
- **Rich text**: paragraphs, headings 2–4, quotes, bullet and numbered lists, bold, italic, links, and inline images with alt text and caption.
- **Images** always have **Alternative text** and a hotspot for cropping.

## Carousels

The three carousel modules (Image carousel, Case study carousel, Testimonials) share one engine and behave the same way:

- **Drag** with a mouse, **swipe** on touch screens, **swipe sideways** on a trackpad, or use the **arrow buttons**. The counter shows where you are.
- **Keyboard:** Left and Right arrow keys move it when focus is inside; tabbing to a slide brings it into view.
- **Loop** (where offered) keeps going round instead of stopping at the end. It switches itself off when there aren't enough slides to fill the screen.
- **Parallax** (where offered) makes images drift slightly inside their frames as they slide.
- If everything fits on screen, the arrows hide and nothing slides.
- With **reduced motion**, slides jump into place and parallax is off. Without JavaScript, the row scrolls natively.

## Scroll-driven modules

Big statement, Expanding media and Horizontal scroll story move *with* the scroll, continuously, instead of animating once. They're built for the pages where a site needs a big moment: a manifesto, a reel, a process.

- Use one or two per page. Three scroll moments in a row tire people out.
- They work by scrolling alone: no dragging, no hidden controls.
- With **reduced motion**, in the **Studio preview**, and without JavaScript they become plain layouts: the statement is fully visible, the media sits under its heading, the story is a normal row.
- On **phones**, the Horizontal scroll story stacks its panels top to bottom.

### Motion settings

The Image carousel and Case study carousel have a **Motion** section. Turn on **Parallax** and three fine-tuning controls appear:

| Setting | Control | What it does |
|---|---|---|
| **Parallax amount** | Slider, Subtle → Strong (default 40) | How far images drift inside their frames as they slide |
| **Drift direction** | Against the movement (default) / With the movement | Against feels like depth, as if looking through a window; with feels like images are pulled along |
| **Speed effect** | Slider, Off → Strong (default 30) | Images shrink slightly while dragged fast, then settle back. 0 turns it off. Hidden for a Pinned case study carousel, which moves with the scroll rather than a drag |

Try them in the Studio's Presentation preview: move a slider, drag the carousel, adjust again.

### Accessibility

Carousels meet the WAI carousel pattern and WCAG 2.2 AA:

- Each carousel is a labelled region; each slide is labelled "2 of 6".
- Arrow buttons with spoken labels, and Left/Right arrow keys, are the alternative to dragging (WCAG 2.5.7).
- Tabbing to a slide brings it into view; links inside slides work with Enter.
- Moves made with the buttons or keys are announced ("3 of 6").
- Nothing moves on its own, so no pause control is needed.
- Reduced motion: no glide, parallax or speed effect.
