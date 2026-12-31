import * as THREE from 'three'
import { fitWorkstationTech } from './studioWorkstationTech.ts'

/**
 * Studio finish for the existing Trading Floor's corner office. New solid pieces stay on the surrounding
 * walls, within the existing glass/desk envelope or out of reach above it; the original layout and
 * collision table own all movement. The materials are batched (one draw each) and share the room's lights.
 */
export function addStudioTradingNook(room: THREE.Group, w: number, d: number, desks: readonly (readonly [number, number, number?])[]) {
  fitWorkstationTech(room, desks)
  const group = new THREE.Group()
  group.name = 'Studio trading practice alcove'
  room.add(group)
  const limestone = new THREE.MeshStandardMaterial({ color: 0xe6d2af, roughness: 0.72 })
  const emerald = new THREE.MeshStandardMaterial({ color: 0x133c30, roughness: 0.73 })
  const oak = new THREE.MeshStandardMaterial({ color: 0x644d37, roughness: 0.81 })
  const brass = new THREE.MeshStandardMaterial({ color: 0xc9a96a, metalness: 0.32, roughness: 0.51 })
  const glow = new THREE.MeshBasicMaterial({ color: 0xffe5bd })
  type Part = [x: number, y: number, z: number, width: number, height: number, depth: number]
  const parts = new Map<THREE.Material, Part[]>()
  const block = (material: THREE.Material, ...part: Part) => {
    const batch = parts.get(material) ?? []
    batch.push(part)
    parts.set(material, batch)
  }
  const west = w / 2 - 3.5, east = w / 2, south = d / 2, north = south - 4
  const cabinet = east - 1.6, desk = south - 1.4

  // Faceted desk cap follows the original 1.6 x .8 m desk footprint. No new standing obstacles.
  block(limestone, cabinet, .761, desk, 1.595, .029, .795)
  block(brass, cabinet, .744, desk, 1.604, .012, .804)
  block(oak, cabinet, .37, desk - .397, 1.45, .63, .012)
  for (let n = 0; n < 17; n++) {
    block(brass, cabinet + (n - 8) * .083, .36, desk - .405, .013, .49, .014)
  }

  // Recessed glazing trim. Stop at the current pane edges; no rails across the open approach.
  for (const y of [.055, .78, 2.55]) {
    block(brass, west, y, south - 2, .075, .043, 4)
    if(y>2.5) block(brass,east-1.7,y,north,3.4,.043,.075)
    else for(const side of [-1,1])block(brass,east-1.7+side*1.2,y,north,1.0,.043,.075)
  }
  for (const z of [north + .014, south - 1.32, south - .026]) {
    block(brass, west, 1.3, z, .075, 2.6, .055)
  }
  for (const x of [west + .06, east - .11,east-2.4,east-1.0]) {
    block(brass, x, 1.3, north, .055, 2.6, .075)
  }
  block(emerald, west, .36, south - 2, .054, .61, 3.95)
  for(const side of [-1,1])block(emerald,east-1.7+side*1.2,.36,north,1.0,.61,.054)

  // Tall back treatment belongs to the south wall, leaving the practice desk and chair in place.
  block(limestone, cabinet, 1.505, south - .025, 3.05, 2.71, .05)
  for (const x of [east - 2.99, east - .22]) {
    block(emerald, x, 1.38, south - .055, .31, 2.55, .06)
    block(brass, x, 1.38, south - .088, .02, 2.43, .012)
  }
  block(emerald, cabinet, 1.79, south - .064, 2.16, 1.32, .058)
  block(brass, cabinet, 2.56, south - .11, 2.18, .075, .14)
  block(glow, cabinet, 2.516, south - .13, 2.03, .015, .063)

  // The chart wall is recessed in the same brass trim. Do not cover/replace its existing screens.
  const market = -d / 2 + .065
  for (const y of [.49, 3.095]) block(brass, .1, y, market, 15.09, .046, .05)
  for (const x of [-7.43, 7.63]) block(brass, x, 1.79, market, .046, 2.6, .05)

  const geometry = new THREE.BoxGeometry(1, 1, 1)
  const matrix = new THREE.Matrix4()
  for (const [material, batch] of parts) {
    const mesh = new THREE.InstancedMesh(geometry, material, batch.length)
    batch.forEach(([x, y, z, width, height, depth], index) => {
      matrix.makeScale(width, height, depth).setPosition(x, y, z)
      mesh.setMatrixAt(index, matrix)
    })
    mesh.receiveShadow = material !== glow
    group.add(mesh)
  }

  const canvas = document.createElement('canvas')
  canvas.width = 768
  canvas.height = 448
  const g = canvas.getContext('2d')!
  g.fillStyle = '#0a2c21'
  g.fillRect(0, 0, 768, 448)
  g.strokeStyle = '#c9a96a'
  g.lineWidth = 4
  g.strokeRect(15, 15, 738, 418)
  g.textAlign = 'center'
  g.fillStyle = '#e4c483'
  g.font = '600 29px sans-serif'
  g.fillText('T R A D I N G   F L O O R', 384, 105)
  g.fillStyle = '#f8f4e8'
  g.font = '600 78px Georgia, serif'
  g.fillText('Practice planning', 384, 210)
  g.fillStyle = '#c9a96a'
  g.fillRect(76, 256, 616, 2)
  g.fillStyle = '#f8f4e8'
  g.font = '600 30px sans-serif'
  g.fillText('SET RISK  ·  CHECK SIZE  ·  REVIEW', 384, 324)
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  const plaque = new THREE.Mesh(new THREE.PlaneGeometry(2.09, 1.22), new THREE.MeshBasicMaterial({ map }))
  plaque.position.set(cabinet, 1.79, south - .095)
  plaque.rotation.y = Math.PI
  group.add(plaque)
}
