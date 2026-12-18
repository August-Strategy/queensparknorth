const fs = require('fs')
// Run from anywhere: node prototype/reference/material-scenes/generate-stone-scenes.cjs
// The stone studies (granite, limestone) build their own geometry and shade it with a solid 3D
// shader, so they port differently from the textured studies in generate-scenes.cjs: everything from
// the noise down to stoneMat() comes over as it stands, plus the study's config and its pieces.
const path = require('path')
const ref = __dirname + '/'
const out = path.join(__dirname, '../../src/modules/materials/scenes') + '/'
const jobs = [
  {file: 'granite', title: 'Granite', body: 'GRANITE'},
  {file: 'limestone', title: 'Limestone', body: 'LIMESTONE'},
]
for (const j of jobs) {
  const html = fs.readFileSync(ref + j.file + '.html', 'utf8')
  const script = html.split('<script type="module">')[1].split('</script>')[0]
  const lines = script.split('\n')
  const idx = (pred, start = 0) => { const i = lines.findIndex((l, k) => k >= start && pred(l)); if (i < 0) throw new Error(j.file + ': marker not found'); return i }
  const a = idx((l) => l.startsWith('/* ') && l.includes('noise'))
  const b = idx((l) => l.startsWith('/* ') && l.includes(' scene */'), a)
  const cfg = lines[idx((l) => l.startsWith('const CFG = '))]
  const keyIntensity = /DirectionalLight\(0x[0-9a-f]+, ([\d.]+)\)/.exec(script)[1]
  const keyPos = /key\.position\.set\(([^)]+)\)/.exec(script)[1]
  const env = /environmentIntensity = ([\d.]+)/.exec(script)[1]
  const src = `// @ts-nocheck
// ${j.title}: the 3D material study from prototype/reference/material-scenes/${j.file}.html,
// generated from it as it stands (geometry, noise and the solid stone shader unchanged). The
// renderer, camera, lights and motion live in ../material-stage.ts; build() returns the model and
// how the original file lit and framed it. Re-run the generator rather than editing by hand.
import * as THREE from 'three'
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'

${lines.slice(a, b).join('\n')}
${cfg}

/** The stone material from plain data, so a model built in the worker can be shaded on the page (see ../scene-transfer.ts) */
export function material(data) {
  const m = stoneMat({GRANITE, LIMESTONE}[data.body], data.off, data.sat)
  m.userData.transfer = data
  // Both stones share stoneMat()'s compile hook word for word, so without their own key three would
  // reuse whichever stone's shader it compiled first for the other
  m.customProgramCacheKey = () => 'qpn-stone-' + data.body
  return m
}

export function build() {
  const piece = new THREE.Group()
  for (const p of CFG.pieces) {
    const mesh = new THREE.Mesh(stoneGeo(p.geo), material({body: '${j.body}', off: p.off, sat: CFG.sat}))
    mesh.position.set(...p.pos)
    mesh.rotation.set(...p.rot)
    mesh.castShadow = mesh.receiveShadow = true
    piece.add(mesh)
  }
  piece.position.y = CFG.y
  const deg = THREE.MathUtils.degToRad
  return {
    object: piece, az: deg(CFG.az), el: deg(CFG.el), fit: CFG.fit,
    key: {position: new THREE.Vector3(${keyPos}), intensity: ${keyIntensity}},
    fill: {color: new THREE.Color(0xffe9d6), intensity: CFG.fill},
    envIntensity: ${env}, shadow: 3,
  }
}
`
  fs.writeFileSync(out + j.file + '.ts', src)
  console.log(j.file, src.split('\n').length, 'lines')
}
