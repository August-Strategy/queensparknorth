---
title: "French and English"
description: "Switching French on, translating pages, and what changes with the language."
sidebar:
  order: 7
---

A site can run in English and French. English is the default and lives at the usual addresses; French lives under `/fr`.

| | English | French |
|---|---|---|
| Home | `/` | `/fr` |
| A page | `/about` | `/fr/a-propos` (its own slug) |
| A case study | `/work/terracotta` | `/fr/projets/terracotta` |
| A blog post | `/blog/my-post` | `/fr/blogue/mon-article` |

## Switching it on

In `august.config.json`, set `features.french` to `true` (or answer yes to French in `npm run new-project`), then restart `npm run dev` and redeploy the Studio. The French words for the case study and blog addresses are in `routes.fr` (`projets` and `blogue` by default); change them before launch, since they're part of every French URL.

With French off, there's no `/fr`, no language switch and no hreflang: the site is English only, exactly as before.

## Translating

Every page, case study, post and service is written once per language, as its own document, so each language has its own slug, SEO and modules.

1. Open the English document and use its **Translations** menu (top right) to create the French version. The two are linked, which is how the site knows they're the same content.
2. Write the French content and give it a French slug (`a-propos`, not `about`). Slugs only need to be unique within a language: `/contact` and `/fr/contact` can both exist.
3. Publish.

In the Studio, Pages, Work, Services and Blog each have **English** and **Français** lists (and **All**). Team members aren't translated: the same people appear on both sites.

## French Site settings

**Site settings → Français** holds what changes with the language: site title, home page, announcement, menu, header button, footer copy and links, address, SEO and share image, privacy page and cookie notice. Everything else (layout and style, cards, page transition, menu and footer styles, social links, email, phone, logo, contact form recipients, redirects) stays in the English Site settings and applies to both languages.

Without French Site settings, French pages use the English ones (with English menus), so set them up before launch.

## What the site does with it

- **Language switch:** "FR" / "EN" in the header goes to the same page in the other language when it has a translation, or to that language's home page when it doesn't.
- **Search engines:** each page names its translations (`hreflang`), French pages carry `lang="fr"` and `og:locale` `fr_CA`, and the sitemap lists both languages.
- **Lists stay in their language:** case study grids, carousels, the work index, services and post lists on a French page show only French documents.
- **Interface text** (buttons, labels, screen reader text, form messages, the 404 page) is in the page's language: `site/src/lib/i18n.ts`.
- **English only:** the RSS feed and `/llms.txt`.

## For developers

- A component's language is `Astro.locals.lang` (`'en'` or `'fr'`). Interface text goes through `t('key', lang)` from `site/src/lib/i18n.ts`; add new strings there in both languages.
- URLs come from `paths.page(slug, lang)`, `paths.caseStudy(slug, lang)`, `paths.post(slug, lang)` and `hrefFor(doc)` (references include their `language`), never hard-coded `/work/…`.
- Every query receives `$lang`. A list of documents filters with the `inLang` fragment: `*[_type == "caseStudy" && ${inLang}]`.
- The routes share their loading (`site/src/lib/routes.ts`) and templates (`site/src/components/templates/`); `site/src/pages/fr/[...path].astro` serves every French URL.
