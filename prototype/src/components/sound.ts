// Park sounds: a quiet ambience loop behind the page, off until the visitor turns it on with the
// toggle bottom right (SoundToggle.astro). Never autoplays.
//
// The real recording (park, birds, wind in trees) is still to come. Until then the loop is a
// stand-in made here: soft noise, low-passed so it sits like distant wind. To use the recording,
// put it in public/audio/ and set AMBIENCE_SRC to its path: that is the only change needed.
//
// On: a 1.5 s fade up to LEVEL. Off: a 0.8 s fade, then the audio stops. The loop is gapless
// (Web Audio buffer, not <audio loop>). It goes quiet while the tab is hidden and comes back when
// it shows again. The choice is kept for the visit (sessionStorage 'qpn-sound'), but after a
// reload the toggle shows off: browsers only allow sound after a click.
import {ScrollTrigger} from '../lib/motion'

const AMBIENCE_SRC: string | null = null // e.g. '/audio/park-ambience.mp3'
const LEVEL = 0.25
const FADE_IN = 1.5
const FADE_OUT = 0.8
const STORE = 'qpn-sound'

let started = false

export function initSound() {
  const found = document.querySelector<HTMLButtonElement>('[data-sound-toggle]')
  if (!found || started) return
  const button = found
  started = true
  const status = button.querySelector<HTMLElement>('[data-sound-status]')!

  let ctx: AudioContext | null = null
  let gain: GainNode | null = null
  let source: AudioBufferSourceNode | null = null
  let buffer: AudioBuffer | null = null
  let on = false
  let stopTimer = 0

  async function load(context: AudioContext) {
    if (AMBIENCE_SRC) return context.decodeAudioData(await (await fetch(AMBIENCE_SRC)).arrayBuffer())
    // Stand-in: 8 s of brown-ish noise; low-passed below it, so the loop's seam can't be heard
    const length = context.sampleRate * 8
    const noise = context.createBuffer(2, length, context.sampleRate)
    for (let c = 0; c < 2; c++) {
      const data = noise.getChannelData(c)
      let last = 0
      for (let i = 0; i < length; i++) {
        last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02
        data[i] = last * 3.5
      }
    }
    return noise
  }

  async function start() {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') await ctx.resume()
    if (!gain) {
      gain = ctx.createGain()
      gain.gain.value = 0
      if (AMBIENCE_SRC) gain.connect(ctx.destination)
      else {
        const lowpass = ctx.createBiquadFilter()
        lowpass.type = 'lowpass'
        lowpass.frequency.value = 700
        lowpass.Q.value = 0.3
        gain.connect(lowpass).connect(ctx.destination)
      }
    }
    buffer ??= await load(ctx)
    clearTimeout(stopTimer)
    if (!source) {
      source = ctx.createBufferSource()
      source.buffer = buffer
      source.loop = true
      source.connect(gain)
      source.start()
    }
    const now = ctx.currentTime
    gain.gain.cancelScheduledValues(now)
    gain.gain.setValueAtTime(gain.gain.value, now)
    gain.gain.linearRampToValueAtTime(LEVEL, now + FADE_IN)
  }

  function stop() {
    if (!ctx || !gain) return
    const now = ctx.currentTime
    gain.gain.cancelScheduledValues(now)
    gain.gain.setValueAtTime(gain.gain.value, now)
    gain.gain.linearRampToValueAtTime(0, now + FADE_OUT)
    stopTimer = window.setTimeout(() => {
      source?.stop()
      source?.disconnect()
      source = null
      ctx?.suspend()
    }, FADE_OUT * 1000 + 50)
  }

  function set(value: boolean) {
    on = value
    button.setAttribute('aria-pressed', String(on))
    status.textContent = on ? 'Sound on' : 'Sound off'
    try {
      sessionStorage.setItem(STORE, on ? 'on' : 'off')
    } catch {}
    if (on) start().catch((error) => console.error('park sounds:', error))
    else stop()
  }

  button.addEventListener('click', () => set(!on))

  // Quiet while the tab is hidden; back when it shows, if it was on
  document.addEventListener('visibilitychange', () => {
    if (!on || !ctx) return
    if (document.hidden) ctx.suspend()
    else ctx.resume()
  })

  // Light on dark, like the nav rail: dark areas measured once per layout, checked on scroll
  let dark: [number, number][] = []
  const measure = () => {
    dark = Array.from(document.querySelectorAll<HTMLElement>('section[data-theme="dark"], footer[data-theme="dark"], [data-nav-tone="dark"]')).map((el) => {
      const box = el.getBoundingClientRect()
      return [box.top + scrollY, box.bottom + scrollY]
    })
    tone()
  }
  const tone = () => {
    const box = button.getBoundingClientRect()
    const at = scrollY + box.top + box.height / 2
    const value = dark.some(([top, bottom]) => at >= top && at < bottom) ? 'dark' : 'light'
    if (button.dataset.tone !== value) button.dataset.tone = value
  }
  ScrollTrigger.addEventListener('refresh', measure)
  addEventListener('scroll', tone, {passive: true})
  measure()
}
