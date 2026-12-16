// One place that sets up GSAP, ScrollTrigger and Lenis for the page. Every script imports
// from here, so they share one ticker and one smooth-scroll instance.
//
// Motion is on only when html.motion is set (Base.astro sets it before paint, unless the
// visitor prefers reduced motion). Scripts check `motionOk` and leave the plain layout alone
// otherwise, so every section reads fine without motion.
import {gsap} from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {SplitText} from 'gsap/SplitText'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger, SplitText)

export {gsap, ScrollTrigger, SplitText}

export const motionOk = document.documentElement.classList.contains('motion')

/** Breakpoint where the rail, the sticky name + nav and the pinned stages switch on. */
export const DESKTOP = '(min-width: 64rem)'

/** Smooth scroll with a little inertia (lerp 0.085, as tuned on the stamp prototype). */
export const lenis: Lenis | null = motionOk ? new Lenis({lerp: 0.085, wheelMultiplier: 0.9, anchors: true}) : null

if (lenis) {
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((time) => lenis.raf(time * 1000))
  gsap.ticker.lagSmoothing(0)
}

/** Scroll to an element or a y position, smoothly when motion is on. */
export function scrollTo(target: HTMLElement | number, offset = 0) {
  if (lenis) return lenis.scrollTo(target, {offset, duration: 1.2})
  const y = typeof target === 'number' ? target : target.getBoundingClientRect().top + scrollY
  window.scrollTo({top: y + offset})
}

/** Clamp to 0–1 the share of the way p is through [from, to]. */
export const segment = (p: number, from: number, to: number) => gsap.utils.clamp(0, 1, (p - from) / (to - from))

// Tell Base.astro's safety net that motion started, so it keeps html.motion.
;(window as Window & {__motionReady?: boolean}).__motionReady = true
