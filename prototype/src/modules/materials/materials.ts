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
