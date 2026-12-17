// Magnetic play buttons on the interview clips (Clip.astro). While a fine pointer is over the
// still, the button eases toward it, up to 12px from centre, and its icon a little further for
// depth; on leave both spring back. Off for touch and coarse pointers and for reduced motion
// (the button just sits in the middle). On touch screens the phone's tilt leans them instead
// (lib/tilt.ts), all the same way, by the same 12px at most.
import {gsap, motionOk} from '../lib/motion'

const TRAVEL = 12 // px, the furthest the button leans from centre
const ICON_EXTRA = 0.25 // the icon travels this much further than the button (3px at full lean)
const PULL = 0.15 // share of the pointer's distance from centre the button follows
const FOLLOW = {duration: 0.7, ease: 'power2.out'} // easing toward the pointer
const SETTLE = {duration: 0.8, ease: 'power3.out'} // easing back to centre on leave

let started = false

export function initClips() {
  if (started || !motionOk) return
  started = true
  gsap.matchMedia().add('(hover: hover) and (pointer: fine)', () => {
    const cleanups: (() => void)[] = []
    for (const frame of document.querySelectorAll<HTMLElement>('[data-clip]')) {
      const button = frame.querySelector<HTMLElement>('[data-clip-play]')
      const icon = frame.querySelector<HTMLElement>('[data-clip-icon]')
      if (!button || !icon) continue
      // quickTo setters follow the pointer; the spring back on leave replaces them, so they are
      // made again on the next move
      let follow: ((x: number, y: number) => void) | null = null
      const makeFollow = () => {
        const to = (el: HTMLElement, prop: 'x' | 'y') => gsap.quickTo(el, prop, FOLLOW)
        const [bx, by, ix, iy] = [to(button, 'x'), to(button, 'y'), to(icon, 'x'), to(icon, 'y')]
        return (x: number, y: number) => {
          bx(x)
          by(y)
          ix(x * ICON_EXTRA)
          iy(y * ICON_EXTRA)
        }
      }
      const limit = (v: number) => gsap.utils.clamp(-TRAVEL, TRAVEL, v)
      const move = (event: PointerEvent) => {
        const box = frame.getBoundingClientRect()
        follow ??= makeFollow()
        follow(limit((event.clientX - (box.left + box.width / 2)) * PULL), limit((event.clientY - (box.top + box.height / 2)) * PULL))
      }
      const leave = () => {
        follow = null
        gsap.to([button, icon], {x: 0, y: 0, ...SETTLE, overwrite: true})
      }
      frame.addEventListener('pointermove', move)
      frame.addEventListener('pointerleave', leave)
      cleanups.push(() => {
        frame.removeEventListener('pointermove', move)
        frame.removeEventListener('pointerleave', leave)
        gsap.set([button, icon], {clearProps: 'transform'})
      })
    }
    return () => cleanups.forEach((fn) => fn())
  })
  gsap.matchMedia().add('(hover: none)', () => {
    const lean = Array.from(document.querySelectorAll<HTMLElement>('[data-clip]')).flatMap((frame) => {
      const button = frame.querySelector<HTMLElement>('[data-clip-play]')
      const icon = frame.querySelector<HTMLElement>('[data-clip-icon]')
      if (!button || !icon) return []
      const to = (el: HTMLElement, prop: 'x' | 'y') => gsap.quickTo(el, prop, FOLLOW)
      const [bx, by, ix, iy] = [to(button, 'x'), to(button, 'y'), to(icon, 'x'), to(icon, 'y')]
      return [(x: number, y: number) => (bx(x), by(y), ix(x * ICON_EXTRA), iy(y * ICON_EXTRA))]
    })
    const onTilt = (event: Event) => {
      const {x, y} = (event as CustomEvent<{x: number; y: number}>).detail
      for (const follow of lean) follow(x * TRAVEL, y * TRAVEL)
    }
    addEventListener('qpn:tilt', onTilt)
    return () => removeEventListener('qpn:tilt', onTilt)
  })
}
