/*
  The key elements slideshow (ParkSlideshow.astro).

  - Clips play only while their slide is on screen, and never on their own for reduced-motion
    visitors. The pause button stops a clip until pressed again; with reduced motion it starts
    as a play button.
  - Desktop, motion allowed (transforms and opacity only, so it stays smooth):
    rising in, the image settles from a slight zoom; once the slide reaches the top, its name
    rises in and the corner card slides up; as the sheet then covers the slide, the image drifts
    up a little under a darkening veil and the name and card lift away.
*/
import {DESKTOP, gsap, motionOk} from '../../lib/motion'

export function initParkSlideshow() {
  const root = document.querySelector<HTMLElement>('[data-park-slideshow]')
  if (!root) return
  const elements = Array.from(root.querySelectorAll<HTMLElement>('[data-pss-element]'))

  // Clips
  for (const element of elements) {
    const video = element.querySelector<HTMLVideoElement>('[data-pss-video]')
    const button = element.querySelector<HTMLButtonElement>('[data-pss-pause]')
    if (!video || !button) continue
    const label = video.getAttribute('aria-label')?.replace('Looping clip: ', '') ?? ''
    let stopped = !motionOk
    let visible = false
    const sync = () => {
      button.setAttribute('aria-pressed', String(stopped))
      button.setAttribute('aria-label', `${stopped ? 'Play' : 'Pause'} clip: ${label}`)
      if (visible && !stopped) video.play().catch(() => {})
      else video.pause()
    }
    button.addEventListener('click', () => {
      stopped = !stopped
      sync()
    })
    new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        sync()
      },
      {threshold: 0.25},
    ).observe(video)
    sync()
  }

  if (!motionOk) return
  gsap.matchMedia().add(DESKTOP, () => {
    for (const element of elements) {
      const media = element.querySelector<HTMLElement>('[data-pss-media]')
      const dim = element.querySelector<HTMLElement>('[data-pss-dim]')
      const sheet = element.querySelector<HTMLElement>('[data-pss-sheet]')
      const foot = element.querySelector<HTMLElement>('[data-pss-foot]')
      const title = element.querySelector<HTMLElement>('[data-pss-title]')
      const corner = element.querySelector<HTMLElement>('[data-pss-corner]')
      if (!media || !dim || !sheet || !foot || !title || !corner) continue

      // Rising in
      gsap.fromTo(media, {scale: 1.1}, {scale: 1, ease: 'none', scrollTrigger: {trigger: element, start: 'top bottom', end: 'top top', scrub: true}})

      // Arrived: the name and the corner card come in (and go back out if you scroll back up)
      gsap
        .timeline({scrollTrigger: {trigger: element, start: 'top 35%', toggleActions: 'play none none reverse'}})
        .fromTo(title, {y: 40, opacity: 0}, {y: 0, opacity: 1, duration: 1.1, ease: 'expo.out'}, 0)
        .fromTo(corner, {y: 48, opacity: 0}, {y: 0, opacity: 1, duration: 1.1, ease: 'expo.out'}, 0.12)

      // Covered by the sheet
      gsap
        .timeline({scrollTrigger: {trigger: sheet, start: 'top bottom', end: 'top top', scrub: true}})
        .to(media, {yPercent: -5, ease: 'none'}, 0)
        .to(dim, {opacity: 0.45, ease: 'none'}, 0)
        .to(foot, {y: -80, opacity: 0, ease: 'none', duration: 0.45}, 0)
    }
  })
}
