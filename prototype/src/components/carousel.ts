/*
  Carousels: a port of the site's src/carousel/index.ts. The engine is smooothy
  (https://github.com/vallafederico/smooothy), only ever imported here.

  - Drag or sideways trackpad swipe with inertia, snapping (a page scroll over it leaves it still); the last stop lands the final card flush with the page margin
  - Previous / next buttons (dimmed at either end), Left / Right keys when focus is inside,
    Tab into a slide brings it into view, moves by button or key are announced
  - Links inside slides still work, but not at the end of a drag
  - Parallax: [data-carousel-parallax] inside a slide drifts a little against the movement
  - Every frame it moves, the root sends 'carousel:update' with {progress, speed}
    (CarouselUpdate in lib/carousel.ts), so other code can follow the slider
  - Reduced motion: no glide or parallax, slides land at once
  - No JavaScript: the track stays a native horizontal scroll with snap points

  Markup (see Carousel.astro): [data-carousel] > [data-carousel-track] > slides,
  [data-carousel-prev|next], [data-carousel-status].
*/
import Core from 'smooothy'
import type {CarouselUpdate} from '../lib/carousel'
import {gsap, motionOk} from '../lib/motion'

/** Parallax drift, as a share of the slide's width at the edge of the row */
const DRIFT = 6

function mount(root: HTMLElement) {
  const track = root.querySelector<HTMLElement>('[data-carousel-track]')
  if (!track) return
  const slides = [...track.children] as HTMLElement[]
  const prevButton = root.querySelector<HTMLButtonElement>('[data-carousel-prev]')
  const nextButton = root.querySelector<HTMLButtonElement>('[data-carousel-next]')
  const status = root.querySelector<HTMLElement>('[data-carousel-status]')
  const reduced = !motionOk

  root.setAttribute('data-carousel-ready', '')
  if (slides.length < 2) {
    root.setAttribute('data-carousel-static', '')
    return
  }

  // Snap points, in the engine's units (slides, negative): every whole step, then the true end,
  // which is often part of a step (maxScroll -3.35 → 0, -1, -2, -3, -3.35)
  let points: number[] = [0]
  let stops = slides.length
  let position = -1
  let announce = false
  const render = (next: number) => {
    if (next === position) return
    position = next
    prevButton?.setAttribute('aria-disabled', String(position === 0))
    nextButton?.setAttribute('aria-disabled', String(position >= stops - 1))
    if (announce && status) status.textContent = `${position + 1} of ${stops}`
    announce = false
  }

  const slider = new Core(track, {
    infinite: false,
    // Snapping is done here (see the ticker), so the true end is a snap point and a swipe isn't
    // pulled back while it is still going
    snap: false,
    lerpFactor: reduced ? 1 : 0.3,
    // Where the row ends: the last card's right edge on the page margin. The engine counts the
    // track's full width (padding included) and the slides' widths (their gap included), so
    // take off the padding on both sides and give back the last slide's gap. A margin before the
    // first slide or after the last (room for drawings that spill past their card) is outside
    // the engine's count, so take it off too: the row then ends that much further along.
    setOffset: ({wrapperWidth}) => {
      const style = getComputedStyle(track)
      const last = getComputedStyle(slides[slides.length - 1])
      const lastGap = parseFloat(last.paddingRight) || 0
      const lead = parseFloat(getComputedStyle(slides[0]).marginLeft) || 0
      const tail = parseFloat(last.marginRight) || 0
      return wrapperWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) + lastGap - lead - tail
    },
    onResize: (core) => countStops(core),
  })

  // Scrolling the page with a trackpad over a slider sends wheel events that are mostly vertical
  // with a little sideways drift. The engine reads that drift as a sideways scroll and snapping
  // pulls it back, so the row jiggles. Only a mostly sideways wheel moves the slider; pausing the
  // engine for the event (this listener runs first, on the way down) leaves the page scroll alone.
  root.addEventListener(
    'wheel',
    (event) => {
      slider.paused = Math.abs(event.deltaX) <= Math.abs(event.deltaY)
      if (!slider.paused) lastSwipe = performance.now()
    },
    {capture: true, passive: true},
  )
  // A drag always works, whatever the last wheel event was
  root.addEventListener('pointerdown', () => (slider.paused = false), {capture: true})

  let lastSwipe = 0
  let settling = false
  function countStops(core: Core) {
    const wasAtEnd = position > 0 && position === stops - 1
    // A sideways swipe moves the row about as far as the fingers travel
    core.config.scrollSensitivity = 2000 / (core.viewport.itemWidth || 400)
    const end = Math.abs(core.maxScroll)
    const whole = Math.floor(end)
    points = Array.from({length: whole + 1}, (_, i) => -i)
    if (end - whole > 0.01) points.push(-end)
    else points[points.length - 1] = -end
    stops = points.length
    position = -1
    // A row resting on its end stays on the (new) end when the window changes size
    if (wasAtEnd) core.target = points[stops - 1]
  }
  countStops(slider)
  const nearest = (value: number) =>
    points.reduce((best, point, i) => (Math.abs(point - value) < Math.abs(points[best] - value) ? i : best), 0)
  // Sizes can change after the first measure (fonts, images, the scrollbar appearing): measure again
  window.addEventListener('load', () => slider.resize())
  document.fonts?.ready.then(() => slider.resize())
  // Nothing to slide when everything fits
  // (maxScroll is above 0 when the row is shorter than the space, e.g. the last slide's own
  // right padding counted as the trailing gap)
  const fits = () => slider.maxScroll > -0.01
  root.toggleAttribute('data-carousel-static', fits())

  // data-carousel-parallax="drift": slide sideways only, no zoom, and outwards from the middle of
  // the row, so neighbours drift apart, never together (drawings that spill past their card)
  const drifts = (el: HTMLElement) => el.dataset.carouselParallax === 'drift'
  const parallaxEls = reduced ? [] : slides.map((slide) => slide.querySelector<HTMLElement>('[data-carousel-parallax]'))
  if (parallaxEls.some(Boolean)) {
    const scale = 1 + (DRIFT * 2.2) / 100
    for (const el of parallaxEls) if (el && !drifts(el)) el.style.transform = `scale(${scale})`
  }

  // On touch screens a small nudge is enough: a swipe that ends NUDGE of a card or more away from
  // the card it started on goes on to the next one in that direction, even if the row would
  // otherwise settle back. A mouse drag keeps snapping to the nearest card.
  const NUDGE = 0.12
  const touchy = matchMedia('(pointer: coarse)')
  let dragFrom = -1
  let forced = -1
  let wasDragging = false

  let last = slider.current
  let speed = 0
  let resting = 0
  gsap.ticker.add((_time, deltaMs) => {
    if (slider.isDragging && !wasDragging) (dragFrom = nearest(slider.target)), (forced = -1)
    if (!slider.isDragging && wasDragging && touchy.matches && dragFrom >= 0) {
      const moved = slider.target - points[dragFrom] // negative = towards the end
      const step = moved < -NUDGE ? 1 : moved > NUDGE ? -1 : 0
      if (step && nearest(slider.target) === dragFrom) forced = Math.min(stops - 1, Math.max(0, dragFrom + step))
    }
    wasDragging = slider.isDragging
    // Snap to the nearest point once nothing is moving the row: not mid-drag, nor while a swipe
    // (or its momentum) is still coming in
    let stop = nearest(slider.target)
    if (forced >= 0) {
      if (slider.isDragging || stop === forced) forced = -1
      else stop = forced
    }
    if (!slider.isDragging && performance.now() - lastSwipe > 120) {
      const gap = points[stop] - slider.target
      slider.target = Math.abs(gap) < 0.0005 ? points[stop] : slider.target + gap * (reduced ? 1 : 0.1)
      // A drag or swipe that has settled on its stop: a soft click (sound.ts; silent unless on)
      if (settling && slider.target === points[stop]) {
        settling = false
        dispatchEvent(new CustomEvent('qpn:click', {detail: 'secondary'}))
      }
    }
    if (slider.isDragging || performance.now() - lastSwipe < 120) settling = true
    slider.update()
    root.toggleAttribute('data-carousel-static', fits())
    render(stop)

    // Speed in slides per second (positive towards the end), smoothed
    const dt = Math.max(deltaMs, 1) / 1000
    const velocity = -(slider.current - last) / dt
    last = slider.current
    speed += (velocity - speed) * Math.min(1, dt * 8)
    const moving = Math.abs(velocity) > 0.0005 || Math.abs(speed) > 0.002
    // Keep sending a few frames after it stops, so followers see speed settle at 0
    resting = moving ? 0 : resting + 1
    if (resting > 3) return
    if (!moving) speed = 0

    const progress = slider.maxScroll ? Math.min(1, Math.max(0, slider.current / slider.maxScroll)) : 0
    root.dispatchEvent(new CustomEvent<CarouselUpdate>('carousel:update', {detail: {progress, speed}}))

    // Parallax: each image drifts by how far its slide is from the middle of the row
    if (!parallaxEls.length) return
    const box = track.getBoundingClientRect()
    const middle = box.left + box.width / 2
    const scale = 1 + (DRIFT * 2.2) / 100
    slides.forEach((slide, i) => {
      const el = parallaxEls[i]
      if (!el) return
      const rect = slide.getBoundingClientRect()
      const offset = Math.max(-1, Math.min(1, (rect.left + rect.width / 2 - middle) / box.width))
      el.style.transform = drifts(el) ? `translate3d(${offset * DRIFT * 0.4}%, 0, 0)` : `translate3d(${-offset * DRIFT}%, 0, 0) scale(${scale})`
    })
  })
  render(0)
  if (import.meta.env.DEV) Object.assign(root, {carousel: slider})

  const go = (direction: 'prev' | 'next') => {
    announce = true
    const to = Math.min(Math.max(position + (direction === 'next' ? 1 : -1), 0), stops - 1)
    slider.target = points[to]
  }
  prevButton?.addEventListener('click', () => prevButton.getAttribute('aria-disabled') !== 'true' && go('prev'))
  nextButton?.addEventListener('click', () => nextButton.getAttribute('aria-disabled') !== 'true' && go('next'))

  root.addEventListener('keydown', (event) => {
    if ((event.target as HTMLElement).closest('input, textarea, select')) return
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      go('next')
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      go('prev')
    }
  })

  // Tabbing into a slide brings it into view
  track.addEventListener('focusin', (event) => {
    const index = slides.findIndex((slide) => slide.contains(event.target as Node))
    if (index < 0) return
    slider.target = points[Math.min(index, stops - 1)]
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

export function initCarousels() {
  for (const root of document.querySelectorAll<HTMLElement>('[data-carousel]')) mount(root)
}
