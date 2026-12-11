// Loads only the animations for the menu style this page uses, and sets the
// menu up on every page (the header is swapped with the page on navigation).
import {setupMenu, type MenuAnimations} from './controller'
import {initHeaderOverlay} from './header-overlay'
import {onEveryPage, type PageScope, pageOne} from '../lib/page'

const loaders: Record<string, () => Promise<MenuAnimations>> = {
  curtain: () => import('./variants/curtain').then((m) => m.curtain),
  previewIndex: () => import('./variants/preview-index').then((m) => m.previewIndex),
  accordion: () => import('./variants/accordion').then((m) => m.accordion),
  island: () => import('./variants/island').then((m) => m.island),
}

export async function initMenu(page: PageScope) {
  const style = pageOne<HTMLElement>('[data-menu-style]')?.dataset.menuStyle
  const load = style ? loaders[style] : undefined
  if (!load) return
  const animations = await load()
  // Loaded after an await: add to the page's GSAP context so it's undone on leaving
  if (!page.signal.aborted) page.gsap.add(() => setupMenu(animations, page))
}

onEveryPage((page) => {
  initMenu(page)
  initHeaderOverlay(page)
})
