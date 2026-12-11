---
title: "Footers"
description: "The four footer styles and the footer settings."
sidebar:
  order: 2
---

Pick a style in the Studio: **Site settings → Footer → Footer style**. To compare styles locally, add `?footer=` to any address.

Every style keeps the credit bar: copyright, *Back to top*, and **Site by August**.

## The four styles

### Wordmark (default)
A dark band with a "Get in touch" line, the footer heading, the email address and the script tagline; then link columns (Studio, Explore, Contact, Follow), the credit bar, and the logo set edge to edge at the very bottom, rising into place as the page ends.

### Reveal
The footer stays still underneath the page, and the last section lifts away to uncover it, with a light movement on the heading. Big heading, email, link columns and the credit bar.
It only turns on when the whole footer fits on screen below the header; on short screens it scrolls like a normal footer so nothing is out of reach.

### Big CTA
One giant link across the full width, e.g. **Let's talk**, with a round arrow button. On hover the words roll to a second copy and the arrow fills. The footer heading sits small above it; links, email and social links sit in one row underneath.

### Minimal
One quiet band on the page colour: logo, footer links, email and social links, then the credit bar. For simple sites, or when every page already ends with a strong call to action.

## Footer settings

| Setting | Used by | What it does |
|---|---|---|
| **Footer style** | All | Wordmark, Reveal, Big CTA or Minimal |
| **Footer button** | Big CTA | The giant link's words and destination. Without it: "Let's talk" to the email address (or the contact page) |
| **Footer heading** | Wordmark, Reveal, Big CTA | The closing line, e.g. "Let's make something people remember." |
| **Footer text** | Wordmark, Reveal | A line about the studio, in the Studio column |
| **Footer links** | All | Links in the footer. Empty = the top level of the main menu |
| **Social links** | All | Label + address, e.g. Instagram |

Email, phone and address come from **Site settings → Contact**.

## Code

`site/src/components/footer/`: one file per style, plus `FooterColumns` and `FooterCredit` shared between them. `buildFooter()` in `site/src/lib/footer.ts` turns Site settings into the data every style uses.
