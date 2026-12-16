// Shaped by Toronto, live on desktop with motion: the stage pins (CSS sticky inside a tall
// track), scroll steps through the topics one at a time, the render cross-fades (600 ms,
// with a slight 1.03 → 1 settle), and clicking a topic scrolls to its step.
import {DESKTOP, gsap, motionOk, ScrollTrigger, scrollTo} from '../../lib/motion'

/** Scroll each topic holds, as a share of the screen height */
const STEP = 0.7

export function initChanges() {
  const section = document.querySelector<HTMLElement>('[data-changes]')
  if (!section || !motionOk) return
  const track = section.querySelector<HTMLElement>('[data-changes-track]')!
  const rows = Array.from(section.querySelectorAll<HTMLElement>('[data-changes-row]'))
  const topics = Array.from(section.querySelectorAll<HTMLButtonElement>('[data-changes-topic]'))
  const images = Array.from(section.querySelectorAll<HTMLElement>('[data-changes-image]'))
  const caption = section.querySelector<HTMLElement>('[data-changes-caption]')!
  const captions = Array.from(section.querySelectorAll('figcaption')).map((f) => f.textContent ?? '')
  const n = rows.length

  gsap.matchMedia().add(DESKTOP, () => {
    let active = 0
    section.dataset.live = ''
    track.style.height = `calc(100svh + ${(n - 1) * STEP * 100}svh)`

    const setActive = (index: number) => {
      if (index === active) return
      const previous = active
      active = index
      rows.forEach((row, i) => row.toggleAttribute('data-active', i === index))
      topics.forEach((topic, i) => topic.setAttribute('aria-expanded', String(i === index)))
      gsap.to(images[previous], {opacity: 0, duration: 0.6, ease: 'power1.inOut', overwrite: true})
      gsap.fromTo(images[index], {opacity: 0}, {opacity: 1, duration: 0.6, ease: 'power1.inOut', overwrite: true})
      gsap.fromTo(images[index], {scale: 1.03}, {scale: 1, duration: 1.2, ease: 'power2.out'})
      caption.textContent = captions[index]
    }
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
      gsap.set(images, {clearProps: 'opacity,scale'})
    }
  })
}
