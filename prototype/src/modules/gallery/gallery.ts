// The Key elements row drifts left as the section passes, by exactly the width it overflows.
import {DESKTOP, gsap, motionOk} from '../../lib/motion'

export function initGallery() {
  if (!motionOk) return
  for (const section of document.querySelectorAll<HTMLElement>('[data-gallery]')) {
    const track = section.querySelector<HTMLElement>('[data-gallery-track]')
    if (!track) continue
    gsap.matchMedia().add(DESKTOP, () => {
      gsap.to(track, {
        x: () => Math.min(0, innerWidth - track.scrollWidth - 32),
        ease: 'none',
        scrollTrigger: {trigger: section, start: 'top 70%', end: 'bottom 20%', scrub: true, invalidateOnRefresh: true},
      })
    })
  }
}
