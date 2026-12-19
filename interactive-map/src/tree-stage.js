// One WebGL canvas that draws a single tree in several places at once (the homepage species
// cards): one renderer, scissored to each place, like the map's Model library. Lit like the
// map's Render style: a low warm sun behind and to the left, a soft shadow on a pale ground,
// and a transparent background so whatever is under the canvas shows through.
//
// createTreeStage(canvas, models) → {draw(views), size(width, height), dispose()}
//   views: [{name, x, y, width, height, clip: {x, y, width, height}, yaw, opacity}] in CSS pixels
//   from the canvas' top left; clip is the visible part (cards slide away under the nav rail).
import * as THREE from 'three'

// Greens stay muted: the species tints, with some of their colour taken out
const mute = (hex) => {
  const c = new THREE.Color(hex), hsl = {}
  c.getHSL(hsl)
  return c.setHSL(hsl.h, hsl.s * 0.55, Math.min(0.66, hsl.l * 1.2))
}

const radial = (inner, outer) => {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  gr.addColorStop(0, '#fff')
  gr.addColorStop(inner, '#fff')
  gr.addColorStop(outer, '#000')
  g.fillStyle = gr
  g.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(c)
}

export function createTreeStage(canvas, models) {
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true, premultipliedAlpha: true})
  renderer.setPixelRatio(Math.min(2, devicePixelRatio))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.setClearColor(0x000000, 0)
  renderer.setScissorTest(true)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap

  const scene = new THREE.Scene()
  scene.add(new THREE.HemisphereLight('#e4eaf2', '#7d8574', 2.9))
  const sun = new THREE.DirectionalLight('#ffe7c6', 2.8)
  sun.position.set(-4.4, 3.4, -1.6)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  Object.assign(sun.shadow.camera, {left: -3, right: 3, top: 3, bottom: -3, near: 0.5, far: 14})
  sun.shadow.bias = -0.0006
  sun.shadow.normalBias = 0.02
  sun.shadow.radius = 4
  scene.add(sun)
  // A little light from the front, so the side facing the viewer isn't all shadow
  const fill = new THREE.DirectionalLight('#fff6e4', 0.8)
  fill.position.set(2, 3, 5)
  scene.add(fill)

  // Pale ground that fades out at its edge, and the shadow on it
  const groundAlpha = radial(0.45, 1)
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(2.6, 48).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({color: '#e6e0d8', alphaMap: groundAlpha, transparent: true, depthWrite: false}),
  )
  ground.renderOrder = -2
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(2.6, 48).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({color: '#4a5444', opacity: 0.22, depthWrite: false}))
  shadow.position.y = 0.002
  shadow.receiveShadow = true
  shadow.renderOrder = -1
  scene.add(ground, shadow)

  const woodMat = new THREE.MeshLambertMaterial({color: '#6a5644'})
  const loader = new THREE.TextureLoader()
  const textures = new Map()
  const texture = (url) => {
    if (!textures.has(url)) {
      const t = loader.load(url, () => onTexture())
      t.colorSpace = THREE.SRGBColorSpace
      t.anisotropy = 4
      textures.set(url, t)
    }
    return textures.get(url)
  }
  let onTexture = () => {}

  // One holder per species, shown only while its card is drawn
  const holders = new Map()
  const holder = (name) => {
    if (holders.has(name)) return holders.get(name)
    const m = models.get(name)
    if (!m) return null
    const leaves = new THREE.MeshLambertMaterial({map: texture(m.leafMap), alphaTest: 0.5, side: THREE.DoubleSide, color: mute(m.leaf), vertexColors: m.vertexColors})
    const wood = woodMat.clone()
    const tree = new THREE.Group()
    const crown = new THREE.Mesh(m.crown, leaves), trunk = new THREE.Mesh(m.wood, wood)
    for (const mesh of [crown, trunk]) mesh.castShadow = mesh.receiveShadow = true
    tree.add(crown, trunk)
    tree.scale.set(1, m.asp, 1)
    // Size for framing: height, and the widest reach from the trunk (so any turn still fits)
    const box = new THREE.Box3().setFromObject(tree)
    const reach = Math.max(-box.min.x, box.max.x, -box.min.z, box.max.z)
    const h = {group: new THREE.Group(), tree, materials: [leaves, wood], top: box.max.y, reach}
    h.group.add(tree)
    h.group.visible = false
    scene.add(h.group)
    holders.set(name, h)
    return h
  }

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100)
  let width = 0, height = 0

  return {
    /** Called when a leaf texture arrives, so the caller can draw again. */
    set onChange(fn) {
      onTexture = fn
    },
    has: (name) => models.has(name),
    size(w, h) {
      if (w === width && h === height) return
      width = w
      height = h
      renderer.setSize(w, h, false)
    },
    draw(views) {
      renderer.setScissor(0, 0, width, height)
      renderer.setViewport(0, 0, width, height)
      renderer.clear()
      for (const v of views) {
        const h = holder(v.name)
        if (!h || v.clip.width <= 0 || v.clip.height <= 0) continue
        for (const o of holders.values()) o.group.visible = o === h
        h.group.rotation.y = v.yaw
        const fade = v.opacity < 0.999
        for (const m of h.materials) {
          if (m.transparent !== fade) {
            m.transparent = fade
            m.needsUpdate = true
          }
          m.opacity = v.opacity
        }
        ground.material.opacity = v.opacity
        shadow.material.opacity = 0.22 * v.opacity
        // Framed so the whole tree fits, seen from slightly above
        camera.aspect = v.width / v.height
        const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
        const distance = Math.max((h.top * 0.62) / tan, (h.reach * 1.12) / (tan * camera.aspect)) + h.reach
        camera.position.set(0, h.top * 0.5 + distance * 0.16, distance)
        camera.lookAt(0, h.top * 0.47, 0)
        camera.updateProjectionMatrix()
        renderer.setViewport(v.x, height - v.y - v.height, v.width, v.height)
        renderer.setScissor(v.clip.x, height - v.clip.y - v.clip.height, v.clip.width, v.clip.height)
        renderer.render(scene, camera)
      }
    },
    dispose() {
      for (const h of holders.values()) for (const m of h.materials) m.dispose()
      for (const t of textures.values()) t.dispose()
      for (const m of models.values()) {
        m.crown.dispose()
        m.wood.dispose()
      }
      groundAlpha.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
