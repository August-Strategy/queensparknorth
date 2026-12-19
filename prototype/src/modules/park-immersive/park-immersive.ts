/*
  The key elements, immersive (ParkImmersive.astro). Desktop with motion only:
  - the image settles from a slight zoom as it rises in;
  - as the copy comes up, the image grows a little, its blurred copy fades in over it and a dark
    veil rises, while the name and progress line fade away (transforms and opacity only);
  - a gentle snap: when scrolling stops with an element's top (or its copy's top) a third of a
    screen below the top, or just past it, the page settles onto it: the image whole, as is, then
    the copy filling the screen.
  Video thumbnails play while on screen (any size), never on their own with reduced motion.
*/
import {DESKTOP, gsap, lenis, motionOk, scrollTo, ScrollTrigger} from '../../lib/motion'

export function initParkImmersive() {
  const root = document.querySelector<HTMLElement>('[data-park-immersive]')
  if (!root) return
  const elements = Array.from(root.querySelectorAll<HTMLElement>('[data-pim-element]'))

  // Video thumbnails: play only while on screen, never on their own with reduced motion
  for (const element of elements) {
    const video = element.querySelector<HTMLVideoElement>('[data-pim-video]')
    const button = element.querySelector<HTMLButtonElement>('[data-pim-pause]')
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
  const snaps = Array.from(root.querySelectorAll<HTMLElement>('[data-pim-snap]'))

  gsap.matchMedia().add(DESKTOP, () => {
    delete root.dataset.pimStatic
    for (const element of elements) {
      const media = element.querySelector<HTMLElement>('[data-pim-media]')
      const blur = element.querySelector<HTMLElement>('[data-pim-blur]')
      const veil = element.querySelector<HTMLElement>('[data-pim-veil]')
      const copy = element.querySelector<HTMLElement>('[data-pim-copy]')
      const feet = element.querySelectorAll<HTMLElement>('[data-pim-foot]')
      if (!media || !blur || !veil || !copy) continue

      gsap.fromTo(media, {scale: 1.08}, {scale: 1, ease: 'none', scrollTrigger: {trigger: element, start: 'top bottom', end: 'top top', scrub: true}})
      gsap
        .timeline({scrollTrigger: {trigger: copy, start: 'top bottom', end: 'top 35%', scrub: true}})
        .to(media, {scale: 1.12, ease: 'none'}, 0)
        .to(blur, {opacity: 1, ease: 'none'}, 0)
        .to(veil, {opacity: 0.5, ease: 'none'}, 0)
      // The name and progress line leave before the copy reaches them
      gsap.to(feet, {opacity: 0, y: -40, ease: 'none', scrollTrigger: {trigger: copy, start: 'top bottom', end: 'top 80%', scrub: true}})
    }

    // The snap
    let timer = 0
    let snapping = false
    const settle = () => {
      if (snapping) return
      const near = snaps.find((point) => {
        const top = point.getBoundingClientRect().top
        return (top > 2 && top < innerHeight * 0.33) || (top < -2 && top > -innerHeight * 0.12)
      })
      if (!near) return
      snapping = true
      lenis?.scrollTo(near, {duration: 0.9, onComplete: () => (snapping = false), force: true})
      if (!lenis) {
        scrollTo(near)
        snapping = false
      }
      setTimeout(() => (snapping = false), 1200)
    }
    const onScroll = () => {
      clearTimeout(timer)
      timer = window.setTimeout(settle, 160)
    }
    lenis?.on('scroll', onScroll)
    if (!lenis) addEventListener('scroll', onScroll, {passive: true})

    // The other look of this section may have been showing when the triggers were measured
    const onVariant = () => ScrollTrigger.refresh()
    addEventListener('qpn:variant', onVariant)

    return () => {
      clearTimeout(timer)
      lenis?.off('scroll', onScroll)
      removeEventListener('scroll', onScroll)
      removeEventListener('qpn:variant', onVariant)
      root.dataset.pimStatic = ''
    }
  })
}
