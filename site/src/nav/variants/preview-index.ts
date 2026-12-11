// Preview Index: the panel wipes down, big links rise in, and hovering a link
// shows its page image beside the cursor while the other links fade.
import gsap from 'gsap'
import type {MenuAnimations} from '../controller'

export const previewIndex: MenuAnimations = {
  setup(panel) {
    const preview = panel.querySelector<HTMLElement>('[data-menu-preview]')
    const links = [...panel.querySelectorAll<HTMLElement>('[data-menu-preview-link]')]
    if (!preview || !links.length || !window.matchMedia('(hover: hover) and (min-width: 768px)').matches) return
    // The hover image follows the cursor: skip it for reduced motion
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const images = [...preview.querySelectorAll<HTMLElement>('[data-menu-preview-image]')]
    const moveX = gsap.quickTo(preview, 'x', {duration: 0.5, ease: 'power3.out'})
    const moveY = gsap.quickTo(preview, 'y', {duration: 0.5, ease: 'power3.out'})
    gsap.set(preview, {xPercent: -10, yPercent: -50, scale: 0.9, opacity: 0})

    panel.addEventListener('pointermove', (event) => {
      moveX(event.clientX + 32)
      moveY(event.clientY)
    })

    links.forEach((link) => {
      link.addEventListener('pointerenter', () => {
        const key = link.dataset.menuPreviewLink
        images.forEach((img) => gsap.set(img, {opacity: img.dataset.menuPreviewImage === key ? 1 : 0}))
        links.forEach((other) => gsap.to(other, {opacity: other === link ? 1 : 0.25, duration: 0.3}))
        gsap.to(preview, {opacity: images.some((img) => img.dataset.menuPreviewImage === key) ? 1 : 0, scale: 1, duration: 0.35, ease: 'power3.out'})
      })
      link.addEventListener('pointerleave', () => {
        links.forEach((other) => gsap.to(other, {opacity: 1, duration: 0.3}))
        gsap.to(preview, {opacity: 0, scale: 0.9, duration: 0.3})
      })
    })
  },
  open(panel) {
    const items = panel.querySelectorAll('[data-menu-item]')
    const fades = panel.querySelectorAll('[data-menu-fade]')
    return gsap
      .timeline()
      .fromTo(panel, {clipPath: 'inset(0 0 100% 0)'}, {clipPath: 'inset(0 0 0% 0)', duration: 0.75, ease: 'power3.inOut'})
      .fromTo(items, {yPercent: 135}, {yPercent: 0, duration: 0.9, ease: 'power4.out', stagger: 0.06}, '-=0.3')
      .fromTo(fades, {opacity: 0}, {opacity: 1, duration: 0.6, stagger: 0.05}, '-=0.6')
  },
  close(panel) {
    const items = panel.querySelectorAll('[data-menu-item]')
    return gsap
      .timeline()
      .to(items, {yPercent: -135, duration: 0.4, ease: 'power3.in', stagger: 0.03})
      .to(panel, {clipPath: 'inset(100% 0 0% 0)', duration: 0.6, ease: 'power3.inOut'}, '-=0.15')
      .set([panel, items], {clearProps: 'clipPath,transform,opacity'})
  },
}
