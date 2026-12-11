// Island: the floating pill widens and grows upward into a card of links.
import gsap from 'gsap'
import type {MenuAnimations} from '../controller'

function shellOf(panel: HTMLElement) {
  return panel.closest<HTMLElement>('[data-island-shell]')!
}

export const island: MenuAnimations = {
  open(panel) {
    const shell = shellOf(panel)
    const from = shell.offsetWidth
    const to = Math.min(440, window.innerWidth - 32)
    const items = panel.querySelectorAll('[data-menu-item], [data-menu-fade]')
    return gsap
      .timeline()
      .fromTo(shell, {width: from}, {width: to, duration: 0.55, ease: 'power3.inOut'})
      .fromTo(panel, {height: 0}, {height: 'auto', duration: 0.6, ease: 'power3.inOut'}, '<0.05')
      .fromTo(items, {opacity: 0, y: 14}, {opacity: 1, y: 0, duration: 0.5, ease: 'power3.out', stagger: 0.04}, '-=0.3')
  },
  close(panel) {
    const shell = shellOf(panel)
    const items = panel.querySelectorAll('[data-menu-item], [data-menu-fade]')
    // Width to return to: the pill's natural width without the menu
    const pill = shell.querySelector<HTMLElement>('[data-island-bar]')
    const to = pill ? pill.scrollWidth : shell.offsetWidth
    return gsap
      .timeline()
      .to(items, {opacity: 0, duration: 0.2})
      .to(panel, {height: 0, duration: 0.5, ease: 'power3.inOut'})
      .to(shell, {width: to, duration: 0.45, ease: 'power3.inOut'}, '-=0.3')
      .set([shell, panel, items], {clearProps: 'width,height,opacity,transform'})
  },
}
