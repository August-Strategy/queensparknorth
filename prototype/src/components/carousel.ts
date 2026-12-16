// Previous / next move the row by one card; the buttons dim at either end.
// With a mouse, the row can also be dragged: it follows the pointer, then settles on the
// nearest card (leaning towards the direction of the throw). Touch keeps native swiping.
export function initCarousels() {
  for (const carousel of document.querySelectorAll<HTMLElement>('[data-carousel]')) {
    const track = carousel.querySelector<HTMLElement>('[data-carousel-track]')!
    const prev = carousel.querySelector<HTMLButtonElement>('[data-carousel-prev]')!
    const next = carousel.querySelector<HTMLButtonElement>('[data-carousel-next]')!
    const step = () => {
      const first = track.children[0] as HTMLElement | undefined
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0
      return first ? first.offsetWidth + gap : track.clientWidth
    }
    const update = () => {
      prev.disabled = track.scrollLeft <= 2
      next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2
    }
    prev.addEventListener('click', () => track.scrollBy({left: -step(), behavior: 'smooth'}))
    next.addEventListener('click', () => track.scrollBy({left: step(), behavior: 'smooth'}))
    track.addEventListener('scroll', update, {passive: true})
    addEventListener('resize', update)
    update()
    enableDrag(track, step)
  }
}

function enableDrag(track: HTMLElement, step: () => number) {
  let startX = 0
  let startScroll = 0
  let lastX = 0
  let lastT = 0
  let velocity = 0
  let dragging = false
  let moved = false

  track.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return
    dragging = true
    moved = false
    startX = lastX = event.clientX
    lastT = performance.now()
    startScroll = track.scrollLeft
    velocity = 0
  })

  addEventListener('pointermove', (event) => {
    if (!dragging) return
    const dx = event.clientX - startX
    if (!moved && Math.abs(dx) < 4) return
    if (!moved) {
      moved = true
      track.dataset.dragging = ''
      track.setPointerCapture(event.pointerId)
    }
    const now = performance.now()
    velocity = (event.clientX - lastX) / Math.max(1, now - lastT)
    lastX = event.clientX
    lastT = now
    track.scrollLeft = startScroll - dx
  })

  const release = () => {
    if (!dragging) return
    dragging = false
    if (!moved) return
    // Settle on a card: the nearest one, or the next one along if the drag was thrown
    const size = step()
    const position = track.scrollLeft / size
    const index = Math.abs(velocity) > 0.3 ? (velocity < 0 ? Math.ceil(position) : Math.floor(position)) : Math.round(position)
    track.scrollTo({left: index * size, behavior: 'smooth'})
    // Snapping comes back once the smooth scroll has landed (scrollend doesn't fire if it
    // was already in place, hence the timer)
    setTimeout(() => delete track.dataset.dragging, 600)
  }
  addEventListener('pointerup', release)
  addEventListener('pointercancel', release)

  // A drag is not a click: stop links and buttons inside from firing after one
  track.addEventListener('click', (event) => {
    if (!moved) return
    event.preventDefault()
    event.stopPropagation()
    moved = false
  }, true)
  // Native image dragging would steal the gesture
  track.addEventListener('dragstart', (event) => event.preventDefault())
}
