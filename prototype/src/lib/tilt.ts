// Phone tilt, standing in for the mouse parallax on touch screens. Reads the device's orientation
// (gamma: left/right, beta: towards/away), relative to however the phone was being held when it
// started (that slowly re-centres, so a new way of holding it becomes the middle again), smoothed and
// clamped to -1..1, and sends it as window 'qpn:tilt' {x, y} events, once a frame while it moves.
// The map (interactive-map engine.js) and the clip play buttons (clip.ts) follow it.
//
// iOS asks the visitor first: DeviceOrientationEvent.requestPermission() can only run inside a
// tap, so it is asked on the first tap anywhere, once; a no (or no sensor) leaves everything still.
// Only on touch screens (no hover), and never with reduced motion.
import {motionOk} from './motion'

export type Tilt = {x: number; y: number}

const RANGE = 18 // degrees of tilt for the full effect
const SMOOTH = 0.12 // share of the way to the reading each frame
const RECENTRE = 0.004 // how quickly the resting position drifts to the current one

let started = false

export function initTilt() {
  if (started || !motionOk || !matchMedia('(hover: none)').matches || !('DeviceOrientationEvent' in window)) return
  started = true

  let base: {g: number; b: number} | null = null
  let target = {x: 0, y: 0}
  const now = {x: 0, y: 0}
  let raf = 0

  const clamp = (v: number) => Math.max(-1, Math.min(1, v))
  const read = (event: DeviceOrientationEvent) => {
    if (event.gamma == null || event.beta == null) return
    base ??= {g: event.gamma, b: event.beta}
    base.g += (event.gamma - base.g) * RECENTRE
    base.b += (event.beta - base.b) * RECENTRE
    target = {x: clamp((event.gamma - base.g) / RANGE), y: clamp((event.beta - base.b) / RANGE)}
    if (!raf) raf = requestAnimationFrame(step)
  }
  const step = () => {
    now.x += (target.x - now.x) * SMOOTH
    now.y += (target.y - now.y) * SMOOTH
    dispatchEvent(new CustomEvent<Tilt>('qpn:tilt', {detail: {x: now.x, y: now.y}}))
    const settled = Math.abs(target.x - now.x) + Math.abs(target.y - now.y) < 0.002
    raf = settled ? 0 : requestAnimationFrame(step)
  }
  const listen = () => addEventListener('deviceorientation', read)

  const ask = (DeviceOrientationEvent as unknown as {requestPermission?: () => Promise<'granted' | 'denied'>}).requestPermission
  if (typeof ask !== 'function') return listen()
  const onTap = () => {
    removeEventListener('touchend', onTap, true)
    removeEventListener('click', onTap, true)
    ask()
      .then((answer) => answer === 'granted' && listen())
      .catch(() => {})
  }
  addEventListener('touchend', onTap, true)
  addEventListener('click', onTap, true)
}
