// Shaped by Toronto, live on desktop with motion: the stage pins (CSS sticky inside a tall
// track) and scroll steps through the topics one at a time. Scrolling down, the next render
// rises over the last like a curtain, bottom to top; scrolling back up, the current render
// lifts away upward, uncovering the previous one. Clicking a topic scrolls to its step.
import {DESKTOP, gsap, motionOk, ScrollTrigger, scrollTo} from '../../lib/motion'

/** Scroll each topic holds, as a share of the screen height */
const STEP = 0.7
const CURTAIN = {duration: 1, ease: 'expo.inOut'}
const SHUT_BELOW = 'inset(100% 0% 0% 0%)' // rolled down, hidden
const OPEN = 'inset(0% 0% 0% 0%)'
const SHUT_ABOVE = 'inset(0% 0% 100% 0%)' // lifted up, hidden

export function initChanges() {
  const section = document.querySelector<HTMLElement>('[data-changes]')
  if (!section || !motionOk) return
  const track = section.querySelector<HTMLElement>('[data-changes-track]')!
  const rows = Array.from(section.querySelectorAll<HTMLElement>('[data-changes-row]'))
  const topics = Array.from(section.querySelectorAll<HTMLButtonElement>('[data-changes-topic]'))
  const images = Array.from(section.querySelectorAll<HTMLElement>('[data-changes-image]'))
  const pictures = images.map((image) => image.querySelector('img')!)
  const caption = section.querySelector<HTMLElement>('[data-changes-caption]')!
  const captions = Array.from(section.querySelectorAll('figcaption')).map((f) => f.textContent ?? '')
  const n = rows.length

  gsap.matchMedia().add(DESKTOP, () => {
    let active = 0
    let layer = n // z-index for the next image to come in on top
    section.dataset.live = ''
    track.style.height = `calc(100svh + ${(n - 1) * STEP * 100}svh)`
    gsap.set(images, {visibility: 'visible', clipPath: (i: number) => (i === 0 ? OPEN : SHUT_BELOW), zIndex: (i: number) => n - i})

    const setActive = (index: number) => {
      if (index === active) return
      const previous = active
      const forward = index > previous
      active = index
      rows.forEach((row, i) => row.toggleAttribute('data-active', i === index))
      topics.forEach((topic, i) => topic.setAttribute('aria-expanded', String(i === index)))
      caption.textContent = captions[index]

      // A render caught mid-move carries on from where it is, so fast scrolling never flashes
      const moving = images.map((image) => gsap.isTweening(image))
      gsap.killTweensOf([...images, ...pictures])
      layer += 1
      if (forward) {
        // The new render rises over everything, bottom to top; its picture settles as it comes
        gsap.set(images[index], {zIndex: layer})
        if (!moving[index]) gsap.set(images[index], {clipPath: SHUT_BELOW})
        gsap.to(images[index], {clipPath: OPEN, ...CURTAIN, onComplete: hideOthers})
        gsap.fromTo(pictures[index], {yPercent: 12, scale: 1.06}, {yPercent: 0, scale: 1, ...CURTAIN, duration: 1.3})
      } else {
        // The current render lifts away upward, uncovering the one beneath
        images.forEach((image, i) => i !== index && i !== previous && gsap.set(image, {clipPath: SHUT_BELOW}))
        gsap.set(images[index], {zIndex: layer - 1, clipPath: OPEN})
        gsap.set(images[previous], {zIndex: layer})
        gsap.to(images[previous], {clipPath: SHUT_ABOVE, ...CURTAIN, onComplete: hideOthers})
        gsap.fromTo(pictures[previous], {yPercent: 0}, {yPercent: -8, ...CURTAIN})
        gsap.fromTo(pictures[index], {yPercent: 6, scale: 1.04}, {yPercent: 0, scale: 1, ...CURTAIN, duration: 1.3})
      }
    }
    // Once a change has landed, only the active render stays open
    const hideOthers = () => images.forEach((image, i) => i !== active && gsap.set(image, {clipPath: SHUT_BELOW}))
    topics.forEach((topic, i) => topic.setAttribute('aria-expanded', String(i === 0)))

    const trigger = ScrollTrigger.create({
      trigger: track,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => setActive(Math.min(n - 1, Math.floor(self.progress * n))),
    })

    // Clicking a topic scrolls to the middle of its step
    const jump = (i: number) => scrollTo(trigger.start + ((i + 0.5) / n) * (trigger.end - trigger.start))
    const handlers = topics.map((topic, i) => {
      const onClick = () => jump(i)
      topic.addEventListener('click', onClick)
      return () => topic.removeEventListener('click', onClick)
    })
    ScrollTrigger.refresh()

    return () => {
      handlers.forEach((off) => off())
      delete section.dataset.live
      track.style.height = ''
      rows.forEach((row, i) => row.toggleAttribute('data-active', i === 0))
      topics.forEach((topic) => topic.setAttribute('aria-expanded', 'true'))
      gsap.set([...images, ...pictures], {clearProps: 'all'})
      images.forEach((image, i) => i && (image.style.visibility = 'hidden'))
    }
  })
}
