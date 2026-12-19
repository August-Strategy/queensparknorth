// Park sounds: a quiet ambience loop behind the page, off until the visitor turns it on with the
// toggle bottom right (SoundToggle.astro). Never autoplays.
//
// The recording (park, birds, wind in trees, 66 s) is AMBIENCE_SRC. Its licence for the web isn't
// confirmed, so the file is kept out of git (.gitignore) and only plays where it sits locally.
// Wherever it is missing, the loop falls back to a stand-in made here: soft noise, low-passed so
// it sits like distant wind.
//
// On: a 1.5 s fade up to LEVEL. Off: a 0.8 s fade, then the audio stops. The recording loops
// through a CROSSFADE between passes, so there is no seam. It goes quiet while the tab is hidden
// and comes back when it shows again. The choice is kept for the visit (sessionStorage
// 'qpn-sound'), but after a reload the toggle shows off: browsers only allow sound after a click.
import {ScrollTrigger} from '../lib/motion'

const AMBIENCE_SRC: string | null = '/sounds/park-ambience.mp3'
const CROSSFADE = 1.5
const LEVEL = 0.25
const FADE_IN = 1.5
const FADE_OUT = 0.8
const STORE = 'qpn-sound'
// UI clicks (same licence question, so also kept out of git; missing files are simply silent)
// leaf: the dry leaf as Growing trees hands over to the next tree, quieter than the clicks
// grass and grit: the hover sounds (Hover sound in the Variants menu, ?hover=grass|grit), well
// under the clicks; grass plays only its first 0.3 s, the flick itself
const CLICKS = {
  main: '/sounds/click-stone.mp3',
  secondary: '/sounds/click-twig.mp3',
  leaf: '/sounds/leaf-dry.mp3',
  grass: '/sounds/hover.mp3',
  grit: '/sounds/hover-alt-grit.mp3',
}
type ClickKind = keyof typeof CLICKS
const CLICK_LEVEL: Record<ClickKind, number> = {main: 0.25, secondary: 0.25, leaf: 0.1, grass: 0.08, grit: 0.08}
const CLICK_PITCH: Record<ClickKind, number> = {main: 0.03, secondary: 0.03, leaf: 0.04, grass: 0.05, grit: 0.05}
// How long a sound plays before a 60 ms fade, in seconds (the rest play to their end)
const CLICK_LENGTH: Partial<Record<ClickKind, number>> = {grass: 0.3, grit: 0.4}
// What counts as hoverable: links, buttons and anything marked data-click or data-hoverable, plus the
// map's zone and feature labels
const HOVERABLE = 'a[href], button:not(:disabled), summary, [role="button"], [data-click], [data-hoverable], .qpn-map .zone, .qpn-map .feat'
const HOVER_GAP = 120
// Where playback starts, in seconds: the leaf's loudest moment is about 0.3 s into the file, so
// it starts at 0.2 s and peaks about 0.1 s after it fires
// The grass flick and grit drop start just before their attack (0.25 s and 0.15 s into the files)
const CLICK_START: Partial<Record<ClickKind, number>> = {leaf: 0.2, grass: 0.22, grit: 0.1}

let started = false

export function initSound() {
  const found = document.querySelector<HTMLButtonElement>('[data-sound-toggle]')
  if (!found || started) return
  const button = found
  started = true
  const status = button.querySelector<HTMLElement>('[data-sound-status]')!

  let ctx: AudioContext | null = null
  // A tenth of a second of silence (WAV), for unlock()
  const SILENCE = 'data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSADAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA=='
  let gain: GainNode | null = null
  let sound: {buffer: AudioBuffer; standIn: boolean} | null = null
  let playing: AudioBufferSourceNode[] = []
  let nextAt = 0 // when the next pass of the loop starts, in AudioContext time
  let loopTimer = 0
  let on = false
  let stopTimer = 0

  async function load(context: AudioContext) {
    if (AMBIENCE_SRC) {
      try {
        const response = await fetch(AMBIENCE_SRC)
        if (response.ok) return {buffer: await context.decodeAudioData(await response.arrayBuffer()), standIn: false}
      } catch {}
    }
    return {buffer: noise(context), standIn: true}
  }

  // Each pass of the recording starts CROSSFADE seconds before the last one ends, and the two
  // overlap with equal-power fades, so the loop has no seam
  function pass(when: number, fadeIn: boolean) {
    const {buffer} = sound!
    const length = buffer.duration
    const fade = Math.min(CROSSFADE, length / 4)
    const source = ctx!.createBufferSource()
    const level = ctx!.createGain()
    source.buffer = buffer
    const curve = (rise: boolean) => Float32Array.from({length: 32}, (_, i) => Math.sin(((rise ? i : 31 - i) / 31) * (Math.PI / 2)))
    if (fadeIn) {
      level.gain.setValueAtTime(0, when)
      level.gain.setValueCurveAtTime(curve(true), when, fade)
    } else level.gain.setValueAtTime(1, when)
    level.gain.setValueCurveAtTime(curve(false), when + length - fade, fade)
    source.connect(level).connect(gain!)
    source.start(when)
    source.stop(when + length)
    source.onended = () => {
      level.disconnect()
      playing = playing.filter((s) => s !== source)
    }
    playing.push(source)
    nextAt = when + length - fade
  }

  // Lines up the next pass a few seconds before it is due
  function keepLooping() {
    if (!ctx || !sound) return
    if (nextAt - ctx.currentTime < 4) pass(nextAt, true)
    loopTimer = window.setTimeout(keepLooping, 2000)
  }

  // Stand-in: 8 s of brown-ish noise; low-passed after it (start), so it sits like distant wind
  function noise(context: AudioContext) {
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
    if (!sound) {
      sound = await load(ctx)
      gain = ctx.createGain()
      gain.gain.value = 0
      if (!sound.standIn) gain.connect(ctx.destination)
      else {
        const lowpass = ctx.createBiquadFilter()
        lowpass.type = 'lowpass'
        lowpass.frequency.value = 700
        lowpass.Q.value = 0.3
        gain.connect(lowpass).connect(ctx.destination)
      }
    }
    if (!gain) return
    clearTimeout(stopTimer)
    if (!playing.length) {
      pass(ctx.currentTime + 0.05, false)
      clearTimeout(loopTimer)
      keepLooping()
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
      clearTimeout(loopTimer)
      for (const source of playing) source.stop()
      playing = []
      ctx?.suspend()
    }, FADE_OUT * 1000 + 50)
  }

  // iPhone: Web Audio follows the ring/silent switch unless the page plays as media, and it only
  // unlocks inside the tap itself. So, synchronously in the tap: ask for the playback audio session
  // (Safari 16.4+), create and resume the context, play one silent sample, and start a silent looping
  // <audio> element, which routes the page's Web Audio through the media channel on older iOS.
  let unlocked = false
  function unlock() {
    if (unlocked) return
    unlocked = true
    try {
      const session = (navigator as Navigator & {audioSession?: {type: string}}).audioSession
      if (session) session.type = 'playback'
    } catch {}
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
    const blank = ctx.createBufferSource()
    blank.buffer = ctx.createBuffer(1, 1, 22050)
    blank.connect(ctx.destination)
    blank.start(0)
    try {
      const media = new Audio(SILENCE)
      media.loop = true
      media.setAttribute('playsinline', '')
      media.volume = 0.01
      media.play().catch(() => {})
    } catch {}
  }

  function set(value: boolean) {
    if (value) unlock()
    on = value
    button.setAttribute('aria-pressed', String(on))
    status.textContent = on ? 'Sound on' : 'Sound off'
    try {
      sessionStorage.setItem(STORE, on ? 'on' : 'off')
    } catch {}
    if (on)
      start()
        .then(loadClicks)
        .then(() => click('secondary'))
        .catch((error) => console.error('park sounds:', error))
    else stop()
  }

  button.addEventListener('click', () => set(!on))

  // Clicks: a stone tap for main actions, a twig for secondary ones, only while sound is on.
  // Mark an element with data-click="main" or "secondary" (a click, Enter or Space plays it), or
  // dispatch new CustomEvent('qpn:click', {detail: 'main' | 'secondary'}) from code (carousel snaps).
  let clicks: Partial<Record<ClickKind, {buffer: AudioBuffer; offset: number}>> | null = null
  const lastPlayed: Record<ClickKind, number> = {main: 0, secondary: 0, leaf: 0, grass: 0, grit: 0}
  let leafLevel: GainNode | null = null

  async function loadClicks() {
    if (clicks || !ctx) return
    clicks = {}
    await Promise.all(
      (Object.keys(CLICKS) as ClickKind[]).map(async (kind) => {
        try {
          const response = await fetch(CLICKS[kind])
          if (!response.ok) return // missing file: that click stays silent
          const buffer = await ctx!.decodeAudioData(await response.arrayBuffer())
          // Skip any silence at the start, so the tap lands on the click
          const data = buffer.getChannelData(0)
          let first = 0
          while (first < data.length && Math.abs(data[first]) < 0.003) first++
          clicks![kind] = {buffer, offset: Math.max(Math.max(0, first - 32) / buffer.sampleRate, CLICK_START[kind] ?? 0)}
        } catch {}
      }),
    )
  }

  function click(kind: ClickKind, gap = 80): GainNode | null {
    const sound = clicks?.[kind]
    if (!on || !ctx || !sound || ctx.state !== 'running') return null
    const now = performance.now()
    if (now - lastPlayed[kind] < gap) return null
    lastPlayed[kind] = now
    const source = ctx.createBufferSource()
    const level = ctx.createGain()
    source.buffer = sound.buffer
    source.playbackRate.value = 1 + (Math.random() * 2 - 1) * CLICK_PITCH[kind]
    const gain = CLICK_LEVEL[kind] * (1 + (Math.random() * 2 - 1) * 0.1)
    // a few ms of fade in, so starting mid-file doesn't click
    level.gain.setValueAtTime(0, ctx.currentTime)
    level.gain.linearRampToValueAtTime(gain, ctx.currentTime + 0.012)
    source.connect(level).connect(ctx.destination)
    source.onended = () => level.disconnect()
    const length = CLICK_LENGTH[kind]
    if (length) {
      level.gain.setValueAtTime(gain, ctx.currentTime + length)
      level.gain.linearRampToValueAtTime(0, ctx.currentTime + length + 0.06)
      source.start(0, sound.offset, length + 0.08)
    } else source.start(0, sound.offset)
    if (kind === 'leaf') {
      // A leaf still sounding fades out quickly under the new one
      const t = ctx.currentTime
      leafLevel?.gain.cancelScheduledValues(t)
      leafLevel?.gain.setTargetAtTime(0, t, 0.06)
      leafLevel = level
    }
    return level
  }

  const kindOf = (value: unknown): ClickKind | null => (typeof value === 'string' && value in CLICKS ? (value as ClickKind) : null)
  document.addEventListener('click', (event) => {
    const target = event.target as Element | null
    // A click straight after the hover sound started: the hover steps aside for the click
    if (hoverLevel && ctx && performance.now() - hoverAt < 150 && hovered?.contains(target)) {
      hoverLevel.gain.cancelScheduledValues(ctx.currentTime)
      hoverLevel.gain.setTargetAtTime(0, ctx.currentTime, 0.01)
      hoverLevel = null
    }
    const kind = kindOf(target?.closest?.<HTMLElement>('[data-click]')?.dataset.click)
    if (kind) click(kind)
  })

  // Hover: a quiet grass flick (or the grit drop) as a mouse or trackpad pointer reaches something
  // clickable, only while sound is on. Moving between the parts of one element plays nothing more,
  // and sweeping across a row of them plays at most one every HOVER_GAP ms. Touch and pen never.
  // One element is one hover even if the pointer slips off it for a moment (a map tag's dot and
  // its label sit apart): the same element doesn't play again within REHOVER ms.
  const REHOVER = 300
  let hovered: Element | null = null
  let hoverLevel: GainNode | null = null
  let hoverAt = 0
  const lastHover = new WeakMap<Element, number>()
  document.addEventListener('pointerover', (event) => {
    if (event.pointerType !== 'mouse') return
    const target = (event.target as Element | null)?.closest?.(HOVERABLE) ?? null
    if (target === hovered) return
    hovered = target
    if (!target) return
    const now = performance.now()
    if (now - (lastHover.get(target) ?? -Infinity) < REHOVER) return
    lastHover.set(target, now)
    const level = click(document.documentElement.dataset.hover === 'grit' ? 'grit' : 'grass', HOVER_GAP)
    if (level) (hoverLevel = level), (hoverAt = performance.now())
  })
  document.documentElement.addEventListener('pointerleave', () => (hovered = null))
  addEventListener('qpn:click', (event) => {
    const kind = kindOf((event as CustomEvent).detail)
    if (kind) click(kind)
  })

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
