/*
  Hero · Image trail   [data-trail]

  Each time the mouse travels `data-trail-gap` pixels across the hero, the next
  image drops at the cursor: it pops in, drifts down, shrinks and fades. Copies
  come from the hidden pool of <SanityImage>s, so they keep their srcset.

  Only for a real mouse with motion allowed. Otherwise the still scatter of the
  first six images stays, so phones and reduced-motion visitors still see them.
*/
import {onEveryPage, pageAll} from '../lib/page'

const MAX_ON_SCREEN = 14

export function initHeroTrails() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const preview = document.documentElement.dataset.preview === 'true'
  const mouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches
  if (reduced || preview || !mouse) return

  pageAll<HTMLElement>('[data-trail]').forEach((root) => {
    if (root.dataset.trailLive !== undefined) return
    const layer = root.querySelector<HTMLElement>('[data-trail-layer]')
    const pool = Array.from(root.querySelectorAll<HTMLImageElement>('[data-trail-pool] img'))
    if (!layer || pool.length === 0) return
    root.dataset.trailLive = ''
    const gap = Number(root.dataset.trailGap ?? 90)

    // Load the pool once the visitor comes near, not with the page
    const warm = () => pool.forEach((img) => (img.loading = 'eager'))
    root.addEventListener('pointerenter', warm, {once: true})

    let last: {x: number; y: number} | null = null
    let n = 0

    const drop = (x: number, y: number) => {
      const img = pool[n++ % pool.length].cloneNode() as HTMLImageElement
      img.loading = 'eager'
      img.className = 'absolute left-0 top-0 h-auto w-[clamp(8rem,var(--trail-size),18rem)] rounded-card will-change-transform'
      layer.append(img)
      while (layer.childElementCount > MAX_ON_SCREEN) layer.firstElementChild?.remove()

      const place = () => {
        const w = img.offsetWidth
        const h = img.offsetHeight
        const left = x - w / 2
        const top = y - h / 2
        const tilt = `rotate(${((Math.random() - 0.5) * 8).toFixed(1)}deg)`
        img
          .animate(
            [
              {transform: `translate(${left}px, ${top}px) scale(0.6) ${tilt}`, opacity: 0},
              {transform: `translate(${left}px, ${top}px) scale(1) ${tilt}`, opacity: 1, offset: 0.18},
              {transform: `translate(${left}px, ${top + 30}px) scale(0.92) ${tilt}`, opacity: 1, offset: 0.72},
              {transform: `translate(${left}px, ${top + 60}px) scale(0.7) ${tilt}`, opacity: 0},
            ],
            {duration: 1400, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards'},
          )
          .finished.then(() => img.remove())
          .catch(() => {})
      }
      if (img.complete && img.naturalWidth) place()
      else {
        img.style.opacity = '0'
        img.addEventListener('load', place, {once: true})
        img.addEventListener('error', () => img.remove(), {once: true})
      }
    }

    root.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') return
      const box = root.getBoundingClientRect()
      const x = event.clientX - box.left
      const y = event.clientY - box.top
      if (!last || Math.hypot(x - last.x, y - last.y) > gap) {
        drop(x, y)
        last = {x, y}
      }
    })
    root.addEventListener('pointerleave', () => (last = null))
  })
}

// Imported by the Image trail hero: set up on every page (listeners live on the hero itself)
onEveryPage(() => initHeroTrails())
