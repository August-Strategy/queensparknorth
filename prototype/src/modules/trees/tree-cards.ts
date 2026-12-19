// Species cards: each card's tree as a 3D model, drawn by one WebGL canvas laid over the
// section (@qpn/interactive-map/trees). The trees stand still; when the slider moves they turn a
// little with its speed, then settle back on a soft spring. The photo stays underneath as the
// fallback (no WebGL, Save-Data) and only steps back once its tree has been drawn.
// Draws only when something changed, and nothing while the section is off screen.
import type {TreeStage, TreeView} from '@qpn/interactive-map/trees'
import type {CarouselUpdate} from '../../lib/carousel'
import {DESKTOP, gsap, motionOk} from '../../lib/motion'

/** Degrees of turn per slide-per-second of slider speed, and the most it turns */
const TURN = 9
const MAX_TURN = 25
/** Spring back to rest: stiffness and damping (a touch under critical, so it settles softly) */
const STIFFNESS = 38
const DAMPING = 9

type Card = {name: string; media: HTMLElement; fade: HTMLElement; rest: number; angle: number; spin: number; drawn: boolean}

export function initTreeCards() {
  const saveData = (navigator as Navigator & {connection?: {saveData?: boolean}}).connection?.saveData
  if (saveData) return
  for (const section of document.querySelectorAll<HTMLElement>('[data-tree-cards]')) mount(section)
}

function mount(section: HTMLElement) {
  const canvas = section.querySelector<HTMLCanvasElement>('[data-tree-canvas]')
  const carousel = section.querySelector<HTMLElement>('[data-carousel]')
  const track = section.querySelector<HTMLElement>('[data-carousel-track]')
  if (!canvas || !carousel || !track) return
  const desktop = matchMedia(DESKTOP)

  // Each tree rests at a slightly different turn
  const cards: Card[] = [...section.querySelectorAll<HTMLElement>('[data-tree-model]')].map((media, i) => ({
    name: media.dataset.treeModel!,
    media,
    fade: media.closest<HTMLElement>('[data-reveal]') ?? media,
    rest: -0.5 + ((i * 0.83) % 1.2),
    angle: 0,
    spin: 0,
    drawn: false,
  }))

  let stage: TreeStage | null = null
  let visible = false
  let dirty = true
  let target = 0
  let last = ''

  carousel.addEventListener('carousel:update', (event) => {
    if (!motionOk) return
    const {speed} = (event as CustomEvent<CarouselUpdate>).detail
    const turn = Math.max(-MAX_TURN, Math.min(MAX_TURN, speed * TURN))
    target = (turn * Math.PI) / 180
    dirty = true
  })

  const frame = (_time: number, deltaMs: number) => {
    if (!stage || !visible) return
    const dt = Math.min(0.05, deltaMs / 1000)

    // The spring: every tree follows the slider's turn, each with a slightly different give
    let moving = false
    cards.forEach((card, i) => {
      const give = 1 + 0.18 * Math.sin(i * 1.7)
      const force = STIFFNESS * (target * give - card.angle) - DAMPING * card.spin
      card.spin += force * dt
      card.angle += card.spin * dt
      if (Math.abs(card.spin) > 1e-4 || Math.abs(target * give - card.angle) > 1e-4) moving = true
    })

    // Layout: where each card is now and how far it has faded in
    const box = canvas.getBoundingClientRect()
    const railEdge = desktop.matches ? track.getBoundingClientRect().left + parseFloat(getComputedStyle(track).paddingLeft) - box.left : 0
    const views: TreeView[] = []
    const shown: Card[] = []
    let signature = `${Math.round(box.width)}x${Math.round(box.height)}`
    for (const card of cards) {
      if (!stage.has(card.name)) continue
      const r = card.media.getBoundingClientRect()
      const x = r.left - box.left
      const y = r.top - box.top
      const opacity = Math.min(1, parseFloat(getComputedStyle(card.fade).opacity) || 0)
      signature += `|${x.toFixed(1)},${y.toFixed(1)},${opacity.toFixed(3)}`
      const left = Math.max(x, railEdge, 0)
      const right = Math.min(x + r.width, box.width)
      const top = Math.max(y, 0)
      const bottom = Math.min(y + r.height, box.height)
      if (right <= left || bottom <= top || opacity <= 0) continue
      views.push({
        name: card.name,
        x,
        y,
        width: r.width,
        height: r.height,
        clip: {x: left, y: top, width: right - left, height: bottom - top},
        yaw: card.rest + card.angle,
        opacity,
      })
      shown.push(card)
    }
    if (signature !== last) dirty = true
    last = signature
    if (!dirty && !moving) return
    dirty = false

    stage.size(Math.round(box.width), Math.round(box.height))
    stage.draw(views)
    for (const card of shown) {
      if (card.drawn) continue
      card.drawn = true
      card.media.setAttribute('data-tree-ready', '')
    }
  }

  // Load the models as the section comes near; draw only while it's on screen
  const near = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return
      near.disconnect()
      import('@qpn/interactive-map/trees')
        .then(({createTreeStage}) => createTreeStage(canvas))
        .then((ready) => {
          stage = ready
          stage.onChange = () => (dirty = true)
          dirty = true
          gsap.ticker.add(frame)
        })
        .catch((error) => console.warn('Tree models: showing the photos instead.', error))
    },
    {rootMargin: '800px 0px'},
  )
  near.observe(section)
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    dirty = true
  }).observe(section)
}
