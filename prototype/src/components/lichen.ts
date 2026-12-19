// Lichen: the hover for outlined buttons (Button.astro, variant "secondary").
//
// Growth spreads into the button from the point on its edge where the pointer crossed in, and runs
// the way the pointer was moving, with a lighter living edge and fine speckle. The label is drawn
// by the shader too, so it turns paper exactly where the growth passes under it. On leave the
// growth recedes and the plain HTML label comes back.
//
// Cost: ONE WebGL context for the whole page, however many buttons there are (browsers allow
// about 16 live contexts). The shared canvas is never on screen: each button has its own small 2D
// canvas, and while a button animates the shared one draws it and the result is copied in. At
// rest nothing is drawn and the button is plain HTML. Each button keeps one small label texture
// on the GPU once it has been hovered.
//
// Opt in with data-lichen on the element; it needs a [data-lichen-label] span and may hold one
// svg icon. Without WebGL (or if the context is lost) the button keeps its CSS hover, which only
// applies while data-lichen isn't "on". Reduced motion: the growth appears and goes at once.

/** Tuned by Gabriel in the button studies (Dec 17). */
const SETTINGS = {
  speed: 1.25, // growth speed
  recede: 1.4, // recede speed
  follow: 0.6, // how far the growth runs along the pointer's direction (0 = round spread)
  rough: 1, // edge roughness
  edge: 0.43, // living edge width
  speck: 0.25, // speckle
}
// Colours come from the Figma "lichen" tokens (--color-lichen-*, tokens.css); these are the fallbacks
const GROWTH = [0.212, 0.255, 0.137] // lichen/growth #364123
const SPECK = [0.369, 0.451, 0.271] // lichen/speck #5e7345
const LIVING_EDGE = [0.549, 0.631, 0.431] // lichen/living-edge #8ca16e
/** A colour token from :root as 0–1 floats for the shader */
const token = (name: string, fallback: number[]) => {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  return v ? rgb(hex(v)) : fallback
}
const MAX_DPR = 2

const FRAG = `precision highp float;
uniform sampler2D tx;uniform vec2 r,e,dir;uniform float g,d,follow,rough,edgeW,speck;
uniform vec3 ink,paper,growth,speckC,edgeC;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}
void main(){
  vec2 p=gl_FragCoord.xy/d;vec2 R=r/d;vec2 uv=p/R.y;vec2 E=e*R/R.y;
  float w=(fbm(uv*2.6)*.55+fbm(p*.22)*.12)*rough;
  vec2 rel=(uv-E)*vec2(1.,1.3);
  float al=dot(rel,dir);vec2 pp=rel-al*dir;
  float ahead=al>0.?al/(1.+2.5*follow):al*(1.+2.*follow);
  float dist=length(vec2(ahead,length(pp)*(1.+.6*follow)))+w;
  float reach=g*(R.x/R.y*1.15/(1.+1.2*follow)+1.3+rough*.6);
  float cover=smoothstep(reach,reach-.05,dist);
  float edge=cover*smoothstep(reach-edgeW-.001,reach-.02,dist);
  float sp=smoothstep(.62,.7,vn(p*.42))*.6+smoothstep(.7,.78,vn(p*.9+9.))*.4;
  vec3 col=mix(growth,speckC,sp*speck);
  col=mix(col,edgeC,edge*.85);
  float txt=texture2D(tx,gl_FragCoord.xy/r).a;
  vec3 label=mix(ink,paper,cover);
  float a=max(cover,txt);
  vec3 c=mix(col*cover,label,txt);
  gl_FragColor=vec4(c,a);
}`

type Item = {
  el: HTMLElement
  out: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
  tex: WebGLTexture | null
  texKey: string
  g: number
  on: boolean
  e: [number, number]
  dir: [number, number]
  ink: number[]
  paper: number[]
}

let gl: WebGLRenderingContext | null = null
let glCanvas: HTMLCanvasElement
let U: Record<string, WebGLUniformLocation | null> = {}
let failed = false
const items: Item[] = []
const live = new Set<Item>()
let raf = 0
let last = 0
// Pointer velocity, so growth can follow the direction the pointer came in from
let px = 0
let py = 0
let vx = 1
let vy = 0
const reduced = () => !document.documentElement.classList.contains('motion')

function setupGL(): boolean {
  if (gl) return true
  if (failed) return false
  glCanvas = document.createElement('canvas')
  gl = glCanvas.getContext('webgl', {alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true})
  if (!gl) return fail()
  const sh = (type: number, src: string) => {
    const s = gl!.createShader(type)!
    gl!.shaderSource(s, src)
    gl!.compileShader(s)
    return s
  }
  const prog = gl.createProgram()!
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'))
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG))
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return fail()
  gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const a = gl.getAttribLocation(prog, 'p')
  gl.enableVertexAttribArray(a)
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0)
  for (const n of ['tx', 'r', 'e', 'dir', 'g', 'd', 'follow', 'rough', 'edgeW', 'speck', 'ink', 'paper', 'growth', 'speckC', 'edgeC'])
    U[n] = gl.getUniformLocation(prog, n)
  gl.uniform1i(U.tx, 0)
  gl.uniform1f(U.follow, SETTINGS.follow)
  gl.uniform1f(U.rough, SETTINGS.rough)
  gl.uniform1f(U.edgeW, SETTINGS.edge)
  gl.uniform1f(U.speck, SETTINGS.speck)
  gl.uniform3fv(U.growth, token('--color-lichen-growth', GROWTH))
  gl.uniform3fv(U.speckC, token('--color-lichen-speck', SPECK))
  gl.uniform3fv(U.edgeC, token('--color-lichen-living-edge', LIVING_EDGE))
  glCanvas.addEventListener('webglcontextlost', () => {
    fail()
    for (const it of items) rest(it)
  })
  return true
}

function fail() {
  gl = null
  failed = true
  return false
}

const rgb = (css: string) => {
  const m = css.match(/[\d.]+/g) ?? ['0', '0', '0']
  return m.slice(0, 3).map((v) => +v / 255)
}

/** The label and icon painted into a texture (alpha = ink), at the button's size. */
function paintLabel(it: Item, w: number, h: number, d: number) {
  const label = it.el.querySelector<HTMLElement>('[data-lichen-label]')
  const icon = it.el.querySelector('svg')
  const key = [w, h, d, label?.textContent].join()
  if (it.tex && it.texKey === key) return
  const cv = document.createElement('canvas')
  cv.width = w
  cv.height = h
  const cx = cv.getContext('2d')!
  const box = it.el.getBoundingClientRect()
  const ox = box.left + it.el.clientLeft
  const oy = box.top + it.el.clientTop
  cx.scale(d, d)
  cx.fillStyle = '#000'
  cx.strokeStyle = '#000'
  if (label) {
    const cs = getComputedStyle(label)
    const lr = label.getBoundingClientRect()
    cx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
    cx.textBaseline = 'middle'
    // letterSpacing on canvas text is recent; older browsers just set it tighter
    ;(cx as CanvasRenderingContext2D & {letterSpacing?: string}).letterSpacing = cs.letterSpacing
    const text = cs.textTransform === 'uppercase' ? (label.textContent ?? '').toUpperCase() : (label.textContent ?? '')
    cx.fillText(text, lr.left - ox, lr.top - oy + lr.height / 2 + 0.5)
  }
  if (icon) {
    const ir = icon.getBoundingClientRect()
    const s = ir.width / 24
    cx.save()
    cx.translate(ir.left - ox, ir.top - oy)
    cx.lineWidth = parseFloat(icon.getAttribute('stroke-width') ?? '1.25')
    cx.lineCap = 'square'
    for (const path of icon.querySelectorAll('path')) {
      const p = new Path2D()
      p.addPath(new Path2D(path.getAttribute('d') ?? ''), new DOMMatrix([s, 0, 0, s, 0, 0]))
      cx.stroke(p)
    }
    cx.restore()
  }
  const G = gl!
  if (!it.tex) it.tex = G.createTexture()
  G.activeTexture(G.TEXTURE0)
  G.bindTexture(G.TEXTURE_2D, it.tex)
  G.pixelStorei(G.UNPACK_FLIP_Y_WEBGL, true)
  G.texImage2D(G.TEXTURE_2D, 0, G.RGBA, G.RGBA, G.UNSIGNED_BYTE, cv)
  G.texParameteri(G.TEXTURE_2D, G.TEXTURE_MIN_FILTER, G.LINEAR)
  G.texParameteri(G.TEXTURE_2D, G.TEXTURE_MAG_FILTER, G.LINEAR)
  G.texParameteri(G.TEXTURE_2D, G.TEXTURE_WRAP_S, G.CLAMP_TO_EDGE)
  G.texParameteri(G.TEXTURE_2D, G.TEXTURE_WRAP_T, G.CLAMP_TO_EDGE)
  it.texKey = key
}

function draw(it: Item) {
  const G = gl!
  const d = Math.min(devicePixelRatio || 1, MAX_DPR)
  const w = Math.max(1, Math.round(it.out.clientWidth * d))
  const h = Math.max(1, Math.round(it.out.clientHeight * d))
  if (it.out.width !== w || it.out.height !== h) {
    it.out.width = w
    it.out.height = h
  }
  if (glCanvas.width < w || glCanvas.height < h) {
    glCanvas.width = Math.max(glCanvas.width, w)
    glCanvas.height = Math.max(glCanvas.height, h)
  }
  paintLabel(it, w, h, d)
  G.bindTexture(G.TEXTURE_2D, it.tex)
  G.viewport(0, 0, w, h)
  G.clearColor(0, 0, 0, 0)
  G.clear(G.COLOR_BUFFER_BIT)
  G.uniform2f(U.r, w, h)
  G.uniform2f(U.e, it.e[0], it.e[1])
  G.uniform2f(U.dir, it.dir[0], it.dir[1])
  G.uniform1f(U.g, it.g)
  G.uniform1f(U.d, d)
  G.uniform3fv(U.ink, it.ink)
  G.uniform3fv(U.paper, it.paper)
  G.drawArrays(G.TRIANGLES, 0, 3)
  // The viewport sits at the bottom-left of the shared canvas
  it.ctx.clearRect(0, 0, w, h)
  it.ctx.drawImage(glCanvas, 0, glCanvas.height - h, w, h, 0, 0, w, h)
}

function rest(it: Item) {
  it.g = 0
  it.el.dataset.lichen = ''
  it.ctx.clearRect(0, 0, it.out.width, it.out.height)
}

function frame(now: number) {
  const dt = Math.min(0.05, (now - last) / 1000)
  last = now
  for (const it of [...live]) {
    if (!gl) break
    const target = it.on ? 1 : 0
    it.g = reduced() ? target : it.g + (target - it.g) * (1 - Math.exp(-(it.on ? 1.9 * SETTINGS.speed : 2.6 * SETTINGS.recede) * dt))
    if (!it.on && it.g < 0.002) {
      rest(it)
      live.delete(it)
      continue
    }
    draw(it)
    if (it.el.dataset.lichen !== 'on') it.el.dataset.lichen = 'on'
    if (it.on && it.g > 0.999) live.delete(it)
  }
  raf = live.size && gl ? requestAnimationFrame(frame) : 0
}

function wake(it: Item) {
  live.add(it)
  if (!raf) {
    last = performance.now()
    raf = requestAnimationFrame(frame)
  }
}

function enter(it: Item, ev?: PointerEvent) {
  if (!setupGL()) return
  const cs = getComputedStyle(it.el)
  it.ink = rgb(cs.color)
  it.paper = rgb(hex(getComputedStyle(document.documentElement).getPropertyValue('--color-paper').trim() || '#fdfcf8'))
  if (it.g < 0.08) {
    const r = it.el.getBoundingClientRect()
    if (ev) {
      // Origin: the point on the edge where the pointer crossed in. Direction: where it was heading.
      const x = (ev.clientX - r.left) / r.width
      const y = 1 - (ev.clientY - r.top) / r.height
      const ds = [x * r.width, (1 - x) * r.width, y * r.height, (1 - y) * r.height]
      const m = Math.min(...ds)
      it.e = [m === ds[0] ? 0 : m === ds[1] ? 1 : x, m === ds[2] ? 0 : m === ds[3] ? 1 : y]
      const l = Math.hypot(vx, vy)
      it.dir = l > 0.5 ? [vx / l, -vy / l] : [it.e[0] > 0.5 ? -1 : 1, 0]
    } else {
      // Keyboard focus: grow in from the left
      it.e = [0, 0.5]
      it.dir = [1, 0]
    }
  }
  it.on = true
  wake(it)
}

function leave(it: Item) {
  if (!it.on) return
  it.on = false
  if (gl) wake(it)
}

/** '#rrggbb' to 'rgb(r,g,b)'; anything else passes through */
const hex = (h: string) => {
  if (!/^#[0-9a-f]{6}$/i.test(h)) return h
  const n = parseInt(h.slice(1), 16)
  return `rgb(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255})`
}

export function initLichen() {
  const els = document.querySelectorAll<HTMLElement>('[data-lichen]:not([data-lichen-ready])')
  if (!els.length) return
  if (!items.length) {
    document.addEventListener(
      'pointermove',
      (e) => {
        const dx = e.clientX - px
        const dy = e.clientY - py
        if (Math.hypot(dx, dy) > 1) {
          vx = vx * 0.5 + dx * 0.5
          vy = vy * 0.5 + dy * 0.5
        }
        px = e.clientX
        py = e.clientY
      },
      {passive: true},
    )
  }
  for (const el of els) {
    el.dataset.lichenReady = ''
    const out = document.createElement('canvas')
    out.setAttribute('aria-hidden', 'true')
    out.className = 'lichen-canvas'
    el.prepend(out)
    const it: Item = {el, out, ctx: out.getContext('2d')!, tex: null, texKey: '', g: 0, on: false, e: [0, 0.5], dir: [1, 0], ink: [0, 0, 0], paper: [1, 1, 1]}
    items.push(it)
    el.addEventListener('pointerenter', (e) => enter(it, e))
    el.addEventListener('pointerleave', () => leave(it))
    el.addEventListener('focus', () => el.matches(':focus-visible') && enter(it))
    el.addEventListener('blur', () => leave(it))
    new ResizeObserver(() => {
      it.texKey = ''
      if (it.g > 0 && gl) draw(it)
    }).observe(el)
  }
}
