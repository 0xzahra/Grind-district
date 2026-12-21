import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export const STUDIO_STONE = 0xe9d8bc
export const STUDIO_BRASS = 0xd4b475
export const STUDIO_GLASS = 0x468770
export const STUDIO_FRAME = 0x18392e

/** Face-local arched masonry and a fine inset, turned to any entrance. Each material is batched. */
export function studioPortal(x: number, z: number, yaw: number, radius: number, spring: number, base = 0) {
  const group = new THREE.Group()
  group.name = 'studio-limestone-portal'
  group.position.set(x, 0, z)
  group.rotation.y = yaw
  const thickness = 0.24
  const arch = (inner: number, outer: number, depth: number, front: number) => {
    const shape = new THREE.Shape().absarc(0, spring, outer, 0, Math.PI, false)
    shape.lineTo(-inner, spring)
    shape.absarc(0, spring, inner, Math.PI, 0, true)
    shape.closePath()
    return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 22 }).translate(0, 0, front)
  }
  const pierHeight = spring - base
  const limestone: THREE.BufferGeometry[] = [arch(radius, radius + thickness, 0.29, -0.16)]
  const gold: THREE.BufferGeometry[] = [arch(radius + 0.075, radius + 0.112, 0.025, 0.13)]
  for (const side of [-1, 1]) {
    const at = side * (radius + thickness / 2)
    limestone.push(new THREE.BoxGeometry(thickness, pierHeight, 0.29).translate(at, base + pierHeight / 2, -0.015))
    limestone.push(new THREE.BoxGeometry(0.33, 0.16, 0.32).translate(at, spring - 0.08, 0))
    gold.push(new THREE.BoxGeometry(0.037, pierHeight - 0.16, 0.025).translate(side * (radius + 0.0935), base + (pierHeight - 0.16) / 2, 0.143))
  }
  for (const [pieces, color, metallic] of [[limestone, STUDIO_STONE, false], [gold, STUDIO_BRASS, true]] as const) {
    const geometry = mergeGeometries(pieces.map(p => p.index ? p.toNonIndexed() : p))!
    const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color, roughness: metallic ? 0.46 : 0.83, metalness: metallic ? 0.42 : 0, emissive: metallic ? 0x31240f : 0x1d160e, emissiveIntensity: .17 }))
    mesh.receiveShadow = true
    group.add(mesh)
  }
  return group
}

/** Staggered limestone slabs. Drawing bounds are clipped so no stones spill over the kerbs. */
export function paintStudioPavers(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, unit: number) {
  if (w <= 0 || h <= 0) return
  const row = unit * 0.56
  const colors = ['#d9c7aa', '#deceb3', '#d4c3aa', '#e3d4ba', '#dcc9ae', '#d5c7b2', '#e5d7c0']
  g.save()
  g.beginPath(); g.rect(x, y, w, h); g.clip()
  g.fillStyle = '#aea08b'; g.fillRect(x, y, w, h)
  for (let j = Math.floor(y / row); j * row < y + h; j++) {
    const offset = j % 2 * unit / 2
    for (let i = Math.floor((x - offset) / unit); i * unit + offset < x + w; i++) {
      const atX = i * unit + offset, atY = j * row
      g.fillStyle = colors[(Math.abs(Math.imul(i, 4057) ^ Math.imul(j, 2833)) % colors.length)]!
      g.fillRect(atX, atY, unit - 0.74, row - 0.74)
      g.fillStyle = '#fff4d540'; g.fillRect(atX, atY, unit - 0.74, 0.65)
    }
  }
  g.restore()
}

/** Palm silhouettes reuse existing tree positions/colliders; the whole avenue costs two draws. */
export function studioPalms(scene: THREE.Scene, spots: ReadonlyArray<readonly [number, number, number]>) {
  if (!spots.length) return
  const bark: THREE.BufferGeometry[] = []
  const vertices: number[] = [], colors: number[] = []
  const leafTones = [0x20492a, 0x326138, 0x457943, 0x648a48].map(c => new THREE.Color(c))
  for (const [x, z, scale] of spots) {
    const h = 5.05 * scale
    const phase = (x * 17 + z * 31) % 7
    for (let i = 0; i < 12; i++) {
      const t = i / 12, radius = (.17 - .061 * t) * scale
      bark.push(new THREE.CylinderGeometry(radius * 1.06, radius, h / 12 + .012, 9).translate(x, h * (i + .5) / 12, z))
    }
    for (let i = 0; i < 11; i++) {
      const angle = phase + i * 2.39996, dx = Math.cos(angle), dz = Math.sin(angle)
      const length = (i < 7 ? 2.08 : 1.54) * scale
      const spine = (t: number) => [x + dx * length * t, h + Math.sin(t * Math.PI * .82) * scale * (i < 7 ? .8 : 1.22) - t * t * scale * (i < 7 ? .91 : .24), z + dz * length * t] as const
      for (let j = 0; j < 9; j++) {
        const t = .16 + j * .083, a = spine(t), b = spine(t + .104)
        const f = Math.sin(t * Math.PI) * .42 * scale
        for (const side of [-1, 1]) {
          vertices.push(...a, ...b, b[0] + dx * .15 - dz * side * f, b[1] - f * .82, b[2] + dz * .15 + dx * side * f)
          const c = leafTones[(i + j + (side === 1 ? 1 : 0)) % leafTones.length]!
          for (let k = 0; k < 3; k++) colors.push(c.r, c.g, c.b)
        }
      }
    }
  }
  const trunks = new THREE.Mesh(mergeGeometries(bark.map(g => g.toNonIndexed()))!, new THREE.MeshStandardMaterial({ color: 0x9b805c, roughness: .94 }))
  const fronds = new THREE.BufferGeometry()
  fronds.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
  fronds.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  fronds.computeVertexNormals()
  const foliage = new THREE.Mesh(fronds, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .86, side: THREE.DoubleSide }))
  for (const mesh of [trunks, foliage]) { mesh.castShadow = true; mesh.receiveShadow = true; scene.add(mesh) }
}
