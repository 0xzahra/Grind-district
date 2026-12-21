import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { STUDIO_BRASS, STUDIO_STONE } from './studioStreets.ts'

/** A visual vestibule, not a gate: existing walkable entrances and collision stay unchanged. */
export function studioRevolvingDoor(x: number, z: number, yaw: number, radius: number, height: number) {
  const root = new THREE.Group()
  root.name = 'studio-revolving-glass-door'
  root.position.set(x, 0, z)
  root.rotation.y = yaw
  const moving = new THREE.Group()
  moving.name = 'revolving-door-wings'
  root.add(moving)

  const brass = new THREE.MeshStandardMaterial({ color: STUDIO_BRASS, roughness: .32, metalness: .54, emissive: 0x44300f, emissiveIntensity: .32 })
  const limestone = new THREE.MeshStandardMaterial({ color: STUDIO_STONE, roughness: .6 })
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x85bca9, transparent: true, opacity: .25, roughness: .13, metalness: .08, side: THREE.DoubleSide, depthWrite: false })
  const fixedGlass = new THREE.MeshPhysicalMaterial({ color: 0xa1c6b5, transparent: true, opacity: .16, roughness: .15, side: THREE.DoubleSide, depthWrite: false })
  const light = new THREE.MeshBasicMaterial({ color: 0xffe7bd })
  const place = (host: THREE.Group, geometry: THREE.BufferGeometry, material: THREE.Material, px: number, py: number, pz: number) => {
    const mesh = new THREE.Mesh(geometry, material)
    mesh.position.set(px, py, pz)
    mesh.userData.ghost = true
    mesh.raycast = () => undefined
    host.add(mesh)
    return mesh
  }
  const post = new THREE.CylinderGeometry(.023, .023, height - .08, 8)
  place(root, new THREE.CylinderGeometry(radius + .07, radius + .07, .025, 40), limestone, 0, .145, 0)
  place(root, new THREE.CylinderGeometry(radius + .1, radius + .1, .12, 40), brass, 0, height + .06, 0)
  place(root, new THREE.CylinderGeometry(radius * .73, radius * .73, .012, 32), light, 0, height - .004, 0)
  for (const sign of [-1, 1]) {
    const start = sign > 0 ? Math.PI * .29 : Math.PI * 1.29
    place(root, new THREE.CylinderGeometry(radius, radius, height - .2, 18, 1, true, start, Math.PI * .42), fixedGlass, 0, (height + .14) / 2, 0)
    for (const theta of [start, start + Math.PI * .42]) {
      place(root, post, brass, Math.sin(theta) * radius, (height + .14) / 2, Math.cos(theta) * radius)
    }
  }
  place(root, new THREE.CylinderGeometry(.046, .046, height - .06, 12), brass, 0, (height + .14) / 2, 0)
  const span = radius - .14
  const depth = height - .29
  const panel = new THREE.PlaneGeometry(span, depth)
  const rail = new THREE.BoxGeometry(span, .033, .032)
  const grip = new THREE.CylinderGeometry(.018, .018, .39, 8)
  for (let wing = 0; wing < 3; wing++) {
    const frame = new THREE.Group()
    frame.rotation.y = wing * Math.PI * 2 / 3
    moving.add(frame)
    const center = .065 + span / 2
    place(frame, panel, glass, center, .2 + depth / 2, 0)
    place(frame, post, brass, .065 + span, (height + .14) / 2, 0)
    for (const y of [.2, .2 + depth]) place(frame, rail, brass, center, y, 0)
    place(frame, grip, brass, center + span * .24, 1.2, .036)
  }

  // Batch static and rotating pieces separately, by material, so both doors stay cheap on phones.
  const originals = new Set<THREE.BufferGeometry>()
  function batch(host: THREE.Group) {
    const groups = new Map<THREE.Material, THREE.BufferGeometry[]>()
    host.updateMatrixWorld(true)
    const inverse = host.matrixWorld.clone().invert()
    host.traverse(o => {
      if (!(o instanceof THREE.Mesh) || Array.isArray(o.material) || (host === root && o.parent !== root)) return
      originals.add(o.geometry)
      const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(inverse.clone().multiply(o.matrixWorld))
      const parts = groups.get(o.material) ?? []
      parts.push(g)
      groups.set(o.material, parts)
    })
    for (const child of [...host.children]) if (child !== moving) host.remove(child)
    let bronze: THREE.Mesh | undefined
    for (const [material, pieces] of groups) {
      const g = mergeGeometries(pieces)!
      const mesh = place(host, g, material, 0, 0, 0)
      if (material === brass) bronze = mesh
      for (const p of pieces) p.dispose()
    }
    return bronze!
  }
  const spindle = batch(root)
  batch(moving)
  for (const g of originals) g.dispose()
  // Evaluate on the static brass frame before drawing the moving wings.
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
  spindle.renderOrder = -1
  spindle.onBeforeRender = (_renderer, _scene, camera) => {
    if (reduce.matches || camera.position.distanceToSquared(root.position) > 820) return
    moving.rotation.y = (performance.now() % 18000) * Math.PI / 9000 + Math.PI / 8
    moving.updateMatrixWorld(true)
  }
  moving.rotation.y = Math.PI / 8
  return root
}
