---
title: "Media modules"
description: "Image or video, Expanding media, Gallery, Image carousel and Logo wall, with every setting."
sidebar:
  order: 3
---

All modules also have the shared [Section options](/modules/overview/#options-every-module-has) (Tone, Anchor).

## Image or video

![Image or video module, as it looks with sample content](../../../assets/modules/mediaModule.jpg)

One large image or video.

| Field | Type | Notes |
|---|---|---|
| Media | Image or video | **Required.** See [Images and video](/how-it-works/media-and-video/) |
| Caption | Short text | Shown under the media |
| Size | Within the page margins / Edge to edge | Edge to edge fills the screen width |

## Expanding media

![Expanding media module, as it looks with sample content](../../../assets/modules/expandingMedia.jpg)

An image or video that starts as a small rounded frame in the middle of the screen and grows to fill it as visitors scroll. The heading breaks in two and the halves slide out to the edges of the screen as the frame opens (or simply fades, if you prefer). The strongest single "wow" moment for a reel or hero film. Also available in case-study stories. See [Scroll-driven modules](/modules/overview/#scroll-driven-modules). (The preview shows its reduced-motion version.)

| Field | Type | Notes |
|---|---|---|
| Heading | Short text | Optional, shown over the media. Two to four words work best for the split, e.g. "Made to remember" |
| Heading motion | Split / Fade | Split (default): the halves slide apart to the screen edges. Fade: the heading fades away. Long headings shrink to fit the starting frame |
| Media | Image or video | **Required.** Landscape works best; for video, a silent loop |
| Caption | Short text | Optional, appears once the media fills the screen |
| Starting size | Slider, Small → Large (20–80, default 40) | How big the frame is before it grows, as a share of the screen |
| Corner rounding | Slider, Square → Round (default 40) | Rounded corners at the start, straightening as it fills the screen |

## Gallery

![Gallery module, as it looks with sample content](../../../assets/modules/gallery.jpg)

A grid of images.

| Field | Type | Notes |
|---|---|---|
| Heading | Short text | |
| Images | List of images | **At least 2.** Each image has Alternative text and an optional Caption |

## Image carousel

![Image carousel module, as it looks with sample content](../../../assets/modules/mediaCarousel.jpg)

Images or videos in a row that visitors drag, swipe or click through. Also available in case-study stories. See [Carousels](/modules/overview/#carousels) for how they behave.

| Field | Type | Notes |
|---|---|---|
| Heading | Short text | Shown beside the arrows |
| Slides | List | **At least 2.** Each has **Media** (image or video, required) and an optional **Caption** |
| Slide size | Small / Medium / Large | How much of the width each slide takes. Small shows about three on desktop (portrait crop), Medium about two (4:3), Large one and a bit (16:9) |
| Loop | On / Off | Keep going round. On by default |
| **Motion** | | See [Motion settings](/modules/overview/#motion-settings). Parallax off by default; videos never drift |

## Logo wall

![Logo wall module, as it looks with sample content](../../../assets/modules/logoWall.jpg)

Client or partner logos.

| Field | Type | Notes |
|---|---|---|
| Heading | Short text | e.g. "Clients" |
| Logos | List | At least 1. Each has a **Name** (required, also used as alt text), an **Image** (required; SVG or transparent PNG works best) and an optional **URL** |
