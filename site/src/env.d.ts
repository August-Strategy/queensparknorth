/// <reference types="astro/client" />
/// <reference types="@sanity/astro/module" />

declare namespace App {
  interface Locals {
    /** Card style from Site settings, set by Base.astro (see src/lib/cards.ts). */
    cards?: import('./lib/cards').CardOptions
    /** The language this page is in, set by the route (src/lib/routes.ts) or Base.astro. */
    lang?: import('./lib/i18n').Lang
    /** This page in each language, for the language switch (set by Base.astro). */
    alternates?: import('./lib/routes').Alternate[]
  }
}
