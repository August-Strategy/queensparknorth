/**
 * Page transitions: settings for the Interlude engine (src/lib/interlude, MIT,
 * from codrops/interlude). The transitions themselves live in src/transitions/.
 *
 * Which transition plays is picked in Site settings → Layout & style → Page
 * transition. Base.astro writes it on <html data-page-transition>, and the
 * engine reads it here on every navigation. "none" (the default) means plain
 * page loads: Base.astro then leaves Astro's router out altogether.
 */

/** `revealOnLoad`: on or off, or on with settings of its own. */
type RevealOnLoad = boolean | {transition?: string; minCoverTime?: number}

export const interlude = {
  /** Used when a link doesn't name one with `data-transition`: the one chosen in Site settings. */
  get defaultTransition(): string {
    if (typeof document === 'undefined') return 'none'
    return document.documentElement.dataset.pageTransition || 'none'
  },

  /** Keep the page covered at least this long (ms) before revealing the next one. */
  minCoverTime: 0,

  /** Cover the first page load and reveal it, like a preloader. Off: it delays the first paint. */
  revealOnLoad: false as RevealOnLoad,

  /** With `prefers-reduced-motion`, pages swap instantly. */
  reducedMotion: 'none' as 'fade' | 'none',

  /** Before revealing a page, wait for the images near the top and the fonts, but never longer than this (ms). */
  mediaTimeout: 1500,
}
