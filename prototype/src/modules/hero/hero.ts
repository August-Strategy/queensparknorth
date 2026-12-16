// Load sequence: the three words rise into one line in the middle of the screen, hold a beat,
// then part to their corners while the render settles and the card draws in.
// On scroll the render drifts a little slower than the page.
import {drawIn} from '../../motion/effects'
import {gsap, motionOk} from '../../lib/motion'

export function initHero() {
  const hero = document.querySelector<HTMLElement>('[data-hero]')
  if (!hero || !motionOk) return

  const words = Array.from(hero.querySelectorAll<HTMLElement>('[data-hero-word]'))
  const inners = hero.querySelectorAll('[data-hero-word-inner]')
  const media = hero.querySelector<HTMLElement>('[data-hero-media]')
  const card = hero.querySelector<HTMLElement>('[data-hero-card]')
  const rules = hero.querySelectorAll('[data-hero-rule]')
  const icons = hero.querySelectorAll('[data-hero-card] svg')

  // Where each word starts: together on one centred line, a space apart, a little smaller
  const GATHERED_SCALE = 0.62
  const gathered = () => {
    const box = hero.getBoundingClientRect()
    const rects = words.map((w) => w.getBoundingClientRect())
    const space = parseFloat(getComputedStyle(words[0]).fontSize) * 0.26 * GATHERED_SCALE
    const total = rects.reduce((sum, r) => sum + r.width * GATHERED_SCALE, 0) + space * (rects.length - 1)
    let x = box.left + (box.width - total) / 2
    return rects.map((r) => {
      const offset = {x: x - r.left, y: box.top + box.height / 2 - (r.height * GATHERED_SCALE) / 2 - r.top}
      x += r.width * GATHERED_SCALE + space
      return offset
    })
  }

  const starts = gathered()
  const tl = gsap.timeline({defaults: {ease: 'expo.out'}})
  tl.set(words, {x: (i) => starts[i].x, y: (i) => starts[i].y, scale: GATHERED_SCALE, transformOrigin: '0 0'})
    .fromTo(media, {scale: 1.12, filter: 'brightness(0.7)'}, {scale: 1.04, filter: 'brightness(1)', duration: 2.6, ease: 'power2.out'}, 0)
    .fromTo(inners, {yPercent: 110}, {yPercent: 0, duration: 1.1, stagger: 0.09}, 0.15)
    .to(words, {x: 0, y: 0, scale: 1, duration: 1.5, ease: 'expo.inOut', stagger: 0.06}, 1.45)
    .fromTo(card, {clipPath: 'inset(100% 0 0 0)'}, {clipPath: 'inset(0% 0 0 0)', duration: 1.2, ease: 'expo.inOut'}, 2.2)
  // Each rule and arrow in the card draws on in turn
  rules.forEach((rule, i) => tl.add(drawIn(rule, {duration: 1}), 2.7 + i * 0.1))
  icons.forEach((icon, i) => tl.add(drawIn(icon, {duration: 0.8}), 2.9 + i * 0.1))

  // A slow drift on scroll once the intro is done
  tl.add(() => {
    gsap.to(media, {yPercent: 12, ease: 'none', scrollTrigger: {trigger: hero, start: 'top top', end: 'bottom top', scrub: true}})
  })
}
