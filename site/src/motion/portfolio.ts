/*
  Portfolio grid motion.

    Asymmetric grid   [data-asym]          columns drift at different speeds on scroll
    Work index        [data-windex]        a project image follows the cursor over the list

  Both modules are complete without this: the grid simply doesn't drift, and
  the index shows inline thumbnails on touch screens.
*/
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {onEveryPage, type PageScope, pageAll} from '../lib/page'

gsap.registerPlugin(ScrollTrigger)

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const preview = () => document.documentElement.dataset.preview === 'true'

/** Asymmetric grid: each column moves at its own speed while the section scrolls past. */
export function initAsymmetricGrids(page: PageScope) {
  if (reduced() || preview()) return
  const mm = gsap.matchMedia()
  page.onLeave(() => mm.revert())
  mm.add('(min-width: 768px)', () => {
    pageAll<HTMLElement>('[data-asym]').forEach((root) => {
      // Drift slider 0-100 = up to 200px of travel for the fastest column
      const travel = Number(root.dataset.asymDrift ?? 40) * 2
      if (!travel) return
      root.querySelectorAll<HTMLElement>('[data-asym-col]').forEach((col) => {
        const speed = Number(col.dataset.asymCol ?? 0)
        if (!speed) return
        gsap.fromTo(
          col,
          {y: travel * speed},
          {y: -travel * speed, ease: 'none', scrollTrigger: {trigger: root, start: 'top bottom', end: 'bottom top', scrub: 0.6}},
        )
      })
    })
  })
}

/** Work index: on hover-capable screens, the hovered (or focused) project's image follows the cursor. */
export function initWorkIndexes(page: PageScope) {
  if (preview() || !window.matchMedia('(hover: hover) and (min-width: 768px)').matches) return
  pageAll<HTMLElement>('[data-windex]').forEach((root) => {
    const box = root.querySelector<HTMLElement>('[data-windex-preview]')
    if (!box) return
    const images = [...box.querySelectorAll<HTMLElement>('[data-windex-image]')]
    const rows = [...root.querySelectorAll<HTMLElement>('[data-windex-row]')]
    const smooth = reduced() ? 0 : 0.45
    const moveX = gsap.quickTo(box, 'x', {duration: smooth, ease: 'power3.out'})
    const moveY = gsap.quickTo(box, 'y', {duration: smooth, ease: 'power3.out'})
    // Sits just right of the cursor, so the title being pointed at stays readable
    gsap.set(box, {xPercent: 12, yPercent: -50})

    const show = (key: string | undefined) => {
      images.forEach((img) => gsap.set(img, {opacity: img.dataset.windexImage === key ? 1 : 0}))
      const has = images.some((img) => img.dataset.windexImage === key)
      gsap.to(box, {opacity: has ? 1 : 0, scale: has ? 1 : 0.85, duration: reduced() ? 0 : 0.35, ease: 'power3.out'})
    }
    const hide = () => gsap.to(box, {opacity: 0, scale: 0.85, duration: reduced() ? 0 : 0.3})

    let pointer: {x: number; y: number} | null = null
    let current: string | undefined
    root.addEventListener('pointermove', (event) => {
      pointer = {x: event.clientX, y: event.clientY}
      moveX(event.clientX)
      moveY(event.clientY)
    })
    // Scrolling moves the list under a still cursor without firing any pointer
    // events, so check what's under the cursor now and follow it (or hide)
    window.addEventListener(
      'scroll',
      () => {
        if (!pointer || root.contains(document.activeElement)) return
        const row = document.elementFromPoint(pointer.x, pointer.y)?.closest<HTMLElement>('[data-windex-row]')
        const key = row && root.contains(row) ? row.dataset.windexRow : undefined
        if (key === current) return
        current = key
        if (key) show(key)
        else {
          pointer = null
          hide()
        }
      },
      {passive: true, signal: page.signal},
    )
    rows.forEach((row) => {
      row.addEventListener('pointerenter', () => {
        current = row.dataset.windexRow
        show(current)
      })
      // Keyboard: show the image beside the focused row
      row.addEventListener('focus', () => {
        const r = row.getBoundingClientRect()
        gsap.set(box, {x: r.right - r.width * 0.25, y: r.top + r.height / 2})
        show(row.dataset.windexRow)
      })
      row.addEventListener('blur', hide)
    })
    root.addEventListener('pointerleave', () => {
      current = undefined
      pointer = null
      hide()
    })
  })
}

// Imported by the Asymmetric grid and Work index modules: registers once.
onEveryPage((page) => {
  initAsymmetricGrids(page)
  initWorkIndexes(page)
})
