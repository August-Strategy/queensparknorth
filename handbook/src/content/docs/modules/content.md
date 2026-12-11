---
title: "Content modules"
description: "Hero, the Video, Image trail and Editorial split heroes, Big statement, Text, Text and media, Stats, Quote, Testimonials, FAQ and Horizontal scroll story, with every setting."
sidebar:
  order: 2
---

All modules also have the shared [Section options](/modules/overview/#options-every-module-has) (Tone, Anchor).

## Hero

![Hero module, as it looks with sample content](../../../assets/modules/hero.jpg)

The opening section of a page: a big statement, optional media and up to two buttons. The heading animates in line by line.

| Field | Type | Notes |
|---|---|---|
| Eyebrow | Short text | Small label above the heading |
| Heading | Text | **Required.** Line breaks are kept |
| Intro | Text | A sentence or two under the heading |
| Media | Image or video | Optional, shown large under the text |
| Buttons | Links | Up to 2. The first is solid, the second outlined |

## Hero · Video

![Hero · Video module, as it looks with sample content](../../../assets/modules/heroVideo.jpg)

A full-screen opening section with a silent video playing behind white text. As the first module on a page, it slides under the header, which turns white and see-through until the visitor scrolls past. Sample page: `/hero-video`.

| Field | Type | Notes |
|---|---|---|
| Eyebrow | Short text | Small label above the heading |
| Heading | Text | **Required** |
| Intro | Text | A sentence or two |
| Video | Vimeo/YouTube link or Mux | **Required.** Always plays as a silent loop with a pause button, whatever playback is picked. Add a **poster**: it shows while the video loads, for reduced-motion visitors (who get the video paused), and in place of the video until a link is added |
| Buttons | Links | Up to 2 |
| Layout | Corner or Centred | Corner: heading bottom left, intro and buttons bottom right. Centred: everything stacked in the middle |
| Darken video | Slider, 0 to 80% (default 40) | A shade, darker at the bottom, so white text stays readable. Bright footage needs 40 or more |

Keep clips short (10 to 30 seconds), calm and without important detail at the edges: the video is cropped to fill any screen shape.

## Hero · Image trail

![Hero · Image trail module, as it looks with sample content](../../../assets/modules/heroTrail.jpg)

A full-screen opening section with a heavy, centred heading (the theme's strongest weight). As visitors move the mouse, images drop along its path, then drift down and fade. The heading always stays above them. Sample page: `/hero-trail`.

On phones and tablets, for reduced-motion visitors, in the Studio preview and without JavaScript, the first six images sit still around the heading instead.

| Field | Type | Notes |
|---|---|---|
| Eyebrow | Short text | |
| Heading | Text | **Required.** Two to five words read best. Line breaks are kept |
| Images | Images | 4 to 24, used in order. 8 to 15 works well. Decorative, so no alt text needed |
| Buttons | Links | Up to 2 |
| Invert heading over images | On/off | The heading flips colour where an image passes under it |
| Image size | Slider, 10 to 24% of the screen width (default 15) | |
| Trail spacing | Slider, 40 to 200 px (default 90) | How far the mouse moves before the next image drops |

Set **Tone** to Contrast for a dark version; the header follows it.

## Hero · Editorial split

![Hero · Editorial split module, as it looks with sample content](../../../assets/modules/heroSplit.jpg)

A large heading beside a tall image or video, with a row of key facts underneath. The image settles from a slight zoom as the page loads. Stacks on phones: text first, then the image. Sample page: `/hero-split`.

| Field | Type | Notes |
|---|---|---|
| Eyebrow | Short text | |
| Heading | Text with italic | **Required.** Italic words use the accent font (`--font-accent` in `tokens.css`; set a serif there for contrast) |
| Intro | Text | |
| Buttons | Links | Up to 2 |
| Media | Image or video | **Required.** Portrait images work best (at least 1600 px high). Videos play as a silent loop |
| Caption | Short text | Small white line over the bottom of the image |
| Key facts | Label + value | Up to 4, e.g. Services: Brand, Web, Film |
| Image side | Right or Left | On desktop |

## Big statement

![Big statement module, as it looks with sample content](../../../assets/modules/bigStatement.jpg)

A large paragraph (a manifesto, mission line or key insight) whose words go from faint to full as visitors scroll through it, like reading along. The text runs the full width of the content area. Also available in case-study stories. See [Scroll-driven modules](/modules/overview/#scroll-driven-modules).

| Field | Type | Notes |
|---|---|---|
| Eyebrow | Short text | Small label above, e.g. "Our belief" |
| Statement | Text with styles | **Required.** Two or three sentences. Select words to make them **Italic** or **Accent colour**; use the image button to drop a small rounded picture between words |
| Text size | Slider, Large → Huge (default 50) | |
| Starting fade | Slider, None → Very faint (default 80) | How faint words are before they light up. 0 turns the effect off |

## Text

![Text module, as it looks with sample content](../../../assets/modules/richTextModule.jpg)

Long-form text: paragraphs, headings, lists and inline images.

| Field | Type | Notes |
|---|---|---|
| Heading | Short text | Optional section title |
| Body | Rich text | **Required** |

## Text and media

![Text and media module, as it looks with sample content](../../../assets/modules/textMedia.jpg)

Text on one side, an image or video on the other. Good for alternating "what we do" rows.

| Field | Type | Notes |
|---|---|---|
| Eyebrow | Short text | Small label |
| Heading | Short text | |
| Body | Rich text | |
| Media | Image or video | **Required** |
| Media side | Right / Left | Which side the media sits on (desktop) |
| Buttons | Links | Up to 2 |

## Stats

![Stats module, as it looks with sample content](../../../assets/modules/stats.jpg)

Key numbers, such as results from a case study.

| Field | Type | Notes |
|---|---|---|
| Heading | Short text | |
| Numbers | List | 1 to 6 items. Each has a **Value** (e.g. "3.2M", "+48%") and a **Label**, both required |

## Quote

![Quote module, as it looks with sample content](../../../assets/modules/quote.jpg)

A testimonial or pull quote.

| Field | Type | Notes |
|---|---|---|
| Quote | Text | **Required** |
| Name | Short text | Who said it |
| Role | Short text | Title and company, e.g. "CMO, Campari" |
| Portrait or logo | Image | Optional, with alt text |

## Testimonials

![Testimonials module, as it looks with sample content](../../../assets/modules/testimonials.jpg)

Several quotes shown one at a time, with arrows underneath, and looping round. Use [Quote](#quote) for a single quote. See [Carousels](/modules/overview/#carousels) for how they behave.

| Field | Type | Notes |
|---|---|---|
| Heading | Short text | Small label above, e.g. "What clients say" |
| Quotes | List | **At least 2.** Each has a **Quote** (required), **Name**, **Role** and optional **Portrait or logo** |

## FAQ

![FAQ module, as it looks with sample content](../../../assets/modules/faq.jpg)

Questions and answers that open and close. Built on the browser's own disclosure element, so it works with the keyboard and screen readers without extra code.

| Field | Type | Notes |
|---|---|---|
| Heading | Short text | |
| Questions | List | At least 1. Each has a **Question** and an **Answer**, both required |

## Horizontal scroll story

![Horizontal scroll story module, as it looks with sample content](../../../assets/modules/horizontalStory.jpg)

On desktop, the section holds still while scrolling moves a row of panels sideways, with a progress line underneath. Good for a process, a timeline, services or highlights. See [Scroll-driven modules](/modules/overview/#scroll-driven-modules).

| Field | Type | Notes |
|---|---|---|
| Heading | Short text | |
| Intro | Text | |
| Style | Process / Timeline | Process numbers the panels 01, 02…; Timeline shows each panel's label (e.g. a year) on a line |
| Panels | List | **3 to 10.** Each has a **Label** (Timeline only), **Title** (required), **Text** and an optional **Image** |
| Panel width | Slider, Narrow → Wide (default 40) | Width of each panel on desktop |
| Parallax | On / Off | Images drift inside their frames as the panels move. On by default |
