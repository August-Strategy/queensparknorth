// The name + nav ride in on top of the second section as it scrolls up over the hero, then
// stay pinned to the top for the rest of the page. They switch colour over dark sections and
// mark the nav item for the section in view. The name bar switches with the section under it;
// each nav item (and each dotted connector) switches on its own, the moment a dark area
// (section[data-theme="dark"], or anything marked data-nav-tone="dark") passes under it.
import {gsap, motionOk, ScrollTrigger} from '../lib/motion'

export function initHeader() {
  const header = document.querySelector<HTMLElement>('[data-header]')
  const hero = document.querySelector<HTMLElement>('[data-hero]')
  if (!header || !hero) return

  const band = header.querySelector('[data-header-band]')
  const words = header.querySelectorAll('[data-header-word]')
  const dots = header.querySelectorAll('[data-header-dot]')
  const labels = header.querySelectorAll('[data-header-label]')
  const connectors = header.querySelectorAll('[data-header-connector]')

  const setVisible = (visible: boolean) => {
    header.dataset.state = visible ? 'shown' : 'hidden'
    header.inert = !visible
  }

  // The band fades in, the name's words slide in from the left as they fade up, one after
  // another; the dots appear and the dotted connectors draw down between them. Every tween
  // sets its start state when the timeline is built, so nothing shows before it plays.
  const intro = gsap
    .timeline({paused: true, onReverseComplete: () => setVisible(false)})
    .fromTo(band, {opacity: 0}, {opacity: 1, duration: 0.5, ease: 'power1.out'}, 0)
    .fromTo(words, {opacity: 0, x: -24}, {opacity: 1, x: 0, duration: 1, ease: 'power3.out', stagger: 0.1}, 0.05)
    .fromTo(dots, {scale: 0}, {scale: 1, duration: 0.6, ease: 'expo.out', stagger: 0.12}, 0.15)
    .fromTo(labels, {opacity: 0, x: -8}, {opacity: 1, x: 0, duration: 0.6, ease: 'power2.out', stagger: 0.12}, 0.2)
    .fromTo(connectors, {clipPath: 'inset(0 0 100% 0)'}, {clipPath: 'inset(0 0 0% 0)', duration: 0.6, ease: 'power2.inOut', stagger: 0.12}, 0.3)

  const show = () => {
    setVisible(true)
    if (motionOk) intro.timeScale(1).play()
    else intro.progress(1)
  }
  const hide = () => {
    if (motionOk) intro.timeScale(1.6).reverse()
    else setVisible(false)
  }

  // Attached to the top of the second section until it reaches the top of the screen; at the
  // end of the page it rides up with the footer's top edge, so it never sits over the footer, and
  // keeps a gap of clear space above it (64px, 48px on phones; on the 8px grid)
  const footerGap = () => (window.innerWidth >= 1024 ? 64 : 48)
  const footer = document.querySelector<HTMLElement>('[data-footer]')
  // The nav hangs below the name bar at --sticky-top (absolute), so measure down to its foot
  const nav = header.querySelector<HTMLElement>('[data-header-nav]')
  const depth = () => Math.max(header.offsetHeight, nav?.offsetParent ? nav.offsetTop + nav.offsetHeight : 0)
  const follow = () => {
    let y = Math.max(0, hero.getBoundingClientRect().bottom)
    if (footer) y = Math.min(y, footer.getBoundingClientRect().top - depth() - footerGap())
    gsap.set(header, {y})
    tone(y)
  }

  // Per-item colour: where each rail item sits on the page, against the dark areas' extents.
  // Both are measured once per layout (ScrollTrigger refresh), so each frame is only arithmetic.
  const items = nav ? Array.from(nav.querySelectorAll<HTMLElement>('li')) : []
  let middles: number[] = []
  let dark: [number, number][] = []
  const measure = () => {
    const navTop = nav ? nav.offsetTop : 0
    middles = items.map((item) => navTop + item.offsetTop + item.offsetHeight / 2)
    dark = Array.from(document.querySelectorAll<HTMLElement>('section[data-theme="dark"], footer[data-theme="dark"], [data-nav-tone="dark"]')).map((el) => {
      const box = el.getBoundingClientRect()
      return [box.top + scrollY, box.bottom + scrollY]
    })
  }
  function tone(headerY: number) {
    if (!middles.length) return
    items.forEach((item, i) => {
      const at = scrollY + headerY + middles[i]
      const value = dark.some(([top, bottom]) => at >= top && at < bottom) ? 'dark' : 'light'
      if (item.dataset.tone !== value) item.dataset.tone = value
    })
  }
  ScrollTrigger.addEventListener('refresh', measure)
  measure()
  follow()
  gsap.ticker.add(follow)
  // Appears once the second section's top edge reaches the middle of the screen
  ScrollTrigger.create({trigger: hero, start: 'bottom 50%', onEnter: show, onLeaveBack: hide})

  // Colour over dark sections, and the current nav item
  const links = header.querySelectorAll<HTMLElement>('[data-nav-link]')
  // (The hero is left out: over it, the bar belongs to the section it rides on.)
  const sections = Array.from(document.querySelectorAll<HTMLElement>('section[data-theme]')).filter((s) => s !== hero)
  if (sections[0]) header.style.setProperty('--header-bg', getComputedStyle(sections[0]).backgroundColor)
  for (const section of sections) {
    ScrollTrigger.create({
      trigger: section,
      start: 'top 40px',
      end: 'bottom 40px',
      onToggle: ({isActive}) => {
        if (!isActive) return
        header.dataset.theme = section.dataset.theme
        header.style.setProperty('--header-bg', getComputedStyle(section).backgroundColor)
      },
    })
    // The current nav item follows the section across the middle of the screen, so a nav jump
    // (which lands a section's top under the bar, below the 40px line) lights its own item
    ScrollTrigger.create({
      trigger: section,
      start: 'top 50%',
      end: 'bottom 50%',
      onToggle: ({isActive}) => {
        if (!isActive) return
        for (const link of links) {
          link.setAttribute('aria-current', String(link.dataset.navLink === section.dataset.navKey))
        }
      },
    })
  }
}
