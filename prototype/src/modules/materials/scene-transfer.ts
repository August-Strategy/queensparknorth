// Moves a built material scene from the worker (./scene-worker.ts) to the page: pack() turns the
// model into plain data, typed arrays and image bitmaps that can be handed over without copying,
// and unpack() rebuilds the same three objects on the page. It covers what the brick and clay
// and stone scenes use: groups, meshes, buffer geometry, plain MeshStandardMaterials with canvas
// maps, and shader materials that say how to rebuild them (userData.transfer, handed to the scene's
// own material() on the page). Anything else throws, and the stage builds that scene on the page instead.

// three ships no types in this repo (no @types/three), so its objects are typed loosely here
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Three = any

type Vec = number[]
type TextureData = {image: ImageBitmap; wrapS: number; wrapT: number; colorSpace: string; anisotropy: number; repeat: Vec; offset: Vec}
type MaterialData = {props: Record<string, unknown>; maps: Record<string, number>; shader?: unknown}
type GeometryData = {attributes: Record<string, {array: ArrayLike<number>; itemSize: number; normalized: boolean}>; index: ArrayLike<number> | null; groups: {start: number; count: number; materialIndex: number}[]}
type NodeData = {kind: 'group' | 'mesh'; position: Vec; quaternion: Vec; scale: Vec; castShadow: boolean; receiveShadow: boolean; geometry?: number; material?: number | number[]; children: NodeData[]}
export type Packed = {
  root: NodeData
  geometries: GeometryData[]
  materials: MaterialData[]
  textures: TextureData[]
  view: {az: number; el: number; fit: number; key: {position: Vec; intensity: number}; fill: {color: number; intensity: number}; envIntensity: number; shadow: number}
}

const MAPS = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'bumpMap', 'emissiveMap', 'alphaMap']
const NUMBERS = ['roughness', 'metalness', 'opacity', 'side', 'aoMapIntensity', 'bumpScale', 'envMapIntensity', 'emissiveIntensity', 'alphaTest']
/** Largest texture side handed to the page */
const TEXTURE_MAX = 512
const FLAGS = ['vertexColors', 'transparent', 'flatShading', 'depthWrite']

/** In the worker: the scene's build() result as transferable data, and what to transfer */
export async function pack(T: Three, spec: Three): Promise<{packed: Packed; transfer: Transferable[]}> {
  const geometries: GeometryData[] = []
  const materials: MaterialData[] = []
  const textures: TextureData[] = []
  const transfer: Transferable[] = []
  const seen = new Map<unknown, number>()

  const texture = async (t: Three) => {
    if (seen.has(t)) return seen.get(t)!
    // Flipped here because a bitmap ignores the upload flip a canvas texture gets on the page.
    // The studies paint their textures at 1024 px; at card size 512 looks the same and takes a quarter of the GPU memory,
    // so they're scaled down here (painted at full size first, so pits and grain keep their scale).
    const side = Math.min(TEXTURE_MAX, t.image.width)
    const image = await createImageBitmap(t.image, {imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none', resizeWidth: side, resizeHeight: Math.round((t.image.height * side) / t.image.width), resizeQuality: 'high'})
    transfer.push(image)
    textures.push({image, wrapS: t.wrapS, wrapT: t.wrapT, colorSpace: t.colorSpace, anisotropy: t.anisotropy, repeat: t.repeat.toArray(), offset: t.offset.toArray()})
    seen.set(t, textures.length - 1)
    return textures.length - 1
  }
  const material = async (m: Three) => {
    if (seen.has(m)) return seen.get(m)!
    if (m.userData?.transfer) {
      // A shader material: only the data its scene needs to make it again goes across
      materials.push({props: {}, maps: {}, shader: m.userData.transfer})
      seen.set(m, materials.length - 1)
      return materials.length - 1
    }
    if (m.type !== 'MeshStandardMaterial' || m.onBeforeCompile !== T.Material.prototype.onBeforeCompile) throw new Error('Material the transfer does not cover: ' + m.type)
    const props: Record<string, unknown> = {color: m.color.getHex(), emissive: m.emissive.getHex(), normalScale: m.normalScale.toArray()}
    for (const key of [...NUMBERS, ...FLAGS]) props[key] = m[key]
    const maps: Record<string, number> = {}
    for (const key of MAPS) if (m[key]) maps[key] = await texture(m[key])
    materials.push({props, maps})
    seen.set(m, materials.length - 1)
    return materials.length - 1
  }
  const geometry = (g: Three) => {
    if (seen.has(g)) return seen.get(g)!
    if (Object.keys(g.morphAttributes).length) throw new Error('Morph targets are not covered')
    const attributes: GeometryData['attributes'] = {}
    for (const [name, a] of Object.entries<Three>(g.attributes)) {
      if (a.isInterleavedBufferAttribute) throw new Error('Interleaved attributes are not covered')
      attributes[name] = {array: a.array, itemSize: a.itemSize, normalized: a.normalized}
      transfer.push(a.array.buffer)
    }
    if (g.index) transfer.push(g.index.array.buffer)
    geometries.push({attributes, index: g.index ? g.index.array : null, groups: g.groups.map((x: Three) => ({...x}))})
    seen.set(g, geometries.length - 1)
    return geometries.length - 1
  }
  const node = async (o: Three): Promise<NodeData> => {
    if (!o.isMesh && !(o.isGroup || o.type === 'Object3D')) throw new Error('Object the transfer does not cover: ' + o.type)
    const data: NodeData = {
      kind: o.isMesh ? 'mesh' : 'group',
      position: o.position.toArray(),
      quaternion: o.quaternion.toArray(),
      scale: o.scale.toArray(),
      castShadow: o.castShadow,
      receiveShadow: o.receiveShadow,
      children: [],
    }
    if (o.isMesh) {
      data.geometry = geometry(o.geometry)
      data.material = Array.isArray(o.material) ? await Promise.all(o.material.map(material)) : await material(o.material)
    }
    for (const child of o.children) data.children.push(await node(child))
    return data
  }

  const root = await node(spec.object)
  // A buffer can only be handed over once
  const unique = [...new Set(transfer)]
  return {
    packed: {
      root,
      geometries,
      materials,
      textures,
      view: {az: spec.az, el: spec.el, fit: spec.fit, key: {position: spec.key.position.toArray(), intensity: spec.key.intensity}, fill: {color: spec.fill.color.getHex(), intensity: spec.fill.intensity}, envIntensity: spec.envIntensity, shadow: spec.shadow},
    },
    transfer: unique,
  }
}

/** On the page: the same spec build() would have returned, plus its textures so they can be uploaded early.
 * shader rebuilds the scene's shader materials (its material() export), when it has any. */
export function unpack(T: Three, packed: Packed, shader?: (data: unknown) => Three) {
  const textures = packed.textures.map((d) => {
    const t = new T.Texture(d.image)
    t.flipY = false
    t.wrapS = d.wrapS
    t.wrapT = d.wrapT
    t.colorSpace = d.colorSpace
    t.anisotropy = d.anisotropy
    t.repeat.fromArray(d.repeat)
    t.offset.fromArray(d.offset)
    t.needsUpdate = true
    return t
  })
  const materials = packed.materials.map((d) => {
    if (d.shader !== undefined) {
      if (!shader) throw new Error('No material() to rebuild a shader material')
      return shader(d.shader)
    }
    const {color, emissive, normalScale, ...rest} = d.props as Record<string, never>
    const m = new T.MeshStandardMaterial(rest)
    m.color.setHex(color)
    m.emissive.setHex(emissive)
    m.normalScale.fromArray(normalScale)
    for (const [key, index] of Object.entries(d.maps)) m[key] = textures[index]
    return m
  })
  const geometries = packed.geometries.map((d) => {
    const g = new T.BufferGeometry()
    for (const [name, a] of Object.entries(d.attributes)) g.setAttribute(name, new T.BufferAttribute(a.array, a.itemSize, a.normalized))
    if (d.index) g.setIndex(new T.BufferAttribute(d.index, 1))
    for (const group of d.groups) g.addGroup(group.start, group.count, group.materialIndex)
    return g
  })
  const node = (d: NodeData): Three => {
    const o = d.kind === 'mesh' ? new T.Mesh(geometries[d.geometry!], Array.isArray(d.material) ? d.material.map((i) => materials[i]) : materials[d.material!]) : new T.Group()
    o.position.fromArray(d.position)
    o.quaternion.fromArray(d.quaternion)
    o.scale.fromArray(d.scale)
    o.castShadow = d.castShadow
    o.receiveShadow = d.receiveShadow
    for (const child of d.children) o.add(node(child))
    return o
  }
  const v = packed.view
  return {
    spec: {
      object: node(packed.root),
      az: v.az,
      el: v.el,
      fit: v.fit,
      key: {position: new T.Vector3().fromArray(v.key.position), intensity: v.key.intensity},
      fill: {color: new T.Color(v.fill.color), intensity: v.fill.intensity},
      envIntensity: v.envIntensity,
      shadow: v.shadow,
    },
    textures,
  }
}
