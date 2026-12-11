// Full-screen heroes (Video, Image trail) open the page under the header. When one
// is the first module it carries data-header-over="light" (white header, for
// video) or "clear" (normal colours, no background). This copies that onto the
// header while the hero is behind it, and drops it once the page scrolls past,
// so the header is solid again over the rest of the page.
// Without JavaScript the header simply stays solid.
import type {PageScope} from '../lib/page'
import {pageOne} from '../lib/page'

export function initHeaderOverlay(page: PageScope) {
  const header = pageOne<HTMLElement>('[data-site-header]')
  const hero = pageOne<HTMLElement>('main > [data-header-over]:first-child')
  if (!header || !hero) return
  const mode = hero.dataset.headerOver ?? 'clear'
  const update = () => {
    const over = hero.getBoundingClientRect().bottom > header.offsetHeight
    if (over) header.dataset.over = mode
    else delete header.dataset.over
  }
  update()
  addEventListener('scroll', update, {passive: true, signal: page.signal})
  addEventListener('resize', update, {signal: page.signal})
}
