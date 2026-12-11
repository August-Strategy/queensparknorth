// Curtain: strips drop from the top in a stepped wave, then the links rise in.
import gsap from 'gsap'
import type {MenuAnimations} from '../controller'

export const curtain: MenuAnimations = {
  open(panel) {
    const strips = panel.querySelectorAll('[data-curtain-strip]')
    const items = panel.querySelectorAll('[data-menu-item]')
    const fades = panel.querySelectorAll('[data-menu-fade]')
    return gsap
      .timeline()
      .set(strips, {scaleY: 0, transformOrigin: 'top'})
      .set(items, {yPercent: 135})
      .set(fades, {opacity: 0, y: 12})
      .to(strips, {scaleY: 1, duration: 0.7, ease: 'power3.inOut', stagger: {each: 0.045, from: 'center'}})
      .to(items, {yPercent: 0, duration: 0.8, ease: 'power4.out', stagger: 0.06}, '-=0.25')
      .to(fades, {opacity: 1, y: 0, duration: 0.6, ease: 'power2.out', stagger: 0.05}, '-=0.5')
  },
  close(panel) {
    const strips = panel.querySelectorAll('[data-curtain-strip]')
    const content = panel.querySelectorAll('[data-menu-item], [data-menu-fade]')
    return gsap
      .timeline()
      .to(content, {opacity: 0, y: -10, duration: 0.25, ease: 'power2.in'})
      .set(strips, {transformOrigin: 'bottom'})
      .to(strips, {scaleY: 0, duration: 0.6, ease: 'power3.inOut', stagger: {each: 0.04, from: 'edges'}}, '-=0.05')
      .set(content, {clearProps: 'opacity,transform'})
  },
}
