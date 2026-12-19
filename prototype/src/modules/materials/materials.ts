// The material cards slide in as they arrive: from lg up the top row from the left and the bottom
// row from the right (the second card of a row a beat after the first); below lg they alternate.
// Once only. Without motion the cards are simply there.
import {DESKTOP, gsap, motionOk} from '../../lib/motion'

export function initMaterialCards() {
  if (!motionOk) return
  const cards = gsap.utils.toArray<HTMLElement>('[data-material-card]')
  if (!cards.length) return
  gsap.matchMedia().add({desktop: DESKTOP, mobile: `not all and ${DESKTOP}`}, (context) => {
    const desktop = !!context.conditions?.desktop
    cards.forEach((card, i) => {
      const from = desktop ? card.dataset.fromDesktop : card.dataset.fromMobile
      gsap.fromTo(
        card,
        {opacity: 0, x: from === 'right' ? 96 : -96},
        {
          opacity: 1,
          x: 0,
          duration: 1.3,
          ease: 'expo.out',
          delay: desktop ? (i % 2) * 0.14 : 0,
          scrollTrigger: {trigger: card, start: 'top 90%', once: true},
        },
      )
    })
  })
}

// From lg up, a slow drift with the scroll: the top row moves right and the bottom row left, both
// toward the centre, DRIFT px either side of where they sit, so they're in place as the section
// is centred in the window. The scrub lags behind the scroll for a little inertia. It moves the
// card's inner frame, so it never fights the slide-in on the card itself; the 3D views are drawn
// into each card's own canvas, so they move with it. Off below lg and without motion.
const DRIFT = 48
const INERTIA = 1.1

export function initMaterialDrift() {
  if (!motionOk) return
  const section = document.querySelector<HTMLElement>('[data-material-stage]')
  const frames = gsap.utils.toArray<HTMLElement>('[data-material-drift]')
  if (!section || !frames.length) return
  gsap.matchMedia().add(DESKTOP, () => {
    frames.forEach((frame, i) => {
      const toward = i < 2 ? 1 : -1
      gsap.fromTo(
        frame,
        {x: -toward * DRIFT},
        {x: toward * DRIFT, ease: 'none', scrollTrigger: {trigger: section, start: 'top bottom', end: 'bottom top', scrub: INERTIA}},
      )
    })
  })
}
