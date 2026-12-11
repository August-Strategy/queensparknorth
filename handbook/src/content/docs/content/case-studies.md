---
title: "Case studies"
description: "The fields of a case study and how they appear on the site."
sidebar:
  order: 2
---

Each case study gets its own page at `/work/<slug>` (the `work` part is set in `august.config.json` → `routes`), and appears in the [Case study grid](/modules/lists/#case-study-grid) and [Featured case study](/modules/lists/#featured-case-study) modules.

## Fields

**Content tab**

| Field | Notes |
|---|---|
| Title | The project name |
| Slug | The address |
| Client | The client's name |
| Summary | One or two sentences. Shown on cards and at the top of the case study |
| Cover | Image used on cards and grids. Landscape works best |
| Hero image or video | Shown at the top of the case study. Falls back to the cover |
| Story | The body of the case study, built from [story modules](/modules/overview/#all-twenty-four-modules): Big statement, Text, Text and media, Image or video, Expanding media, Gallery, Image carousel, Stats, Quote |

**Details tab**

| Field | Notes |
|---|---|
| Year | Used for sorting |
| Services | What we did, picked from the [Services](/content/team-and-services/#service) documents |
| Related case studies | Shown at the end. Empty = the two next case studies |
| Order | Lower numbers show first in "Latest" grids. Empty = sort by year |

Plus the [SEO tab](/content/pages/#seo-fields).

## Sorting in the Studio

The case study list can be sorted by **Manual order** or **Newest first** from the list's menu.
