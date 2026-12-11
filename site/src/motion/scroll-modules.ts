/*
  Scroll-driven modules: motion that follows the scroll position continuously
  instead of playing once. Each module's component imports this file, which
  sets them up on every page (src/lib/page.ts) and undoes them on leaving.

    Big statement       [data-statement]   words light up as you read down
    Expanding media     [data-expand]      a framed image grows to fill the screen
    Horizontal story    [data-hstory]      the section holds still, panels move sideways

  All three are plain, readable layouts without JavaScript, with reduced
  motion, and in the Studio preview (where click-to-edit needs things still).
*/
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {onEveryPage, type PageScope, pageAll} from '../lib/page'

gsap.registerPlugin(ScrollTrigger)

const motionAllowed = () =>
  document.documentElement.dataset.preview !== 'true' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Big statement: each word goes from faint to full as the paragraph scrolls through the screen. */
export function initStatements() {
  if (!motionAllowed()) return
  pageAll<HTMLElement>('[data-statement]').forEach((root) => {
    const start = Number(root.dataset.statementFrom ?? 0.2)
    if (start >= 1) return
    const words = root.querySelectorAll<HTMLElement>('[data-word]')
    gsap.fromTo(
      words,
      {opacity: start},
      {
        opacity: 1,
        ease: 'none',
        stagger: 0.1,
        scrollTrigger: {trigger: root, start: 'top 75%', end: 'bottom 45%', scrub: 0.6},
      },
    )
  })
}

/** Expanding media: the frame opens from a centred inset to the full screen while the section is held. */
export function initExpanding() {
  if (!motionAllowed()) return
  pageAll<HTMLElement>('[data-expand]').forEach((root) => {
    const frame = root.querySelector<HTMLElement>('[data-expand-frame]')
    const heading = root.querySelector<HTMLElement>('[data-expand-heading]')
    const caption = root.querySelector<HTMLElement>('[data-expand-caption]')
    if (!frame) return
    // Starting size is a share of the screen; the inset keeps the screen's shape
    const size = Number(root.dataset.expandSize ?? 40)
    const inset = (100 - size) / 2
    const radius = Number(root.dataset.expandRadius ?? 40) * 0.6

    root.setAttribute('data-expand-ready', '')
    const media = frame.querySelector<HTMLElement>('[data-expand-media]')
    // Start and end written out in full with the same shape, so every value
    // animates (the browser shortens clip-path values when read back)
    const from = `inset(${inset}% ${inset}% ${inset}% ${inset}% round ${radius}px)`
    const to = 'inset(0% 0% 0% 0% round 0px)'
    // Starting state set up front, so the frame is small before scrolling reaches it
    gsap.set(frame, {clipPath: from})
    if (media) gsap.set(media, {scale: 1.25})

    const tl = gsap.timeline({
      scrollTrigger: {trigger: root, start: 'top top', end: 'bottom bottom', scrub: 0.8, invalidateOnRefresh: true},
    })
    tl.fromTo(frame, {clipPath: from}, {clipPath: to, ease: 'power2.inOut', duration: 1, immediateRender: false})
    // The image inside eases from slightly zoomed in, for depth
    if (media) tl.fromTo(media, {scale: 1.25}, {scale: 1, ease: 'power2.inOut', duration: 1, immediateRender: false}, 0)
    if (heading) tl.fromTo(heading, {opacity: 1, y: 0}, {opacity: 0, y: -40, ease: 'power1.in', duration: 0.45}, 0)

    // Split heading: each half travels from the middle to its screen edge (page margin),
    // measured on the fly so it adapts to any heading length and screen size
    const gutter = () => (window.innerWidth >= 768 ? 40 : 20)
    const travel = (el: HTMLElement, side: 'left' | 'right') => () => {
      const moved = Number(gsap.getProperty(el, 'x')) || 0
      const box = el.getBoundingClientRect()
      // Halves only ever move outward (a very long half stays put rather than overlapping)
      return side === 'left'
        ? Math.min(0, gutter() - (box.left - moved))
        : Math.max(0, window.innerWidth - gutter() - (box.right - moved))
    }
    for (const side of ['left', 'right'] as const) {
      const el = root.querySelector<HTMLElement>(`[data-expand-${side}]`)
      if (el) tl.fromTo(el, {x: 0}, {x: travel(el, side), ease: 'power2.inOut', duration: 1, immediateRender: false}, 0)
    }
    if (caption) tl.fromTo(caption, {opacity: 0}, {opacity: 1, duration: 0.2}, 0.85)
  })
}

/**
 * Horizontal story: on desktop, the section pins and vertical scroll moves the panels sideways.
 * Also drives the Case study carousel's "Pinned" scrolling, which uses the same data-hstory
 * attributes. data-hstory-drift sets how far images drift (xPercent, negative = with the movement).
 */
export function initHorizontalStories(page: PageScope) {
  if (!motionAllowed()) return
  const mm = gsap.matchMedia()
  page.onLeave(() => mm.revert())
  mm.add('(min-width: 768px)', () => {
    pageAll<HTMLElement>('[data-hstory]').forEach((root) => {
      const track = root.querySelector<HTMLElement>('[data-hstory-track]')
      const progress = root.querySelector<HTMLElement>('[data-hstory-progress]')
      if (!track) return
      const distance = () => Math.max(0, track.scrollWidth - track.clientWidth)
      if (distance() < 20) return

      root.setAttribute('data-hstory-ready', '')
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      })
      tl.to(track, {x: () => -distance(), ease: 'none'}, 0)
      if (progress) tl.fromTo(progress, {scaleX: 0}, {scaleX: 1, ease: 'none'}, 0)

      // Images drift against the movement
      if (root.dataset.hstoryParallax === 'true') {
        const drift = Number(root.dataset.hstoryDrift ?? 8)
        root.querySelectorAll<HTMLElement>('[data-hstory-parallax]').forEach((img) => {
          tl.fromTo(img, {xPercent: -drift}, {xPercent: drift, ease: 'none'}, 0)
        })
      }

      // Keyboard: focusing a panel scrolls the page to the point where it's in view
      track.querySelectorAll<HTMLElement>('[data-hstory-panel]').forEach((panel) => {
        panel.addEventListener('focusin', () => {
          const st = tl.scrollTrigger
          if (!st) return
          const ratio = Math.min(1, panel.offsetLeft / Math.max(track.scrollWidth - track.clientWidth, 1))
          window.scrollTo({top: st.start + (st.end - st.start) * ratio, behavior: 'instant'})
        })
      })

      return () => root.removeAttribute('data-hstory-ready')
    })
  })
}

// Imported by Big statement, Expanding media, Horizontal story and the Case
// study carousel: an ES module runs once, so this registers once however many use it.
onEveryPage((page) => {
  initStatements()
  initExpanding()
  initHorizontalStories(page)
})
