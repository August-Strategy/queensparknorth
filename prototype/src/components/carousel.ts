// Previous / next move the row by one card; the buttons dim at either end.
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
  }
}
