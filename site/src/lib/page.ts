// Set up each page, and clean up when leaving it.
//
// With a page transition on (Site settings → Layout & style → Page transition),
// Astro's router swaps pages without reloading, so a script that sets things up
// "when the page loads" would only ever run on the first page. Every script that
// touches the page registers here instead:
//
//   onEveryPage((page) => {
//     page.main                          the page's <main>
//     addEventListener('resize', fn, {signal: page.signal})   removed on leaving
//     gsap.to(...) / ScrollTrigger       reverted on leaving (they run inside page.gsap)
//     page.onLeave(() => slider.destroy())                    anything else
//   })
//
// It runs on the first page and after every navigation; without a transition,
// only on the (single) page load. The engine (src/lib/interlude) calls it.
import gsap from 'gsap'
import {onPage} from './interlude'

export type PageScope = {
  /** The page's <main>. */
  main: HTMLElement
  /** Pass to addEventListener for listeners on window or document: they're removed on leaving. */
  signal: AbortSignal
  /** Runs `fn` when the page is left: for timers, ticker callbacks, library instances. */
  onLeave: (fn: () => void) => void
  /** The page's GSAP context. Tweens made later (after an await) go in with page.gsap.add(() => …). */
  gsap: gsap.Context
}

/**
 * Elements on the page, in place of document.querySelectorAll in page scripts.
 * Leaves out the still copy of the old page that some transitions (Stack,
 * Slide-over) keep in their layer while the new page is set up: it has the same
 * classes and data attributes. (Ids are removed from the copy, so getElementById is safe.)
 */
export function pageAll<T extends Element = HTMLElement>(selector: string): T[] {
  return [...document.querySelectorAll<T>(selector)].filter((el) => !el.closest('[data-interlude]'))
}

/** The first element on the page that matches, leaving out a transition's copy (see pageAll). */
export function pageOne<T extends Element = HTMLElement>(selector: string): T | null {
  return pageAll<T>(selector)[0] ?? null
}

export function onEveryPage(setup: (page: PageScope) => void | Promise<void>) {
  onPage(() => true, {
    init(main) {
      const listeners = new AbortController()
      const leaving: (() => void)[] = []
      const context = gsap.context(() => {})
      const page: PageScope = {main, signal: listeners.signal, onLeave: (fn) => leaving.push(fn), gsap: context}
      context.add(() => {
        const result = setup(page)
        if (result instanceof Promise) result.catch((error) => console.error(error))
      })
      return () => {
        listeners.abort()
        for (const fn of leaving.splice(0)) {
          try {
            fn()
          } catch (error) {
            console.error(error)
          }
        }
        context.revert()
      }
    },
  })
}
