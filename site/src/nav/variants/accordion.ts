// Accordion: numbered rows slide in; rows with sub-links open and close in place.
import gsap from 'gsap'
import type {MenuAnimations} from '../controller'

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const accordion: MenuAnimations = {
  setup(panel) {
    panel.querySelectorAll<HTMLButtonElement>('[data-accordion-toggle]').forEach((button) => {
      const body = document.getElementById(button.getAttribute('aria-controls') ?? '')
      if (!body) return
      gsap.set(body, {height: 0})
      button.addEventListener('click', () => {
        const opening = button.getAttribute('aria-expanded') !== 'true'
        // Close the others so only one section is open at a time
        panel.querySelectorAll<HTMLButtonElement>('[data-accordion-toggle][aria-expanded="true"]').forEach((other) => {
          if (other === button) return
          other.setAttribute('aria-expanded', 'false')
          const otherBody = document.getElementById(other.getAttribute('aria-controls') ?? '')
          if (otherBody) gsap.to(otherBody, {height: 0, duration: reduced() ? 0 : 0.45, ease: 'power3.inOut', onComplete: () => (otherBody.hidden = true)})
        })
        button.setAttribute('aria-expanded', String(opening))
        if (opening) body.hidden = false
        gsap.to(body, {
          height: opening ? 'auto' : 0,
          duration: reduced() ? 0 : 0.5,
          ease: 'power3.inOut',
          onComplete: () => {
            if (!opening) body.hidden = true
          },
        })
      })
    })
  },
  open(panel) {
    const rows = panel.querySelectorAll('[data-menu-item]')
    const fades = panel.querySelectorAll('[data-menu-fade]')
    return gsap
      .timeline()
      .fromTo(panel, {clipPath: 'inset(0 0 100% 0)'}, {clipPath: 'inset(0 0 0% 0)', duration: 0.7, ease: 'power3.inOut'})
      .fromTo(rows, {opacity: 0, y: 40}, {opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.07}, '-=0.35')
      .fromTo(fades, {opacity: 0}, {opacity: 1, duration: 0.5}, '-=0.4')
  },
  close(panel) {
    return gsap
      .timeline()
      .to(panel.querySelectorAll('[data-menu-item], [data-menu-fade]'), {opacity: 0, duration: 0.25})
      .to(panel, {clipPath: 'inset(0 0 100% 0)', duration: 0.6, ease: 'power3.inOut'})
      .set(panel.querySelectorAll('[data-menu-item], [data-menu-fade]'), {clearProps: 'opacity,transform'})
      .set(panel, {clearProps: 'clipPath'})
  },
}
