const fs = require('fs')
// Run from anywhere: node prototype/reference/material-scenes/generate-scenes.cjs
const path = require('path')
const ref = __dirname + '/'
const out = path.join(__dirname, '../../src/modules/materials/scenes') + '/'
const masonryKey = {pos: '-4.6, 12, 1.8', shadow: 2.5}
const woodKey = {pos: '-4.4, 11, 5', shadow: 3}
const jobs = [
  {file: 'brick-terracotta', name: 'brick', title: 'Brick and terracotta', from: '// Materials (each brick', to: 'cube.position.y = 0.06;', root: 'cube', view: 'const AZ = THREE.MathUtils.degToRad(41), EL = THREE.MathUtils.degToRad(31), FIT = 4.6', key: masonryKey},
  {file: 'clay-pipe', name: 'clay', title: 'Clay pipe', from: 'const std = ', to: 'pipe.rotation.set(', root: 'pipe', view: 'const AZ = THREE.MathUtils.degToRad(20), EL = THREE.MathUtils.degToRad(24), FIT = 4.0', key: masonryKey},
  {file: 'clt', name: 'clt', title: 'Cross-laminated timber', from: 'const obj = new THREE.Group();', to: null, root: 'obj', view: '', key: woodKey},
  {file: 'douglas-fir-slats', name: 'fir', title: 'Douglas fir slats', from: 'const obj = new THREE.Group();', to: null, root: 'obj', view: '', key: woodKey},
]
for (const j of jobs) {
  const html = fs.readFileSync(ref + j.file + '.html', 'utf8')
  const script = html.split('<script type="module">')[1].split('</script>')[0]
  const lines = script.split('\n')
  const idx = (pred, start = 0) => { const i = lines.findIndex((l, k) => k >= start && pred(l)); if (i < 0) throw new Error(j.file + ': marker not found'); return i }
  const topStart = idx((l) => l.startsWith("const STILL")) + 1
  const sceneAt = idx((l) => l.startsWith('/* ') && l.includes(' scene */'))
  const top = lines.slice(topStart, sceneAt)
  const a = idx((l) => l.startsWith(j.from), sceneAt)
  const b = j.to ? idx((l) => l.startsWith(j.to), a) : idx((l) => l.startsWith('scene.add(obj)'), a) - 1
  const body = lines.slice(a, b + 1).map((l) => '  ' + l)
  const src = `// @ts-nocheck
// ${j.title}: the 3D material study from prototype/reference/material-scenes/${j.file}.html,
// generated from it as it stands (noise, procedural textures and geometry unchanged). The
// renderer, camera, lights and motion live in ../material-stage.ts; build() returns the model and
// how the original file lit and framed it. Re-run the generator rather than editing by hand.
import * as THREE from 'three'
${top.join('\n')}
${j.view}

export function build() {
  // Stand-ins for the original scene's lights, so its own tweaks to them carry over
  const key = {position: new THREE.Vector3(${j.key.pos}), intensity: 6.6}
  const fill = {color: new THREE.Color(0xffe9d6), intensity: 0.07}
  const scene = {environmentIntensity: 0.2}
${body.join('\n')}
  return {object: ${j.root}, az: AZ, el: EL, fit: FIT, key, fill, envIntensity: scene.environmentIntensity, shadow: ${j.key.shadow}}
}
`
  fs.writeFileSync(out + j.name + '.ts', src)
  console.log(j.name, src.split('\n').length, 'lines')
}
