// Material cards: each card's material as a 3D model, from the studies in
// prototype/reference/material-scenes (ported to ./scenes by generate-scenes.cjs).
//
// One WebGL renderer for all the cards, kept off screen. Each frame it draws every card's scene
// at the card's size and copies the picture into that card's own 2D canvas, so the models move
// with their cards (scroll, the slide-in) without a canvas laid over the page.
//
// The models turn slowly on their own. Dragging a card turns its model (sideways turns it, up and
// down tips it a little, within limits); let go and it carries on with the drag's speed, slows,
// and goes back to the slow turn while the tip eases back. A sideways drag never scrolls the page,
// and on touch a vertical swipe still does (touch-action: pan-y).
//
// Builds the scenes as the section comes near, one at a time so the page stays responsive, and
// draws only while the section is on screen. Shows the photos instead with no WebGL or Save-Data.
// Reduced motion: no turning on their own and no glide after a drag.
import {motionOk} from '../../lib/motion'

// three ships no types in this repo (no @types/three), so its objects are typed loosely here
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Three = any
type Spec = {
  object: any
  az: number
  el: number
  fit: number
  key: {position: any; intensity: number}
  fill: {color: any; intensity: number}
  envIntensity: number
  shadow: number
}

const SCENES: Record<string, () => Promise<{build: () => Spec}>> = {
  brick: () => import('./scenes/brick'),
  clay: () => import('./scenes/clay'),
  clt: () => import('./scenes/clt'),
  fir: () => import('./scenes/fir'),
}

/** Slow turn, radians a second (about 5°) */
const AUTO = 0.09
/** Turn and tip per pixel dragged */
const YAW_PER_PX = 0.012
const PITCH_PER_PX = 0.006
const MAX_PITCH = 0.35
/** How fast a released drag settles back to the slow turn, and the tip back to level (per second) */
const SETTLE = 1.8
const LEVEL = 3

type Card = {
  name: string
  media: HTMLElement
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
  scene?: any
  camera?: any
  tilt?: any
  turn?: any
  model?: any
  right?: any
  yaw: number
  pitch: number
  speed: number
  drag: {id: number; x: number; y: number; time: number} | null
  drawn: boolean
  index: number
}

export function initMaterialStage() {
  const saveData = (navigator as Navigator & {connection?: {saveData?: boolean}}).connection?.saveData
  if (saveData) return
  for (const section of document.querySelectorAll<HTMLElement>('[data-material-stage]')) mount(section)
}

function mount(section: HTMLElement) {
  const cards: Card[] = []
  section.querySelectorAll<HTMLElement>('[data-material-model]').forEach((media, i) => {
    const canvas = media.querySelector<HTMLCanvasElement>('canvas')
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    cards.push({name: media.dataset.materialModel!, media, canvas, ctx, yaw: i * 0.4, pitch: 0, speed: motionOk ? AUTO : 0, drag: null, drawn: false, index: i})
  })
  if (!cards.length) return

  let THREE: Three | null = null
  let renderer: any | null = null
  let visible = false
  let dirty = true
  let raf = 0
  let last = 0

  // Drag to turn
  for (const card of cards) {
    card.media.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 || !card.turn) return
      card.drag = {id: event.pointerId, x: event.clientX, y: event.clientY, time: performance.now()}
      card.media.setPointerCapture(event.pointerId)
      card.media.toggleAttribute('data-dragging', true)
    })
    card.media.addEventListener('pointermove', (event) => {
      const drag = card.drag
      if (!drag || drag.id !== event.pointerId) return
      const now = performance.now()
      const dx = event.clientX - drag.x
      const dy = event.clientY - drag.y
      const dt = Math.max(1, now - drag.time) / 1000
      card.yaw += dx * YAW_PER_PX
      card.pitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, card.pitch + dy * PITCH_PER_PX))
      // Smoothed drag speed, carried on after release
      card.speed = card.speed * 0.6 + ((dx * YAW_PER_PX) / dt) * 0.4
      card.drag = {id: drag.id, x: event.clientX, y: event.clientY, time: now}
      dirty = true
    })
    const release = (event: PointerEvent) => {
      if (!card.drag || card.drag.id !== event.pointerId) return
      // A pause before letting go means no glide
      if (performance.now() - card.drag.time > 80) card.speed = motionOk ? AUTO : 0
      if (!motionOk) card.speed = 0
      card.drag = null
      card.media.toggleAttribute('data-dragging', false)
    }
    card.media.addEventListener('pointerup', release)
    card.media.addEventListener('pointercancel', release)
  }

  const frame = (time: number) => {
    raf = visible ? requestAnimationFrame(frame) : 0
    if (!THREE || !renderer) return
    const dt = Math.min(0.05, last ? (time - last) / 1000 : 0)
    last = time

    let moving = false
    for (const card of cards) {
      if (!card.turn || !card.tilt || !card.model || !card.right) continue
      if (!card.drag) {
        const rest = motionOk ? AUTO : 0
        card.speed = rest + (card.speed - rest) * Math.exp(-dt * SETTLE)
        card.yaw += card.speed * dt
        card.pitch *= Math.exp(-dt * LEVEL)
        if (Math.abs(card.pitch) < 1e-4) card.pitch = 0
        if (card.speed !== 0 || card.pitch !== 0) moving = true
      }
      card.turn.rotation.y = card.yaw
      card.tilt.quaternion.setFromAxisAngle(card.right, card.pitch)
      if (motionOk) card.model.position.y = Math.sin(time * 0.0007 + card.index * 1.3) * 0.035
    }
    if (!dirty && !moving && !motionOk) return
    dirty = false

    for (const card of cards) {
      if (!card.scene || !card.camera) continue
      const box = card.canvas.getBoundingClientRect()
      if (box.bottom < 0 || box.top > innerHeight || box.width < 2) continue
      const ratio = Math.min(devicePixelRatio, 2)
      const w = Math.round(box.width * ratio)
      const h = Math.round(box.height * ratio)
      if (card.canvas.width !== w || card.canvas.height !== h) {
        card.canvas.width = w
        card.canvas.height = h
      }
      const size = renderer.getSize(new THREE.Vector2())
      if (size.x !== w || size.y !== h) renderer.setSize(w, h, false)
      card.camera.aspect = w / h
      card.camera.updateProjectionMatrix()
      renderer.render(card.scene, card.camera)
      card.ctx.clearRect(0, 0, w, h)
      card.ctx.drawImage(renderer.domElement, 0, 0, w, h, 0, 0, w, h)
      if (!card.drawn) {
        card.drawn = true
        card.media.setAttribute('data-material-ready', '')
      }
    }
  }

  const start = () => {
    if (visible && !raf && renderer) {
      last = 0
      raf = requestAnimationFrame(frame)
    }
  }

  async function build() {
    THREE = await import('three')
    const {RoomEnvironment} = await import('three/addons/environments/RoomEnvironment.js')
    const T = THREE
    const canvas = document.createElement('canvas')
    renderer = new T.WebGLRenderer({canvas, antialias: true, alpha: true})
    renderer.setPixelRatio(1)
    renderer.setClearColor(0x000000, 0)
    renderer.outputColorSpace = T.SRGBColorSpace
    renderer.toneMapping = T.NeutralToneMapping
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = T.PCFShadowMap
    const pmrem = new T.PMREMGenerator(renderer)
    const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    pmrem.dispose()

    for (const card of cards) {
      const load = SCENES[card.name]
      if (!load) continue
      // One scene per task, so building the textures doesn't hold up the page
      await new Promise((resolve) => setTimeout(resolve, 0))
      const spec = (await load()).build()
      const scene = new T.Scene()
      scene.environment = environment
      scene.environmentIntensity = spec.envIntensity

      // The original rig: a hard warm top light from the upper left, a whisper of fill, a soft bounce.
      // Fixed in the scene, so the model turns under it like a studio light.
      const key = new T.DirectionalLight(0xfff3e6, spec.key.intensity)
      key.position.copy(spec.key.position)
      key.castShadow = true
      key.shadow.mapSize.set(2048, 2048)
      const s = spec.shadow
      Object.assign(key.shadow.camera, {left: -s, right: s, top: s, bottom: -s, near: 1, far: 30})
      key.shadow.bias = -0.0004
      key.shadow.normalBias = 0.012
      scene.add(key)
      const fill = new T.DirectionalLight(spec.fill.color, spec.fill.intensity)
      fill.position.set(6, 1.5, 3)
      scene.add(fill)
      scene.add(new T.HemisphereLight(0xfff6ec, 0x8f7764, 0.12))

      const camera = new T.PerspectiveCamera(20, 1, 0.1, 100)
      const distance = spec.fit / (2 * Math.tan(T.MathUtils.degToRad(10)))
      camera.position.set(Math.cos(spec.el) * Math.sin(spec.az), Math.sin(spec.el), Math.cos(spec.el) * Math.cos(spec.az)).multiplyScalar(distance)
      camera.lookAt(0, 0, 0)

      // tilt (tips toward the viewer) > turn (around the upright) > the model as the study set it
      const tilt = new T.Group()
      const turn = new T.Group()
      const model = new T.Group()
      model.add(spec.object)
      turn.add(model)
      tilt.add(turn)
      scene.add(tilt)

      Object.assign(card, {scene, camera, tilt, turn, model, right: new T.Vector3(Math.cos(spec.az), 0, -Math.sin(spec.az))})
      dirty = true
      start()
    }
  }

  // Build as the section comes near; draw only while it's on screen
  const near = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return
      near.disconnect()
      build().catch((error) => {
        console.warn('Material models: showing the photos instead.', error)
        renderer = null
      })
    },
    {rootMargin: '800px 0px'},
  )
  near.observe(section)
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    dirty = true
    if (visible) start()
  }).observe(section)

  // Let go of the GPU memory on the way out
  addEventListener('pagehide', () => {
    cancelAnimationFrame(raf)
    for (const card of cards) {
      card.scene?.traverse((node) => {
        const mesh = node as any
        mesh.geometry?.dispose()
        const materials = ([] as any[]).concat(mesh.material ?? [])
        for (const material of materials) {
          for (const value of Object.values(material)) if (value && typeof value === 'object' && 'isTexture' in value) (value as any).dispose()
          material.dispose()
        }
      })
    }
    renderer?.dispose()
  })
}
