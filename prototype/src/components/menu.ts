// The phone and tablet menu (Header.astro, under lg where the rail nav is hidden): a button at the
// right of the name bar opens a panel from the right with the five sections. While it is open the
// page stays still (Lenis stopped, body locked), focus stays inside it, and Escape, the close
// button, a tap on the dimmed page or a tap on a section closes it; a section then scrolls into
// view. A twig click plays on open and close (sound.ts; silent unless sound is on).
import {lenis, motionOk, scrollTo} from '../lib/motion'

export function initMenu() {
  const button = document.querySelector<HTMLButtonElement>('[data-menu-button]')
  const root = document.querySelector<HTMLElement>('[data-site-menu]')
  const panel = root?.querySelector<HTMLElement>('[data-menu-panel]')
  const closeButton = root?.querySelector<HTMLButtonElement>('[data-menu-close]')
  if (!button || !root || !panel || !closeButton) return

  let open = false
  let hideTimer = 0
  const focusables = () => Array.from(panel.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'))

  function set(value: boolean, restoreFocus = true) {
    if (value === open) return
    open = value
    button!.setAttribute('aria-expanded', String(open))
    dispatchEvent(new CustomEvent('qpn:click', {detail: 'secondary'}))
    clearTimeout(hideTimer)
    if (open) {
      root!.hidden = false
      document.documentElement.dataset.menu = 'open'
      lenis?.stop()
      document.body.style.overflow = 'hidden'
      // one frame in the closed state first, so the panel slides (or fades) in
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          root!.dataset.state = 'open'
          closeButton!.focus({preventScroll: true})
        }),
      )
    } else {
      root!.dataset.state = 'closed'
      delete document.documentElement.dataset.menu
      document.body.style.overflow = ''
      lenis?.start()
      hideTimer = window.setTimeout(() => (root!.hidden = true), motionOk ? 450 : 200)
      if (restoreFocus) button!.focus({preventScroll: true})
    }
  }

  button.addEventListener('click', () => set(!open))
  closeButton.addEventListener('click', () => set(false))
  root.querySelector('[data-menu-scrim]')?.addEventListener('click', () => set(false))
  // No page scrolling behind it on touch screens
  root.querySelector('[data-menu-scrim]')?.addEventListener('touchmove', (event) => event.preventDefault(), {passive: false})

  root.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      set(false)
    } else if (event.key === 'Tab') {
      const list = focusables()
      const first = list[0]
      const last = list[list.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
  })

  // A section: close, then scroll to it (the page has to be moving again first)
  panel.addEventListener('click', (event) => {
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]')
    if (!link) return
    event.preventDefault()
    event.stopPropagation()
    const target = document.querySelector<HTMLElement>(link.getAttribute('href')!)
    set(false, false)
    if (target) requestAnimationFrame(() => scrollTo(target))
  })

  // Wider than the menu is for: the rail nav takes over
  matchMedia('(min-width: 1024px)').addEventListener('change', (event) => {
    if (event.matches) set(false, false)
  })
}
