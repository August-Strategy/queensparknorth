/*
  Shared menu behaviour for every variant: open/close state, focus, Escape,
  scroll lock (Lenis included), inert background and reduced motion. Each
  variant only supplies its animations (see ./variants).

  Markup contract:
    [data-menu-toggle]      buttons that open or close the menu (aria-controls="site-menu")
    #site-menu              the menu surface: role="dialog", aria-modal, hidden when closed
    [data-menu-close]       extra close buttons inside the menu
    [data-menu-inert]       page regions made inert while the menu is open
    [data-menu-backdrop]    optional click-to-close backdrop
*/
import gsap from 'gsap'
import {getLenis} from '../motion'
import type {PageScope} from '../lib/page'
import {pageAll, pageOne} from '../lib/page'

export type MenuAnimations = {
  /** Called once with the panel, for hover effects and the like. */
  setup?: (panel: HTMLElement) => void
  /** Returns a timeline that plays the menu in. */
  open: (panel: HTMLElement) => gsap.core.Timeline
  /** Returns a timeline that plays the menu out. */
  close: (panel: HTMLElement) => gsap.core.Timeline
}

const FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'

export function setupMenu(animations: MenuAnimations, page: PageScope) {
  const panel = document.getElementById('site-menu')
  if (!panel) return
  const toggles = pageAll<HTMLButtonElement>('[data-menu-toggle]')
  const backdrop = pageOne<HTMLElement>('[data-menu-backdrop]')
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  let isOpen = false
  let busy: gsap.core.Timeline | null = null
  let returnFocus: HTMLElement | null = null

  animations.setup?.(panel)

  function setToggles(open: boolean) {
    toggles.forEach((t) => {
      t.setAttribute('aria-expanded', String(open))
      const label = t.querySelector('[data-menu-label]')
      if (label) label.textContent = (open ? t.dataset.labelClose : t.dataset.labelOpen) ?? (open ? 'Close' : 'Menu')
    })
    document.documentElement.toggleAttribute('data-menu-open', open)
  }

  function lockPage(lock: boolean) {
    const lenis = getLenis()
    if (lock) lenis?.stop()
    else lenis?.start()
    document.documentElement.style.overflow = lock ? 'hidden' : ''
    pageAll<HTMLElement>('[data-menu-inert]').forEach((el) => {
      if (lock) el.setAttribute('inert', '')
      else el.removeAttribute('inert')
    })
    if (backdrop) {
      backdrop.style.pointerEvents = lock ? 'auto' : 'none'
      gsap.to(backdrop, {opacity: lock ? 1 : 0, duration: reduced ? 0.12 : 0.5, ease: 'power2.out'})
    }
  }

  function open(trigger?: HTMLElement | null) {
    if (isOpen) return
    isOpen = true
    returnFocus = trigger ?? (document.activeElement as HTMLElement)
    busy?.kill()
    panel!.hidden = false
    panel!.removeAttribute('inert')
    setToggles(true)
    lockPage(true)
    const tl = animations.open(panel!)
    if (reduced) {
      tl.progress(1)
      gsap.fromTo(panel, {opacity: 0}, {opacity: 1, duration: 0.12})
    }
    busy = tl
    // Move focus into the menu: the close control first, so screen readers announce how to leave
    window.setTimeout(() => {
      const target = panel!.querySelector<HTMLElement>('[data-menu-close]') ?? panel!.querySelector<HTMLElement>(FOCUSABLE)
      target?.focus({preventScroll: true})
    }, 30)
  }

  function close() {
    if (!isOpen) return
    isOpen = false
    busy?.kill()
    setToggles(false)
    const finish = () => {
      panel!.hidden = true
      panel!.setAttribute('inert', '')
      gsap.set(panel, {clearProps: 'opacity'})
      lockPage(false)
      returnFocus?.focus({preventScroll: true})
    }
    if (reduced) {
      busy = gsap.timeline({onComplete: finish}).to(panel, {opacity: 0, duration: 0.12})
    } else {
      busy = animations.close(panel!).eventCallback('onComplete', finish)
    }
  }

  toggles.forEach((t) => t.addEventListener('click', () => (isOpen ? close() : open(t))))
  panel.querySelectorAll('[data-menu-close]').forEach((b) => b.addEventListener('click', () => close()))
  backdrop?.addEventListener('click', () => close())

  // Links inside the menu close it (matters for same-page #anchors)
  panel.addEventListener('click', (event) => {
    if ((event.target as HTMLElement).closest('a[href]')) close()
  })

  // Leaving the page with the menu open (a link in it was clicked): stop its
  // animation. The next page arrives with its own closed menu; the transition
  // starts smooth scrolling again once it's shown.
  page.onLeave(() => busy?.kill())

  document.addEventListener('keydown', (event) => {
    if (!isOpen) return
    if (event.key === 'Escape') {
      event.preventDefault()
      close()
      return
    }
    if (event.key === 'Tab') {
      // Keep focus inside the menu (and its toggle, for menus like Island)
      const scope = panel.closest('[data-menu-scope]') ?? panel
      const items = [...scope.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null)
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
  }, {signal: page.signal})
}
