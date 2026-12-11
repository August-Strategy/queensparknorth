---
title: "List modules"
description: "Case study grid, Asymmetric grid, Work index, Case study carousel, Featured case study, Team grid, Services list and Blog posts, with every setting."
sidebar:
  order: 4
---

List modules pull in other documents (case studies, team members, services, posts), so content is written once and shown wherever it's needed. All modules also have the shared [Section options](/modules/overview/#options-every-module-has).

## Case study grid

![Case study grid module, as it looks with sample content](../../../assets/modules/caseStudyGrid.jpg)

Cards linking to case studies.

| Field | Type | Notes |
|---|---|---|
| Heading | Short text | |
| Intro | Text | |
| Which case studies | Latest / Hand-picked | |
| How many | Number | *Latest* only. Empty = all |
| Case studies | List of case studies | *Hand-picked* only, in the order shown |

"Latest" follows each case study's **Order** field first (lower numbers first), then the year.

## Asymmetric grid

![Asymmetric grid module, as it looks with sample content](../../../assets/modules/asymmetricGrid.jpg)

Case studies in uneven columns: each card has its own size, shape and alignment, and one column starts lower than the other. On desktop the columns drift at different speeds as the page scrolls, for an editorial, off-balance feel. On phones it's one column with cards alternating left and right.

| Field | Type | Notes |
|---|---|---|
| Heading | Short text | |
| Intro | Text | |
| Which case studies | Latest / Hand-picked | |
| How many | Number | *Latest* only. Default 6 |
| Case studies | List of case studies | *Hand-picked* only, in the order shown |
| Scrolling | Drag carousel (default) / Pinned, scrolls sideways | Only shown when the carousel shows six or more case studies (*How many* 6+, or six or more hand-picked) |
| Link under the heading | Link | Optional, e.g. "All work" |
| Pattern | Stagger (2 columns) / Scatter (3 columns) | |
| Column drift | Slider, Still → Strong (default 40) | How much the columns move at different speeds. 0 keeps them still |

## Work index

![Work index module, as it looks with sample content](../../../assets/modules/workIndex.jpg)

A large-type list of projects with their number, services and year. On desktop, hovering a row fades the others, slides its title in slightly, and shows that project's cover image following the cursor. Tabbing to a row shows its image beside it. On phones, each row shows a small thumbnail instead.

| Field | Type | Notes |
|---|---|---|
| Heading | Short text | Small label above, e.g. "Index" |
| Which case studies | Latest / Hand-picked | |
| How many | Number | *Latest* only. Empty = all |
| Case studies | List of case studies | *Hand-picked* only |
| Details on each row | Client, Services, Year (tick any) | Default: Services and Year |
| Text size | Slider, Large → Huge (default 50) | |
| Image preview on hover | On / Off | On by default |

## Case study carousel

![Case study carousel module, as it looks with sample content](../../../assets/modules/caseStudyCarousel.jpg)

Case study cards (portrait cover, title, year, client) in a row that visitors drag or click through. Stops at the last card rather than looping. See [Carousels](/modules/overview/#carousels).

With six or more case studies, **Scrolling** can be set to **Pinned**: on screens 768 px and wider the section holds still while scrolling down moves the cards sideways, with a progress line under them, then the page carries on once the last card is in view. Cards are sized to fit the screen's height so nothing is cut off while the section is held. Images drift sideways as the row moves when Parallax is on. Phones, the Studio preview and visitors who turn motion off get a row they swipe, snapping card by card. With fewer than six case studies (for example a hand-picked list that gets shorter), the module falls back to the drag carousel.

| Field | Type | Notes |
|---|---|---|
| Heading | Short text | |
| Intro | Text | |
| Which case studies | Latest / Hand-picked | |
| How many | Number | *Latest* only. 2 to 20, default 8 |
| Case studies | List of case studies | *Hand-picked* only, in the order shown |
| Link under the heading | Link | Optional, e.g. "All work" |
| **Motion** | | See [Motion settings](/modules/overview/#motion-settings). Parallax on by default |

## Featured case study

![Featured case study module, as it looks with sample content](../../../assets/modules/featuredCaseStudy.jpg)

One case study side by side: a large cover image and a narrow panel lined up with its top, holding the label, title, summary, client, year and services. The image drifts slowly inside its frame as the page scrolls (still in the preview and for visitors who turn motion off). On phones the image sits above the panel. The whole block links to the case study.

| Field | Type | Notes |
|---|---|---|
| Label | Short text | Small label, e.g. "Featured work" |
| Case study | Case study | **Required**. Client, year, summary and services come from the case study |
| Image side | Left (default) or Right | Which side the image sits on, on wider screens |

## Team grid

![Team grid module, as it looks with sample content](../../../assets/modules/teamGrid.jpg)

Team members with photo, name and role.

| Field | Type | Notes |
|---|---|---|
| Heading | Short text | |
| Intro | Text | |
| Who to show | Everyone / Hand-picked | Everyone follows each member's **Order** |
| Members | List of team members | *Hand-picked* only |

## Services list

![Services list module, as it looks with sample content](../../../assets/modules/servicesList.jpg)

Services or capabilities with a short summary each.

| Field | Type | Notes |
|---|---|---|
| Heading | Short text | |
| Intro | Text | |
| Which services | All / Hand-picked | All follows each service's **Order** |
| Services | List of services | *Hand-picked* only |

## Blog posts

![Blog posts module, as it looks with sample content](../../../assets/modules/postList.jpg)

The latest blog or news posts. Only available when the blog feature is on.

| Field | Type | Notes |
|---|---|---|
| Heading | Short text | |
| How many | Number | Empty = all |
| Category | Short text | Optional: only posts with this category |
