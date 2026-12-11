/*
  Motion presets. Modules opt in with data attributes, no per-page code:

    data-reveal            fade and rise into view
    data-reveal="stagger"  reveal direct children one after another
    data-split             split a heading into lines that slide up
    data-parallax="0.15"   drift on scroll (positive = slower than page)
    data-rise              rise into place as it scrolls in from the bottom

  These attribute names are reserved: don't reuse them for module settings
  (the carousels use data-drift, not data-parallax, for that reason).

  Lenis adds smooth scrolling and drives GSAP's ScrollTrigger. Everything is
  skipped for visitors who ask for reduced motion, and in Sanity's preview.

  Lenis and the document-wide listeners start once per visit; the presets are
  set up on every page and undone on leaving (src/lib/page.ts), so they also
  work with a page transition, where pages swap without reloading.
*/
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {SplitText} from 'gsap/SplitText'
import Lenis from 'lenis'
import {onEveryPage, type PageScope, pageAll} from '../lib/page'

gsap.registerPlugin(ScrollTrigger, SplitText)

let lenis: Lenis | null = null

/** The smooth-scroll instance, if running. The menu stops it while open. */
export const getLenis = () => lenis

let started = false

/** Called once by Base.astro. */
export function initMotion() {
  const root = document.documentElement
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const preview = root.dataset.preview === 'true'
  // In preview, content stays static so click-to-edit overlays line up.
  if (started || reduced || preview) return
  started = true

  lenis = new Lenis({autoRaf: false})
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((time) => lenis?.raf(time * 1000))
  gsap.ticker.lagSmoothing(0)

  // Page transitions (src/lib/interlude): no scrolling under the cover; after the
  // swap, catch up with where the router put the new page (the top, or where you
  // were when going back); scroll again once it's shown.
  const sync = () => {
    lenis?.resize()
    lenis?.scrollTo(window.scrollY, {immediate: true, force: true})
  }
  document.addEventListener('interlude:leave', () => lenis?.stop())
  document.addEventListener('astro:after-swap', sync)
  document.addEventListener('interlude:idle', () => {
    sync()
    lenis?.start()
  })

  // Keyboard focus can land on content that hasn't scrolled into its reveal
  // yet. Show it (and anything around it still hidden) straight away.
  document.addEventListener('focusin', (event) => {
    for (let el = event.target as HTMLElement | null; el && el !== document.body; el = el.parentElement) {
      if (parseFloat(getComputedStyle(el).opacity) < 1) gsap.to(el, {opacity: 1, y: 0, duration: 0.3, overwrite: 'auto'})
    }
  })

  onEveryPage(setUpPage)
}

/** The presets on one page. Runs inside the page's GSAP context, so it's all undone on leaving. */
function setUpPage(page: PageScope) {
  const root = document.documentElement
  // Base.astro adds motion-ready in <head> so nothing flashes; this marks that
  // motion really started. Set again on every page: a navigation replaces <html>'s classes.
  root.classList.add('motion-ready', 'motion-live')

  // A page set up under a page transition's cover waits for its reveal, or its
  // entrance would play out of sight (or be photographed half-way by the
  // transitions that copy the page). Then it follows the transition's
  // `entrance`: a delay in seconds before what's on screen comes in, or false
  // when the page arrives whole (Slide-over, Carousel): shown finished at once.
  const layer = document.querySelector<HTMLElement>('[data-interlude]')
  if (layer && layer.dataset.state !== 'idle') {
    document.addEventListener(
      'interlude:enter',
      (event) => {
        const entrance = (event as CustomEvent<{entrance?: number | false}>).detail?.entrance
        page.gsap.add(() => setUpReveals(entrance === false ? 'whole' : Number(entrance) || 0))
        ScrollTrigger.refresh()
      },
      {once: true, signal: page.signal},
    )
  } else {
    setUpReveals(0)
  }

  // Parallax drift
  pageAll<HTMLElement>('[data-parallax]').forEach((el) => {
    const amount = Number(el.dataset.parallax) || 0.15
    gsap.to(el, {
      yPercent: amount * -100,
      ease: 'none',
      scrollTrigger: {trigger: el, start: 'top bottom', end: 'bottom top', scrub: true},
    })
  })

  // Rise into place as the element scrolls up from the bottom of the screen
  // (used by the footer wordmark)
  pageAll<HTMLElement>('[data-rise]').forEach((el) => {
    gsap.fromTo(
      el,
      {yPercent: 45},
      // Finishes exactly when the page can't scroll any further
      {yPercent: 0, ease: 'none', scrollTrigger: {trigger: el, start: 'top bottom', end: 'max', scrub: true}},
    )
  })

  // Smooth-scroll in-page anchor links (#team, or /about#team on the same page).
  // Focus moves with the scroll, so keyboard users continue from the target
  // (this covers the skip link and "Back to top").
  pageAll<HTMLAnchorElement>('a[href*="#"]').forEach((a) => {
    a.addEventListener('click', (event) => {
      const url = new URL(a.href, location.href)
      if (!lenis || url.pathname !== location.pathname || url.origin !== location.origin || url.hash.length < 2) return
      const target = document.getElementById(decodeURIComponent(url.hash.slice(1)))
      if (!target) return
      event.preventDefault()
      lenis.scrollTo(target, {offset: -80})
      if (!target.matches('a[href], button, input, select, textarea, [tabindex]')) target.setAttribute('tabindex', '-1')
      target.focus({preventScroll: true})
      history.pushState(null, '', url.hash)
    })
  })

  // Every module on the new page has set up its own scroll triggers by now: measure them all
  requestAnimationFrame(() => ScrollTrigger.refresh())
}

/** On screen now (or close): what an entrance animates, and what "whole" shows finished. */
const inView = (el: HTMLElement) => el.getBoundingClientRect().top < window.innerHeight * 0.9

/**
 * The reveals: fade and rise, staggered children, split headings. `delay` holds
 * back what's on screen (a transition's entrance); 'whole' shows it finished.
 * Further down, everything reveals on scroll as usual.
 */
function setUpReveals(delay: number | 'whole') {
  const whole = delay === 'whole'
  const wait = (el: HTMLElement) => (whole || !inView(el) ? 0 : (delay as number))

  // Reveal single elements
  pageAll<HTMLElement>('[data-reveal]:not([data-reveal="stagger"])').forEach((el) => {
    if (whole && inView(el)) return void gsap.set(el, {opacity: 1, y: 0})
    gsap.to(el, {
      opacity: 1,
      y: 0,
      duration: 1,
      delay: wait(el),
      ease: 'power3.out',
      scrollTrigger: {trigger: el, start: 'top 88%', once: true},
    })
  })

  // Reveal children in sequence
  pageAll<HTMLElement>('[data-reveal="stagger"]').forEach((group) => {
    gsap.set(group, {opacity: 1, y: 0})
    if (whole && inView(group)) return
    gsap.from(group.children, {
      opacity: 0,
      y: 24,
      duration: 0.9,
      delay: wait(group),
      ease: 'power3.out',
      stagger: 0.08,
      scrollTrigger: {trigger: group, start: 'top 85%', once: true},
    })
  })

  // Split headings into lines
  pageAll<HTMLElement>('[data-split]').forEach((el) => {
    if (whole && inView(el)) return void gsap.set(el, {opacity: 1})
    SplitText.create(el, {
      type: 'lines',
      // Masks get the class split-line-mask, styled in global.css to keep descenders
      linesClass: 'split-line',
      mask: 'lines',
      autoSplit: true,
      onSplit(self) {
        gsap.set(el, {opacity: 1})
        return gsap.from(self.lines, {
          yPercent: 135,
          duration: 1.1,
          delay: wait(el),
          ease: 'power4.out',
          stagger: 0.08,
          scrollTrigger: {trigger: el, start: 'top 90%', once: true},
        })
      },
    })
  })
}
