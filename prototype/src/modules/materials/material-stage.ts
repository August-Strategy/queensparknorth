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
// Builds the scenes well before the section arrives (two and a half screens ahead). Granite and
// limestone break up dense geometry, so they're built in a worker (./scene-worker.ts) and handed back
// ready to use; the wood scenes are quick and built here. Each scene's shaders are compiled and its
// textures uploaded a frame at a time, and each card gets its first picture straight away, so by
// the time the cards slide in the models are already there. Draws only while the section is on
// screen. Shows the photos instead with no WebGL or Save-Data.
// Reduced motion: no turning on their own and no glide after a drag.
import {motionOk} from '../../lib/motion'
import {unpack, type Packed} from './scene-transfer'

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

const SCENES: Record<string, () => Promise<{build: () => Spec; material?: (data: unknown) => unknown}>> = {
  granite: () => import('./scenes/granite'),
  limestone: () => import('./scenes/limestone'),
  clt: () => import('./scenes/clt'),
  fir: () => import('./scenes/fir'),
}

/** Built in the worker, where the browser has one */
const IN_WORKER = new Set(['granite', 'limestone'])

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
  // The slow turn on its own is drawn at about 30 fps; a drag, its glide and tip settling, or anything that changed
  // the cards, draws on every frame
  let lastDraw = 0
  const IDLE_STEP = 1000 / 30 - 2
  // Idle pause: the turn and bob ease to a stop IDLE_AFTER ms after the last scroll, pointer move over the
  // section or drag, and nothing is drawn while everything rests. Any of those wakes it, easing back up.
  const IDLE_AFTER = 4000
  let awakeUntil = performance.now() + IDLE_AFTER
  let pace = motionOk ? 1 : 0
  let bob = 0
  const wake = () => {
    awakeUntil = performance.now() + IDLE_AFTER
    start()
  }
  addEventListener('scroll', wake, {passive: true})
  section.addEventListener('pointermove', wake)
  section.addEventListener('pointerdown', wake)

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
      if (performance.now() - card.drag.time > 80) card.speed = motionOk ? AUTO * pace : 0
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

    const awake = motionOk && time < awakeUntil
    pace += ((awake ? 1 : 0) - pace) * (1 - Math.exp(-dt * SETTLE))
    if (!awake && pace < 0.002) pace = 0
    bob += dt * pace
    const rest = motionOk ? AUTO * pace : 0
    let moving = false
    for (const card of cards) {
      if (!card.turn || !card.tilt || !card.model || !card.right) continue
      if (!card.drag) {
        card.speed = rest + (card.speed - rest) * Math.exp(-dt * SETTLE)
        if (rest === 0 && Math.abs(card.speed) < 1e-4) card.speed = 0
        card.yaw += card.speed * dt
        card.pitch *= Math.exp(-dt * LEVEL)
        if (Math.abs(card.pitch) < 1e-4) card.pitch = 0
        if (card.speed !== 0 || card.pitch !== 0) moving = true
      }
      card.turn.rotation.y = card.yaw
      card.tilt.quaternion.setFromAxisAngle(card.right, card.pitch)
      if (motionOk) card.model.position.y = Math.sin(bob * 0.7 + card.index * 1.3) * 0.035
    }
    if (!dirty && !moving && pace === 0) return
    const handled = cards.some((card) => card.drag || Math.abs(card.speed - rest) > 0.02 || Math.abs(card.pitch) > 1e-3)
    if (!dirty && !handled && time - lastDraw < IDLE_STEP) return
    dirty = false
    lastDraw = time

    for (const card of cards) {
      if (!card.scene || !card.camera) continue
      const box = card.canvas.getBoundingClientRect()
      if (box.bottom < 0 || box.top > innerHeight || box.width < 2) continue
      draw(card, box)
    }
  }

  // Renders a card's scene at the card's size and copies it into the card's canvas
  const draw = (card: Card, box: DOMRect) => {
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
      // Off screen the photo can simply go; on screen it fades out over the model
      const seen = box.bottom > 0 && box.top < innerHeight
      card.media.setAttribute('data-material-ready', seen ? '' : 'instant')
    }
  }

  const start = () => {
    if (visible && !raf && renderer) {
      last = 0
      raf = requestAnimationFrame(frame)
    }
  }

  // Granite and limestone go to the worker as soon as building starts, so they cook while three loads
  const fromWorker = new Map<string, Promise<Packed>>()
  const startWorker = () => {
    if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') return
    try {
      const worker = new Worker(new URL('./scene-worker.ts', import.meta.url), {type: 'module'})
      const waiting = new Map<string, {resolve: (p: Packed) => void; reject: (e: Error) => void}>()
      worker.onmessage = (event: MessageEvent<{name: string; packed?: Packed; error?: string}>) => {
        const {name, packed, error} = event.data
        if (packed) waiting.get(name)?.resolve(packed)
        else waiting.get(name)?.reject(new Error(error))
        waiting.delete(name)
        if (!waiting.size) worker.terminate()
      }
      worker.onerror = () => {
        for (const pending of waiting.values()) pending.reject(new Error('Worker failed'))
        waiting.clear()
        worker.terminate()
      }
      for (const card of cards) {
        if (!IN_WORKER.has(card.name)) continue
        const packed = new Promise<Packed>((resolve, reject) => waiting.set(card.name, {resolve, reject}))
        packed.catch(() => {}) // handled where it's awaited
        fromWorker.set(card.name, packed)
        worker.postMessage({name: card.name})
      }
    } catch {
      fromWorker.clear()
    }
  }
  const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve))

  async function build() {
    startWorker()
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
    await nextFrame()
    const pmrem = new T.PMREMGenerator(renderer)
    const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    pmrem.dispose()

    for (const card of cards) {
      const load = SCENES[card.name]
      if (!load) continue
      await nextFrame()
      let spec: Spec
      let textures: unknown[] = []
      const packed = fromWorker.get(card.name)
      try {
        if (!packed) throw new Error('No worker')
        const module = await load()
        ;({spec, textures} = unpack(T, await packed, module.material))
      } catch {
        // No worker, or it couldn't build this one: build it here, as before
        spec = (await load()).build()
      }
      const scene = new T.Scene()
      scene.environment = environment
      scene.environmentIntensity = spec.envIntensity

      // The original rig: a hard warm top light from the upper left, a whisper of fill, a soft bounce.
      // Fixed in the scene, so the model turns under it like a studio light.
      const key = new T.DirectionalLight(0xfff3e6, spec.key.intensity)
      key.position.copy(spec.key.position)
      key.castShadow = true
      key.shadow.mapSize.set(1024, 1024)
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

      // Get the slow parts of a first picture out of the way before it's needed: the shaders (in
      // parallel where the browser can) and the textures, one upload a frame
      await renderer.compileAsync(scene, camera)
      for (const texture of textures) {
        await nextFrame()
        renderer.initTexture(texture)
      }
      await nextFrame()
      draw(card, card.canvas.getBoundingClientRect())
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
    {rootMargin: '250% 0px'},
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
