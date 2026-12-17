// Growing trees (Figma 213:1037), an alternative to the Species cards (?species=growing, or the
// developer menu). A pinned stage: as you scroll, each scanned tree breaks into grains while the
// next one grows up out of the ground along its own branches (WebGL), and the species, botanical
// name and tree number beside it change line by line. Ported from the growing-trees test
// (reference/growing-trees/template.html), Grow effect; Seep and Rise stay in the shader
// (?effect=seep|rise) but have no picker on the site.
//
// Keeping it light:
//   - the canvas covers only the area the trees can take up, at no more than 1.5× pixel density
//   - it draws every frame only while something moves; the idle breeze runs at 30 fps, and
//     nothing runs at all while the section is off screen (IntersectionObserver)
//   - only the tree on show and the next one are loaded; a worker fetches and decodes them
//     (createImageBitmap) and hands back grey + alpha ink and an 8-bit growth map
// Reduced motion: each tree shows finished, no growth and no breeze; the text swaps in place.
// One way only: once the visitor has scrolled all the way past, the section folds to a single
// still screen (the last tree, grown, with its name), so scrolling back up doesn't replay all
// seven. The page is shifted by exactly the height taken out, so nothing jumps. It stays folded
// for the visit (sessionStorage), and opens again only when the Species variant is switched.
import {lenis, motionOk, ScrollTrigger} from '../../lib/motion'
import {LEAD} from './pacing'

type Tree = {species: string; botanical: string; tag: string; rel: number; trunk: number; aspect: number; src: string; small: string; grow: string}
type Loaded = {tex: WebGLTexture; grow: WebGLTexture}
type Look = {g: number; rise: number; scl: number; alpha: number; dis?: number}

const PHONE = '(max-width: 50rem)'
const MAX_DPR = 1.5
const IDLE_FRAME = 1000 / 30

const VS = `
attribute vec2 p;
uniform vec2 res;
uniform vec2 anchor;   // trunk centre x, ground y (css px, canvas space)
uniform vec2 size;     // drawn width, height
uniform float rise;    // px pushed below the ground
uniform float scl;
varying vec2 vUv;
varying float vY;
void main() {
  vUv = p;
  float x = anchor.x + (p.x - .5) * size.x * scl;
  float y = anchor.y + rise - (1. - p.y) * size.y * scl;
  vY = y;
  gl_Position = vec4(x / res.x * 2. - 1., 1. - y / res.y * 2., 0., 1.);
}`

const FS = `
precision highp float;
uniform sampler2D tex, grow;
uniform float g, mode, time, ground, alpha, sway, seed, dis;
varying vec2 vUv;
varying float vY;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * noise(p); p *= 2.03; a *= .5; } return s; }
void main() {
  vec2 uv = vUv;
  float h = 1. - uv.y;                                   // 0 at the ground, 1 at the crown top
  // a slow breeze: the crown moves, the trunk does not
  uv.x += (sin(time * .7 + h * 2.6 + seed) * .7 + sin(time * 1.9 + h * 7. + seed * 3.) * .3) * sway * h * h;
  vec4 c = texture2D(tex, uv);                           // grey ink + alpha, premultiplied
  float d = texture2D(grow, uv).r;                       // 0 at the root flare, 1 at the furthest twig
  float m, fresh;
  if (mode < .5) {                                       // Grow: along the branches, root to tip
    float n = noise(uv * 90.) - .5;
    float front = g * 1.06;
    m = 1. - smoothstep(front - .035, front, d + n * .02);
    fresh = smoothstep(front - .16, front - .01, d) * m;
  } else if (mode < 1.5) {                               // Seep: ink bleeding up through paper
    float n = fbm(uv * 5. + seed) - .5;
    float front = g * 1.25 - .02;
    float dd = mix(d, h, .35) + n * .22;
    m = 1. - smoothstep(front - .14, front, dd);
    fresh = smoothstep(front - .3, front - .02, dd) * m;
  } else {                                               // Rise: the whole tree, no growth
    m = smoothstep(0., .6, g);
    fresh = 0.;
  }
  // dissolve: the tree breaks into grains, crown a little ahead of the trunk
  if (dis > 0.) {
    float grain = noise(uv * 260. + seed) * .55 + fbm(uv * 9. + seed * 2.) * .45;
    float k = grain * .8 + (1. - h) * .2;
    float edge = dis * 1.2 - .1;
    m *= smoothstep(edge - .06, edge + .06, k);
  }
  float soil = 1. - smoothstep(ground - 3., ground + 9., vY);   // nothing shows below the ground
  vec3 moss = vec3(.49, .61, .34);
  vec3 wash = vec3(.55, .47, .36);
  bool seep = mode > .5 && mode < 1.5;
  c.rgb = mix(c.rgb, (seep ? wash : moss) * c.a, fresh * (seep ? .7 : .55));
  if (seep) c *= mix(1., .55, fresh);                            // the wet edge is paler
  gl_FragColor = c * m * soil * alpha;
}`

const clamp01 = (x: number) => Math.min(Math.max(x, 0), 1)
const step = (a: number, b: number, x: number) => clamp01((x - a) / (b - a))
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3)
const FULL: Look = {g: 1, rise: 0, scl: 1, alpha: 1}

export function initSpeciesGrowth() {
  const section = document.querySelector<HTMLElement>('[data-species-growth]')
  if (!section) return
  const trees: Tree[] = JSON.parse(section.querySelector('[data-growth-trees]')!.textContent!)
  const track = section.querySelector<HTMLElement>('[data-growth-track]')!
  const stage = section.querySelector<HTMLElement>('[data-growth-stage]')!
  const canvas = section.querySelector<HTMLCanvasElement>('[data-growth-canvas]')!
  const fallback = section.querySelector<HTMLImageElement>('[data-growth-fallback]')!
  const fields = Array.from(section.querySelectorAll<HTMLElement>('[data-field]'))
  const N = trees.length
  const reduced = !motionOk
  const phone = matchMedia(PHONE)
  const effect = new URLSearchParams(location.search).get('effect')
  const mode = effect === 'seep' ? 1 : effect === 'rise' ? 2 : 0

  /* ---------- Text: species, botanical name and tag slide in line by line ---------- */
  let shown = -1
  function setText(i: number, dir: number) {
    if (i === shown) return
    const tree = trees[i]
    for (const field of fields) {
      const text = tree[field.dataset.field as 'species' | 'botanical' | 'tag']
      const old = field.querySelector('span:last-child') as HTMLElement
      if (shown < 0 || reduced) {
        old.textContent = text
        continue
      }
      if (old.textContent === text) continue
      const next = document.createElement('span')
      next.textContent = text
      next.className = dir > 0 ? 'out-down' : 'out-up'
      field.appendChild(next)
      next.getBoundingClientRect()
      next.className = ''
      old.className = dir > 0 ? 'out-up' : 'out-down'
      setTimeout(() => old.remove(), 1000)
    }
    shown = i
  }
  setText(0, 1)

  /* ---------- WebGL ---------- */
  const gl = canvas.getContext('webgl', {premultipliedAlpha: true, antialias: false, alpha: true})
  if (!gl) {
    section.classList.add('no-gl')
    fallback.src = trees[0].src
  }
  const loc: Record<string, WebGLUniformLocation | null> = {}
  if (gl) {
    const shader = (type: number, src: string) => {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s))
      return s
    }
    const prog = gl.createProgram()!
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, VS))
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FS))
    gl.linkProgram(prog)
    gl.useProgram(prog)
    for (const n of ['res', 'anchor', 'size', 'rise', 'scl', 'tex', 'grow', 'g', 'mode', 'time', 'ground', 'alpha', 'sway', 'seed', 'dis']) loc[n] = gl.getUniformLocation(prog, n)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW)
    const p = gl.getAttribLocation(prog, 'p')
    gl.enableVertexAttribArray(p)
    gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0)
    gl.uniform1i(loc.tex, 0)
    gl.uniform1i(loc.grow, 1)
    gl.uniform1f(loc.mode, mode)
    gl.uniform1f(loc.sway, reduced ? 0 : 0.006)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
  }

  /* ---------- Loading: the tree on show and the next, decoded in a worker ---------- */
  const loaded = new Map<number, Loaded | 'loading'>()
  let worker: Worker | null = null
  function texture(format: number, w: number, h: number, data: Uint8Array) {
    const t = gl!.createTexture()!
    gl!.bindTexture(gl!.TEXTURE_2D, t)
    gl!.texImage2D(gl!.TEXTURE_2D, 0, format, w, h, 0, format, gl!.UNSIGNED_BYTE, data)
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, gl!.LINEAR)
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MAG_FILTER, gl!.LINEAR)
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_S, gl!.CLAMP_TO_EDGE)
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_T, gl!.CLAMP_TO_EDGE)
    return t
  }
  // The scan file that covers the widest the tree can be drawn here, in device pixels
  function scanFor(t: Tree) {
    if (!W) return t.src
    const widest = (phone.matches ? W * 1.05 : Math.min(W * 0.48, 760)) * dpr
    return widest <= 820 ? t.small : t.src
  }
  function ensure(k: number) {
    if (!gl || k < 0 || k >= N || loaded.has(k)) return
    if (!worker) {
      worker = new Worker(new URL('./decode-worker.ts', import.meta.url), {type: 'module'})
      worker.onmessage = (event: MessageEvent<{k: number; ink?: Uint8Array; iw: number; ih: number; map?: Uint8Array; mw: number; mh: number; error?: string}>) => {
        const {k, ink, map, error} = event.data
        if (loaded.get(k) !== 'loading') return // evicted while it decoded
        if (error || !ink || !map) {
          console.error('growing trees:', error)
          loaded.delete(k)
          return
        }
        const d = event.data
        loaded.set(k, {tex: texture(gl.LUMINANCE_ALPHA, d.iw, d.ih, ink), grow: texture(gl.LUMINANCE, d.mw, d.mh, map)})
        dirty = true
        wake()
      }
    }
    loaded.set(k, 'loading')
    worker.postMessage({k, src: scanFor(trees[k]), grow: trees[k].grow})
  }
  // keep the trees either side of the one on show, so scrolling back and forth doesn't reload
  function evict(keepFrom: number, keepTo: number) {
    for (const [k, v] of loaded) {
      if (k >= keepFrom && k <= keepTo) continue
      if (v !== 'loading') {
        gl!.deleteTexture(v.tex)
        gl!.deleteTexture(v.grow)
      }
      loaded.delete(k)
    }
  }

  /* ---------- Layout: Figma 1440 × 928. Tree centred on x 708, standing on y 781, up to 535 tall ---------- */
  let W = 0
  let H = 0
  let dpr = 1
  let origin = {x: 0, y: 0}
  let cw = 0
  let ch = 0
  function box(t: Tree) {
    const small = phone.matches
    const ground = small ? H - 150 : H * (781 / 928)
    const cx = small ? W / 2 : W * (708 / 1440)
    const fit = (tr: Tree) => {
      const maxH = (small ? Math.min(H * 0.45, ground - 260) : H * (535 / 928)) * tr.rel
      const maxW = small ? W * 1.05 : Math.min(W * 0.48, 760)
      let h = maxH
      let w = h * tr.aspect
      if (w > maxW) {
        w = maxW
        h = w / tr.aspect
      }
      return {w, h}
    }
    // every trunk stands on the same line: where the white oak (T51) trunk falls when it is centred
    const base = trees.find((x) => x.tag === 'T51') ?? trees[0]
    const trunkX = cx + (base.trunk - 0.5) * fit(base).w
    const {w, h} = fit(t)
    return {cx: trunkX - (t.trunk - 0.5) * w, ground, w, h}
  }
  // The canvas covers only where trees can be: the union of every tree's box, plus a little air
  function resize() {
    W = stage.clientWidth
    H = stage.clientHeight
    dpr = Math.min(devicePixelRatio || 1, MAX_DPR)
    let left = Infinity
    let right = -Infinity
    let top = Infinity
    let bottom = -Infinity
    for (const t of trees) {
      const b = box(t)
      left = Math.min(left, b.cx - b.w / 2)
      right = Math.max(right, b.cx + b.w / 2)
      top = Math.min(top, b.ground - b.h)
      bottom = Math.max(bottom, b.ground + 12)
    }
    const air = 12
    origin = {x: Math.floor(Math.max(0, left - air)), y: Math.floor(Math.max(0, top - air))}
    cw = Math.ceil(Math.min(W, right + air) - origin.x)
    ch = Math.ceil(Math.min(H, bottom) - origin.y)
    Object.assign(canvas.style, {left: `${origin.x}px`, top: `${origin.y}px`, width: `${cw}px`, height: `${ch}px`})
    canvas.width = Math.round(cw * dpr)
    canvas.height = Math.round(ch * dpr)
    dirty = true
  }

  /* ---------- Scroll: which tree, and how far through the change ---------- */
  let target = 0
  let current = 0
  let enter = 0
  let enterTarget = 0
  /* ---------- Folding away once seen ---------- */
  const FOLDED = 'qpn-growth-folded'
  let folded = false
  const growing = () => document.documentElement.dataset.species === 'growing'
  // Change the track's height while keeping whatever is on screen where it is
  function setFolded(on: boolean) {
    if (on === folded) return
    const before = track.offsetHeight
    const y0 = scrollY
    const above = track.getBoundingClientRect().top + scrollY + before <= scrollY
    folded = on
    section!.classList.toggle('is-folded', on)
    if (on) {
      target = current = N - 1
      enter = enterTarget = 1
      setText(N - 1, 1)
    }
    const shift = track.offsetHeight - before
    if (above && shift) {
      // Move the page, and the smooth scroll's own position and destination, by the same amount,
      // so a glide in progress carries on from where it was without a jump
      scrollTo(0, y0 + shift)
      if (lenis) {
        const l = lenis as unknown as {animatedScroll: number; targetScroll: number; animate: {from: number; to: number; value: number}}
        l.animatedScroll += shift
        l.targetScroll += shift
        l.animate.from += shift
        l.animate.to += shift
        l.animate.value += shift
        lenis.resize()
      }
    }
    dirty = true
    ScrollTrigger.refresh()
  }
  // Watched on every scroll, apart from the drawing loop (which sleeps off screen): once the
  // section's end has gone past the top it counts as seen, and it folds at the next quiet moment,
  // or at once if the visitor is already heading back up towards it
  let seen = !!sessionStorage.getItem(FOLDED)
  function watchFold() {
    if (folded || reduced || !growing() || !track.offsetHeight) return
    const r = track.getBoundingClientRect()
    if (r.bottom <= 0 && !seen) {
      seen = true
      sessionStorage.setItem(FOLDED, '1')
    }
    if (!seen || r.bottom > 0) return
    const heading = lenis ? lenis.direction : 0
    if (!lenis?.isScrolling || (heading < 0 && r.bottom > -innerHeight * 1.5)) setFolded(true)
  }
  if (lenis) lenis.on('scroll', watchFold)
  else addEventListener('scroll', watchFold, {passive: true})
  setInterval(watchFold, 500)
  function readScroll() {
    if (folded) return
    const r = track.getBoundingClientRect()
    const vh = innerHeight
    // the first tree starts growing as the section arrives and is grown three quarters of the
    // way through the lead (pacing.ts), then holds before the first change
    const lead = vh * LEAD
    const span = r.height - vh - lead
    target = clamp01((-r.top - lead) / span) * (N - 1)
    enterTarget = step(-vh * 0.25, lead * 0.75, -r.top)
  }

  // A dry leaf as each tree's reveal begins (components/sound.ts, only while sound is on): once as
  // the first tree starts growing in, then at the start of each next tree's growth, and scrolling
  // back up, as the previous tree starts to come back. It follows what is drawn (enter and current,
  // which ease after the scroll), and fires REVEAL_AT of the way into the growth (see arriving():
  // growth runs over 8-100% of a tree's arrival) or, going back, as the old tree's break-up first
  // starts to undo (leaving(): 5-90% of the change). sound.ts starts the file just before its
  // loudest moment, so the rustle peaks right there. A point that has played waits until the
  // scroll has clearly backed off (RE_ARM) before it can play again, so jitter plays nothing; a fast
  // scroll past several trees plays one leaf, and never two within 400 ms.
  const REVEAL_AT = 0.03
  const GROW_AT = 0.08 + 0.92 * REVEAL_AT // arrival progress where growth is REVEAL_AT along
  const BACK_AT = 0.05 + 0.85 * (1 - REVEAL_AT) // change progress where the old tree starts to return
  const DOWN = 0.12 + 0.76 * GROW_AT // as a fraction of a tree's scroll (the change runs over 12-88%)
  const UP = 0.12 + 0.76 * BACK_AT
  const RE_ARM = 0.12
  let leafFrom = -1
  let enterFrom = -1
  let lastLeaf = 0
  const spent = new Set<string>()
  function rustle() {
    if (folded || !growing() || !track.offsetHeight) return
    const from = leafFrom
    const enterWas = enterFrom
    leafFrom = current
    enterFrom = enter
    if (from < 0) return
    let play = false
    // the first tree growing in
    if (enterWas < GROW_AT && enter >= GROW_AT && !spent.has('first')) (spent.add('first'), (play = true))
    if (enter < GROW_AT - RE_ARM) spent.delete('first')
    for (let k = 0; k < N - 1; k++) {
      const down = k + DOWN
      const up = k + UP
      if (from < down && current >= down && !spent.has(`d${k}`)) (spent.add(`d${k}`), (play = true))
      if (from > up && current <= up && !spent.has(`u${k}`)) (spent.add(`u${k}`), (play = true))
      if (current < down - RE_ARM) spent.delete(`d${k}`)
      if (current > up + RE_ARM) spent.delete(`u${k}`)
    }
    const now = performance.now()
    if (!play || now - lastLeaf < 400) return
    lastLeaf = now
    dispatchEvent(new CustomEvent('qpn:click', {detail: 'leaf'}))
  }


  function arriving(p: number): Look {
    if (mode === 2) return {g: 1, rise: (1 - easeOut(p)) * 1.02, scl: 1, alpha: 1}
    return {g: ease(step(0.08, 1, p)), rise: (1 - easeOut(step(0, 0.35, p))) * 0.28, scl: 0.92 + 0.08 * easeOut(p), alpha: 1}
  }
  function leaving(p: number): Look {
    if (mode === 2) return {g: 1, rise: ease(p) * 1.02, scl: 1, alpha: 1}
    return {g: 1, dis: p, rise: 0, scl: 1, alpha: 1}
  }

  function drawTree(i: number, look: Look) {
    const t = loaded.get(i)
    if (!t || t === 'loading') return
    const b = box(trees[i])
    gl!.activeTexture(gl!.TEXTURE0)
    gl!.bindTexture(gl!.TEXTURE_2D, t.tex)
    gl!.activeTexture(gl!.TEXTURE1)
    gl!.bindTexture(gl!.TEXTURE_2D, t.grow)
    gl!.uniform2f(loc.anchor, b.cx - origin.x, b.ground - origin.y)
    gl!.uniform2f(loc.size, b.w, b.h)
    gl!.uniform1f(loc.ground, b.ground - origin.y)
    gl!.uniform1f(loc.rise, look.rise * b.h)
    gl!.uniform1f(loc.scl, look.scl)
    gl!.uniform1f(loc.g, look.g)
    gl!.uniform1f(loc.alpha, look.alpha)
    gl!.uniform1f(loc.seed, i * 1.7)
    gl!.uniform1f(loc.dis, look.dis ?? 0)
    gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4)
  }

  /* ---------- Frames: only while the section is on screen ---------- */
  let raf = 0
  let running = false
  let last = 0
  let lastDraw = 0
  let dirty = true
  let visible = false
  function wake() {
    if (running || !visible) return
    running = true
    last = performance.now()
    raf = requestAnimationFrame(frame)
  }
  function sleep() {
    running = false
    cancelAnimationFrame(raf)
  }

  function frame(now: number) {
    raf = requestAnimationFrame(frame)
    readScroll()
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    const before = current + enter
    current += (target - current) * (reduced ? 1 : 1 - Math.exp(-dt * 7))
    enter += (enterTarget - enter) * (reduced ? 1 : 1 - Math.exp(-dt * 5))
    if (Math.abs(target - current) < 1e-4) current = target
    if (Math.abs(enterTarget - enter) < 1e-4) enter = enterTarget
    rustle()
    const moving = current + enter !== before

    const i = Math.min(Math.floor(current), N - 2)
    const f = current - i
    // each tree holds for the first and last stretch of its scroll; the change runs in the middle
    const t = step(0.12, 0.88, f)
    const idx = t > 0.5 ? i + 1 : i
    if (idx !== shown) setText(idx, idx > shown ? 1 : -1)

    if (!gl) {
      if (!fallback.src.endsWith(trees[idx].src)) fallback.src = trees[idx].src
      return
    }
    ensure(i)
    ensure(i + 1)
    evict(i - 1, i + 2)

    // At rest: reduced motion draws only when something changed; otherwise the breeze at 30 fps
    if (!moving && !dirty) {
      if (reduced || now - lastDraw < IDLE_FRAME - 2) return
    }
    dirty = false
    lastDraw = now

    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniform2f(loc.res, cw, ch)
    gl.uniform1f(loc.time, now / 1000)

    if (reduced) drawTree(idx, FULL)
    else if (t <= 0.001) drawTree(i, i === 0 ? arriving(enter) : FULL)
    else if (t >= 0.999) drawTree(i + 1, FULL)
    else {
      // the old tree breaks up while the next one comes up through it
      drawTree(i, leaving(step(0.05, 0.9, t)))
      drawTree(i + 1, arriving(t))
    }
  }

  resize()
  if (!reduced && growing() && sessionStorage.getItem(FOLDED)) setFolded(true)
  readScroll()
  current = target
  enter = enterTarget
  new ResizeObserver(() => resize()).observe(stage)
  phone.addEventListener('change', resize)
  new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting
      if (visible) {
        dirty = true
        wake()
      } else sleep()
    },
    {rootMargin: '25% 0px'},
  ).observe(section)
  // Fetch the first tree while the visitor is still a screen or so above, so it's ready to grow
  const early = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return
      ensure(0)
      early.disconnect()
    },
    {rootMargin: '150% 0px'},
  )
  early.observe(section)

  // Swapped out for the cards (developer menu): stop and let the textures go
  addEventListener('qpn:variant', (event) => {
    // switching the Species variant opens it again
    if ((event as CustomEvent<{key: string}>).detail?.key === 'species') {
      sessionStorage.removeItem(FOLDED)
      seen = false
      if (folded && growing()) setFolded(false)
      else folded = false
      section.classList.remove('is-folded')
    }
    if (section.offsetParent !== null) return
    sleep()
    visible = false
    if (gl) evict(Infinity, -Infinity)
  })

  // test hook: freeze at a point in the sequence (0 = first tree, N-1 = last)
  ;(window as Window & {__qpnGrowth?: object}).__qpnGrowth = {
    state: () => ({visible, running, target, current, enter, enterTarget}),
    set(v: number) {
      target = current = v
      enter = enterTarget = 1
      dirty = true
    },
  }
}
