// Opt-in effects, driven by data attributes so modules stay plain markup:
//   data-reveal              fade up when it enters the screen
//   data-reveal="stagger"    the same for each child, one after another
//   data-reveal="slide"      a carousel slide's inner wrapper: when the row comes into view its
//                            slides glide in from the right, one after another (slideIn below)
//   data-split               headings rise line by line from a mask
//   data-split="scrub"       words go from faint to full ink as you scroll through them
//   data-parallax="0.12"     an image drifts inside its frame (the value is the share of its height)
//   data-draw                trim paths: SVG strokes draw on, rules grow from the left
//   data-draw="y"            the same for vertical rules, from the top
import {DESKTOP, gsap, motionOk, ScrollTrigger, SplitText} from '../lib/motion'

const all = <T extends Element = HTMLElement>(selector: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<T & Element>(selector)) as T[]

function reveal() {
  for (const el of all('[data-reveal]:not([data-reveal="slide"])')) {
    const targets = el.dataset.reveal === 'stagger' ? Array.from(el.children) : el
    gsap.fromTo(
      targets,
      {opacity: 0, y: 24},
      {opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08, scrollTrigger: {trigger: el, start: 'top 88%', once: true}},
    )
  }
}

/** Carousels: once a row scrolls into view, its slides slide in from the right with a fade, each a
    beat after the last. The inner wrapper moves, so the engine's transforms and the slide parallax
    are untouched; the transform is cleared at the end so drag, snap and hovers are as before. */
function slideIn() {
  for (const track of all('[data-carousel-track]')) {
    const slides = all('[data-reveal="slide"]', track)
    if (!slides.length) continue
    gsap.fromTo(
      slides,
      {opacity: 0, x: () => Math.max(56, Math.min(window.innerWidth * 0.12, 160))},
      {
        opacity: 1,
        x: 0,
        duration: 1.1,
        ease: 'expo.out',
        stagger: 0.1,
        clearProps: 'transform',
        scrollTrigger: {trigger: track, start: 'top 80%', once: true},
      },
    )
  }
}

/** Wraps each word in an inline span (not inline-block, so justified text keeps its spacing). */
function splitWords(el: HTMLElement) {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  const nodes: Text[] = []
  while (walker.nextNode()) nodes.push(walker.currentNode as Text)
  const words: HTMLSpanElement[] = []
  for (const node of nodes) {
    const parts = (node.textContent ?? '').split(/(\s+)/)
    const fragment = document.createDocumentFragment()
    for (const part of parts) {
      if (!part) continue
      if (/^\s+$/.test(part)) fragment.append(part)
      else {
        const span = document.createElement('span')
        span.textContent = part
        words.push(span)
        fragment.append(span)
      }
    }
    node.replaceWith(fragment)
  }
  return words
}

/** Lets the browser paint and handle input between chunks of setup, so phones don't freeze on load. */
const breathe = () => new Promise<void>((resolve) => setTimeout(resolve, 0))

async function split() {
  let n = 0
  for (const el of all('[data-split]')) {
    if (++n % 4 === 0) await breathe() // splitting into lines measures layout: a few at a time
    if (el.dataset.split === 'scrub') {
      const words = splitWords(el)
      gsap.set(el, {visibility: 'visible'})
      gsap.fromTo(
        words,
        {opacity: 0.16},
        {opacity: 1, ease: 'none', stagger: 0.1, scrollTrigger: {trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true}},
      )
      continue
    }
    SplitText.create(el, {
      type: 'lines',
      mask: 'lines',
      autoSplit: true,
      onSplit(self) {
        gsap.set(el, {visibility: 'visible'})
        return gsap.from(self.lines, {
          yPercent: 105,
          duration: 1.2,
          ease: 'expo.out',
          stagger: 0.09,
          scrollTrigger: {trigger: el, start: 'top 88%', once: true},
        })
      },
    })
  }
}

function parallax() {
  for (const el of all('[data-parallax]')) {
    const amount = Number(el.dataset.parallax) || 0.1
    gsap.set(el, {scale: 1 + amount * 2})
    gsap.fromTo(
      el,
      {yPercent: -amount * 100},
      {yPercent: amount * 100, ease: 'none', scrollTrigger: {trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true}},
    )
  }
}

/** Trim paths: every stroke in an SVG draws on; rules (plain elements) scale in from their start. */
export function drawIn(el: Element, vars: gsap.TweenVars = {}) {
  if (el instanceof SVGElement) {
    const strokes = all<SVGGeometryElement>('path, line, polyline, circle, rect', el)
    for (const s of strokes) s.setAttribute('pathLength', '1')
    return gsap.fromTo(strokes, {strokeDasharray: 1, strokeDashoffset: 1}, {strokeDashoffset: 0, duration: 1.2, ease: 'expo.inOut', ...vars})
  }
  const vertical = (el as HTMLElement).dataset.draw === 'y'
  return gsap.fromTo(el, vertical ? {scaleY: 0} : {scaleX: 0}, {scaleX: 1, scaleY: 1, duration: 1.4, ease: 'expo.inOut', transformOrigin: vertical ? '50% 0' : '0 50%', ...vars})
}

function draw() {
  // Groups of rules draw one after another; a lone rule draws when it enters.
  for (const el of all('[data-draw]')) {
    if (el.closest('[data-draw-manual]')) continue
    drawIn(el, {scrollTrigger: {trigger: el, start: 'top 92%', once: true}})
  }
}

export async function initEffects() {
  if (!motionOk) return
  // Images and fonts change heights after load; measure again once they're in.
  document.fonts.ready.then(() => ScrollTrigger.refresh())
  addEventListener('load', () => ScrollTrigger.refresh(), {once: true})
  // Same effects in the same order, in separate short tasks instead of one long one
  reveal()
  await breathe()
  slideIn()
  await breathe()
  await split()
  await breathe()
  draw()
  // Parallax only where there's room for it: phones get still images.
  gsap.matchMedia().add(DESKTOP, () => parallax())
  // If the page finished loading while this was setting up, measure once more now it's all in
  if (document.readyState === 'complete') ScrollTrigger.refresh()
}
