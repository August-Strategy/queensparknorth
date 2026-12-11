/*
  Carousels. Every carousel module renders <Carousel> (components/Carousel.astro)
  and this file brings it to life. The slider engine is smooothy
  (https://github.com/vallafederico/smooothy): drag with inertia, snapping,
  optional loop and per-slide parallax. It lives only in this file, so it can be
  swapped for another engine without touching the modules.

  What we add on top of the engine:
  - Prev / next buttons and a "01 / 06" counter
  - Keyboard: Left / Right arrows when focus is inside; Tab into a slide brings it into view
  - Screen readers: region + slide labels (in the markup), announcements on button/keyboard moves
  - Links inside slides still work, but not when the visitor was dragging
  - Reduced motion: no glide or parallax, slides jump into place
  - No JavaScript: the track is a native horizontal scroll with snap points

  Markup contract (see Carousel.astro):
    [data-carousel]             root; data-loop="true", and from the Motion settings
                                data-drift="0-100" (parallax amount), data-drift-direction="against|with",
                                data-speed-effect="0-100"
    [data-carousel-track]       the slides, direct children
    [data-carousel-parallax]    optional element inside a slide that drifts
    [data-carousel-frame]       optional element inside a slide that shrinks with speed
    [data-carousel-prev|next]   buttons
    [data-carousel-counter]     visible counter
    [data-carousel-status]      screen reader announcements
*/
import gsap from 'gsap'
import Core from 'smooothy'
import {onEveryPage, type PageScope, pageAll} from '../lib/page'

const pad = (n: number) => String(n).padStart(2, '0')

function mount(root: HTMLElement, page: PageScope) {
  // Ticker callbacks run on every frame for the whole visit: remove them when the page goes
  const tick = (fn: gsap.TickerCallback) => {
    gsap.ticker.add(fn)
    page.onLeave(() => gsap.ticker.remove(fn))
  }
  const track = root.querySelector<HTMLElement>('[data-carousel-track]')
  if (!track) return
  const slides = [...track.children] as HTMLElement[]
  const prevButton = root.querySelector<HTMLButtonElement>('[data-carousel-prev]')
  const nextButton = root.querySelector<HTMLButtonElement>('[data-carousel-next]')
  const counter = root.querySelector<HTMLElement>('[data-carousel-counter]')
  const status = root.querySelector<HTMLElement>('[data-carousel-status]')
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  // Measure as a plain row: if everything fits, there's nothing to slide
  root.setAttribute('data-carousel-ready', '')
  const widths = slides.map((slide) => slide.getBoundingClientRect().width)
  const total = widths.reduce((sum, w) => sum + w, 0)
  if (slides.length < 2 || total <= track.clientWidth + 2) {
    root.setAttribute('data-carousel-static', '')
    return
  }
  // A loop needs at least a screen's worth of slides plus one, or gaps show
  const loop = root.dataset.loop === 'true' && total >= track.clientWidth + Math.max(...widths)

  // Motion settings from the Studio (Motion fields): 0-100 each
  const parallaxAmount = reduced ? 0 : Number(root.dataset.drift ?? 0)
  const driftSign = root.dataset.driftDirection === 'with' ? 1 : -1
  const speedEffect = reduced ? 0 : Number(root.dataset.speedEffect ?? 0)
  const parallaxEls = parallaxAmount > 0 ? slides.map((slide) => slide.querySelector<HTMLElement>('[data-carousel-parallax]')) : []
  const frames = speedEffect > 0 ? slides.map((slide) => slide.querySelector<HTMLElement>('[data-carousel-frame]')) : []

  // Stops: with the loop, one per slide. Without it, the last stop is where the
  // final slide meets the right edge (not the left, which would leave a gap).
  let stops = slides.length
  let position = -1
  let announce = false
  const render = (next: number) => {
    if (next === position) return
    position = next
    if (counter) counter.textContent = `${pad(position + 1)} / ${pad(stops)}`
    if (!loop) {
      prevButton?.setAttribute('aria-disabled', String(position === 0))
      nextButton?.setAttribute('aria-disabled', String(position >= stops - 1))
    }
    if (announce && status) status.textContent = `${position + 1} ${root.dataset.of ?? 'of'} ${stops}`
    announce = false
  }

  const slider = new Core(track, {
    infinite: loop,
    snap: true,
    // Reduced motion: no glide, slides land at once
    lerpFactor: reduced ? 1 : 0.3,
    snapStrength: reduced ? 1 : 0.1,
    // The engine measures the end in slides from here: the full width means "last slide flush right"
    ...(loop ? {} : {setOffset: ({wrapperWidth}: {wrapperWidth: number}) => wrapperWidth}),
    onSlideChange: (current) => {
      if (loop) render(((current % slides.length) + slides.length) % slides.length)
    },
    onResize: (core) => {
      if (!loop) countStops(core)
    },
  })
  page.onLeave(() => slider.destroy())

  // Engine positions are in slides and negative: maxScroll -3.35 means three
  // whole steps plus a partial last one, which snapping alone can't reach
  function countStops(core: Core) {
    stops = Math.min(slides.length, Math.ceil(Math.abs(core.maxScroll) - 0.01) + 1)
    position = -1
  }
  const lastWhole = () => -Math.floor(Math.abs(slider.maxScroll) + 0.01)
  const pastLastWhole = () => slider.target < lastWhole() - (lastWhole() - slider.maxScroll) / 2

  if (!loop) {
    countStops(slider)
    // Release the snap for the partial last step so the final slide lands flush right
    tick(() => {
      const atEnd = pastLastWhole()
      slider.snap = !atEnd
      if (atEnd && !slider.isDragging) slider.target = slider.maxScroll
      render(atEnd ? stops - 1 : Math.min(Math.max(Math.round(-slider.target), 0), stops - 1))
    })
  }
  // Handy for debugging in the browser console during development
  if (import.meta.env.DEV) Object.assign(root, {carousel: slider})

  // Parallax: each image drifts by how far its slide is from the middle of the
  // carousel (measured on screen, so it works with or without the loop).
  // Amount 100 = up to 20% drift; the image is scaled up just enough to cover it.
  if (parallaxEls.some(Boolean)) {
    const drift = parallaxAmount * 0.2
    const scale = 1 + (drift * 2.2) / 100
    tick(() => {
      const box = track.getBoundingClientRect()
      const middle = box.left + box.width / 2
      slides.forEach((slide, i) => {
        const el = parallaxEls[i]
        if (!el) return
        const rect = slide.getBoundingClientRect()
        const offset = Math.max(-1, Math.min(1, (rect.left + rect.width / 2 - middle) / box.width))
        el.style.transform = `translate3d(${offset * drift * driftSign}%, 0, 0) scale(${scale})`
      })
    })
  }

  // Speed effect: frames shrink a little while the carousel moves fast, then
  // settle. Speed is measured in slides per second and smoothed.
  if (frames.some(Boolean)) {
    let last = slider.current
    let smoothed = 0
    tick((_time, deltaMs) => {
      const dt = Math.max(deltaMs, 1) / 1000
      const velocity = (slider.current - last) / dt
      last = slider.current
      smoothed += (velocity - smoothed) * Math.min(1, dt * 8)
      const shrink = Math.min(Math.abs(smoothed) * 0.012 * (speedEffect / 100), 0.12)
      frames.forEach((frame) => {
        if (frame) frame.style.transform = shrink > 0.001 ? `scale(${1 - shrink})` : ''
      })
    })
  }

  tick(() => slider.update())
  render(0)

  const go = (direction: 'prev' | 'next') => {
    announce = true
    if (loop) {
      if (direction === 'next') slider.goToNext()
      else slider.goToPrev()
      return
    }
    const to = Math.min(Math.max(position + (direction === 'next' ? 1 : -1), 0), stops - 1)
    if (to === stops - 1) {
      slider.target = slider.maxScroll // the last stop may be a partial step
    } else {
      slider.snap = true
      slider.goToIndex(to)
    }
  }
  prevButton?.addEventListener('click', () => prevButton.getAttribute('aria-disabled') !== 'true' && go('prev'))
  nextButton?.addEventListener('click', () => nextButton.getAttribute('aria-disabled') !== 'true' && go('next'))

  root.addEventListener('keydown', (event) => {
    const target = event.target as HTMLElement
    if (target.closest('input, textarea, select')) return
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      go('next')
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      go('prev')
    }
  })

  // Tabbing into a slide brings that slide into view
  track.addEventListener('focusin', (event) => {
    const index = slides.findIndex((slide) => slide.contains(event.target as Node))
    if (index >= 0 && index !== slider.currentSlide % slides.length) slider.goToIndex(index)
  })

  // A drag that ends on a link shouldn't open it (keyboard Enter always does)
  let startX = 0
  let startY = 0
  let dragged = false
  track.addEventListener('pointerdown', (event) => {
    startX = event.clientX
    startY = event.clientY
    dragged = false
  })
  track.addEventListener('pointermove', (event) => {
    if (event.buttons && (Math.abs(event.clientX - startX) > 6 || Math.abs(event.clientY - startY) > 6)) dragged = true
  })
  track.addEventListener(
    'click',
    (event) => {
      if (dragged && event.detail > 0) {
        event.preventDefault()
        event.stopPropagation()
      }
      dragged = false
    },
    true,
  )
  track.querySelectorAll('img, a').forEach((el) => el.setAttribute('draggable', 'false'))
}

export function initCarousels(page: PageScope) {
  pageAll<HTMLElement>('[data-carousel]').forEach((root) => mount(root, page))
}

// Imported by <Carousel>: registers once, sets up the carousels on every page
onEveryPage(initCarousels)
