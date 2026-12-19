// The Trees · People stamp, scrubbed by scroll through a pinned stage (CSS sticky).
// Ported from the people-trees-stamp prototype (Dec 16): same timings and geometry.
//
// Timeline, as a share of the pinned scroll:
//   8–48%   the people fade in and slide up over the trees; the trees soften behind them
//   20–80%  the words close in from the page margins to either side of the stamp
//   40–76%  the frame contracts to stamp size
//   46–66%  the frame gathers the people in (their overflow is trimmed to the photo)
//   50–70%  the paper margin opens
//   60–74%  the photo dissolves into the textured stamp
import {DESKTOP, gsap, motionOk, ScrollTrigger, segment} from '../../lib/motion'

const FRAME = {w: 1440, h: 761}
const CARD = {w: 507, h: 671} // the textured stamp's own proportions
const END_SCALE = 360.5 / CARD.h // settles at 272 × 360, as in Figma
const START_SCALE = 0.86 // opens as one large, centred photograph
const GAP = 40
const MARGIN = 32
const PHOTO_INSET = {t: 38, r: 36, b: 36, l: 35} // the photo area inside the textured stamp
const PEOPLE = {x: -392, y: -160} // lines the cut-out up with the people in the stamp

const T = {
  rise: [0.08, 0.48],
  words: [0.2, 0.8],
  shrink: [0.4, 0.76],
  border: [0.5, 0.7],
  capture: [0.46, 0.66],
  texture: [0.6, 0.74],
} as const

const ease = gsap.parseEase('power3.inOut')
const out = gsap.parseEase('power3.out')
const lerp = gsap.utils.interpolate

export function initStamp() {
  const section = document.querySelector<HTMLElement>('[data-stamp]')
  if (!section || !motionOk) return
  const q = <T extends HTMLElement>(sel: string) => section.querySelector<T>(sel)!
  const space = q('[data-stamp-space]')
  const card = q('[data-stamp-card]')
  const win = q('[data-stamp-window]')
  const photo = q('[data-stamp-photo]')
  const people = q('[data-stamp-people]')
  const texture = q('[data-stamp-texture]')
  const wordL = q('[data-stamp-word="left"]')
  const wordR = q('[data-stamp-word="right"]')

  let widthL = 0
  let widthR = 0
  const measure = () => {
    widthL = wordL.offsetWidth
    widthR = wordR.offsetWidth
    space.style.transform = `translate(-50%, -50%) scale(${Math.min(innerWidth / FRAME.w, innerHeight / FRAME.h)})`
  }

  function render(p: number) {
    const rise = out(segment(p, ...T.rise))
    const soften = ease(segment(p, ...T.rise))
    const words = ease(segment(p, ...T.words))
    const shrink = ease(segment(p, ...T.shrink))
    const border = ease(segment(p, ...T.border))
    const capture = ease(segment(p, ...T.capture))
    const dissolve = ease(segment(p, ...T.texture))

    // The group Trees | stamp | People ends centred on the frame
    const cx = FRAME.w / 2
    const cy = FRAME.h / 2
    const endW = CARD.w * END_SCALE
    const groupX = cx - (widthL + GAP + endW + GAP + widthR) / 2
    const endCX = groupX + widthL + GAP + endW / 2
    card.style.transform = `translate(${lerp(cx, endCX, shrink) - CARD.w / 2}px, ${cy - CARD.h / 2}px) scale(${lerp(START_SCALE, END_SCALE, shrink)})`

    // Window: full bleed, then inset to the stamp's photo area
    const t = PHOTO_INSET.t * border
    const r = PHOTO_INSET.r * border
    const b = PHOTO_INSET.b * border
    const l = PHOTO_INSET.l * border
    Object.assign(win.style, {left: `${l}px`, top: `${t}px`, width: `${CARD.w - l - r}px`, height: `${CARD.h - t - b}px`})

    // Trees soften and warm as the people arrive (blur up to 1.5px; it was 4px, then 3px)
    photo.style.filter = `blur(${1.5 * soften}px) saturate(${1 - 0.12 * soften}) sepia(${0.14 * soften})`
    photo.style.transform = `translate(${-l}px, ${-t}px) scale(${1 + 0.04 * soften})`

    // People slide up free of the frame, then the frame gathers them in and hands over to the stamp
    people.style.transform = `translate(${PEOPLE.x}px, ${PEOPLE.y + lerp(140, 0, rise)}px)`
    people.style.opacity = String(segment(p, T.rise[0], T.rise[0] + (T.rise[1] - T.rise[0]) * 0.6) * (1 - dissolve))
    const o = -300
    people.style.clipPath = `inset(${lerp(o, t + 160, capture)}px ${lerp(o, 310 + r, capture)}px ${lerp(o, b - 24, capture)}px ${lerp(o, l + 392, capture)}px)`

    texture.style.opacity = String(dissolve)
    // The stamp shows 15% brighter than the file
    texture.style.filter = `brightness(1.15) drop-shadow(0 1px 2px rgb(29 29 27 / ${0.1 * dissolve}))`

    // Words travel along the same axis, margins to either side of the stamp, Light to Regular
    const y = cy - wordL.offsetHeight / 2
    wordL.style.transform = `translate(${lerp(MARGIN, groupX, words)}px, ${y}px)`
    wordR.style.transform = `translate(${lerp(FRAME.w - MARGIN - widthR, groupX + widthL + GAP + endW + GAP, words)}px, ${y}px)`
    wordL.style.fontWeight = wordR.style.fontWeight = String(Math.round(lerp(300, 400, words)))
  }

  gsap.matchMedia().add(DESKTOP, () => {
    measure()
    render(0)
    const trigger = ScrollTrigger.create({
      trigger: section.querySelector('.stamp-track'),
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => render(self.progress),
      onRefresh: (self) => {
        measure()
        render(self.progress)
      },
    })
    document.fonts.ready.then(() => {
      measure()
      render(trigger.progress)
    })
    return () => trigger.kill()
  })
}
