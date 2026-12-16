// Shows the name + nav once the hero has left the screen, hides them again on the way back,
// switches their colour over dark sections and marks the nav item for the section in view.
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

  // Comes in a little before the hero has fully left, as the next section arrives
  ScrollTrigger.create({trigger: hero, start: 'bottom 25%', onEnter: show, onLeaveBack: hide})

  // Colour over dark sections, and the current nav item
  const links = header.querySelectorAll<HTMLElement>('[data-nav-link]')
  for (const section of document.querySelectorAll<HTMLElement>('section[data-theme]')) {
    ScrollTrigger.create({
      trigger: section,
      start: 'top 40px',
      end: 'bottom 40px',
      onToggle: ({isActive}) => {
        if (!isActive) return
        header.dataset.theme = section.dataset.theme
        header.style.setProperty('--header-bg', getComputedStyle(section).backgroundColor)
        for (const link of links) {
          link.setAttribute('aria-current', String(link.dataset.navLink === section.dataset.navKey))
        }
      },
    })
  }
}
