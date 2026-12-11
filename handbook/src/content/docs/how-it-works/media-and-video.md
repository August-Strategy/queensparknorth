---
title: "Images and video"
description: "How images and video work, including Vimeo and YouTube links, Mux uploads and silent loops."
sidebar:
  order: 6
---

## The media field

Many modules use one shared **Media** field: choose **Image** or **Video**, then fill in the matching part. That keeps every module consistent and lets editors swap an image for a video without rebuilding a section.

## The Media tab

Every image and file ever uploaded lives in one shared library, the **Media** tab at the top of the Studio (the free [Sanity Media plugin](https://www.sanity.io/plugins/sanity-plugin-media)). From there you can:

- **Browse and search** everything: by name, alt text, tag, folder, size, orientation, or whether it's used anywhere.
- **Set alt text once** on each image. Every place that uses the image gets it automatically.
- Add a **title**, **description** and **credit line** (photographer, licence).
- **Tag** and file images into **folders** (e.g. one per case study), one at a time or in bulk.
- See **where an image is used**, and **delete unused** images in bulk.
- **Upload** many images at once (up to 20 MB each).

When filling in an image field, choose **Select → Media** to reuse an image from the library instead of uploading it again. Uploading the exact same file twice still only stores one copy.

:::note[Sanity's "Media Library"]
Sanity also sells a separate product called **Media Library**: one library shared across several projects, with custom fields, private assets and versions. It's an add-on for Enterprise plans only, so we don't use it. The Media tab covers what a single marketing site needs.
:::

## Images

### What to upload

Sanity's own advice is to upload full-resolution images: it keeps the original and makes every smaller size from it. It doesn't set a recommended file size. Our house rule keeps uploads quick and storage in check:

| | Our rule | Sanity's hard limit |
|---|---|---|
| **Size** | About 2,500 px on the long side (3,000 px for full-width heroes) | 256 megapixels per image |
| **File weight** | Under 5 MB; the Media tab refuses anything over 20 MB | Not stated per file (requests are capped at 100 MB) |
| **Format** | JPEG for photos, PNG or SVG for logos and graphics | PNG, JPEG, WebP, AVIF, GIF, TIFF, BMP, SVG, PSD, HEIF |

Avoid HEIF (iPhone photos), PSD and huge TIFFs: Sanity stores them, but can't resize them for the site. Export to JPEG first.

### What visitors get

Every image on the site is requested with Sanity's `auto=format`, so each browser gets the most efficient format it supports: **AVIF** (smallest) or **WebP**, falling back to JPEG or PNG for old browsers. Nothing to set up. (AVIF versions are made in the background, so the first few visits after an upload may get WebP.) Sizes are generated for each screen, and default quality is 75.

### Storage and plans

Uploads count toward the project's **asset storage**, and every image or file served counts toward **bandwidth**:

| Plan | Assets | Bandwidth | When you run out |
|---|---|---|---|
| Free | 100 GB | 100 GB a month | Hard stop: new uploads fail, and the site's content stops loading until the month resets |
| Growth | 100 GB | 100 GB a month | Billed as extra ($0.50/GB storage, $0.30/GB bandwidth) |

A typical marketing site uses a small fraction of this. Large video files are what blow through it (see below).

### Using images

- Set the **hotspot** (the circle in the image editor) on each use, so crops keep the subject in frame. Hotspots are per use, so the same image can be cropped differently in different places.
- **Alt text** works in two layers:
  1. On the image in the **Media tab**: the default description, used everywhere.
  2. On the field: only when this use needs a different description (e.g. a team photo that should name the person). It overrides the default.

  Leave both empty only for purely decorative images. The Studio shows a warning when an image has neither.
- Sample images from the seed are tagged **sample** in the Media tab: filter by that tag to find and delete them before launch.

## Video

| Source | When to use it |
|---|---|
| **Vimeo or YouTube link** (default) | The client already hosts video there. Paste the address. |
| **Upload (Mux)** | We host the file. Only appears when `features.mux` is on in `august.config.json`. Add the Mux token once in the Studio's Videos tool. |

Each video also has:

| Setting | Options |
|---|---|
| **Playback** | *Player with controls*, or *Silent loop* (autoplays muted, no controls, for atmosphere) |
| **Poster image** | Shown before the video loads. Strongly recommended for silent loops |
| **Title** | Describes the video for screen readers |

:::tip
Silent loops should be short and decorative. Anything people need to watch or hear should use the player.
:::

### Why not upload video files to Sanity?

You can upload an MP4 to Sanity as a file, but Sanity then just serves it as a plain download: no streaming, no smaller versions for phones or slow connections, and every view counts toward the 100 GB bandwidth. On the Free plan that's a hard limit, so one popular hero video could stop the whole site's content from loading until the month resets.

Sanity's own video streaming is part of its Media Library, an Enterprise-only add-on. For everyone else, Sanity recommends Mux, which is what our Upload option uses. So:

- **Client already on Vimeo or YouTube:** paste the link.
- **We host it:** turn on Mux (`features.mux`), upload in the Studio, and Mux streams it at the right quality for each viewer.
