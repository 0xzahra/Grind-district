import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// Kit of two single-material meshes per bench. The feet, braces and armrests
// merge once rather than adding a draw call for each slat and fastener.
const furnitureBox = (detail:boolean) => (w: number, h: number, d: number, x: number, y: number, z: number, tilt = 0) =>
  (detail ? new RoundedBoxGeometry(w, h, d, 1, Math.min(w,h,d)*.14) : new THREE.BoxGeometry(w,h,d)).rotateX(tilt).translate(x, y, z)

function combine(parts: THREE.BufferGeometry[]) {
  const geometry = mergeGeometries(parts)!
  parts.forEach(part => part.dispose())
  geometry.computeBoundingBox()
  return geometry
}

export function studioBench(length: number, seatDepth: number, top = .5, detail=true) {
  const box = furnitureBox(detail)
  const half = length / 2
  const edge = seatDepth / 2
  const slat = (seatDepth - .036) / 4
  const seat = Array.from({ length: 4 }, (_, i) =>
    box(length, .055, slat - .012, 0, top - .0275, (i - 1.5) * slat))
  const back = [0, 1, 2, 3].map(i =>
    box(length, .063, .044, 0, top + .107 + .079 * i, -edge + .072 - .012 * i, -.15))
  const metal: THREE.BufferGeometry[] = [
    box(length * .89, .041, .058, 0, top - .081, -edge * .49),
    box(length * .89, .041, .058, 0, top - .081, edge * .49),
  ]
  for (const side of [-1, 1]) {
    const x = side * (half - .105)
    metal.push(
      box(.087, .027, seatDepth * .82, x, .0135, .012),
      box(.041, top - .08, .042, x, (top - .08) / 2 + .027, edge * .56, -.11),
      box(.041, top - .05, .041, x, (top - .05) / 2 + .027, -edge * .58, .12),
      box(.038, .39, .046, x, top + .17, -edge + .06, -.15),
      box(.037, .207, .043, x, top + .083, edge * .64, .16),
      box(.058, .037, seatDepth * .8, x, top + .177, -.008),
    )
  }
  return { timber: combine([...seat, ...back]), frame: combine(metal) }
}

export function studioPlanter(detail=true) {
  const box = furnitureBox(detail)
  const parts = [
    box(.79, .033, .79, 0, .0165, 0),
    box(.82, .375, .82, 0, .2205, 0),
    box(.86, .043, .86, 0, .428, 0),
  ]
  for (const s of [-1, 1]) {
    parts.push(box(.9, .09, .057, 0, .5, s * .4215), box(.057, .09, .786, s * .4215, .5, 0))
    for (const d of [-.26, 0, .26]) {
      parts.push(box(.119, .278, .01, d, .225, s * .4155), box(.01, .278, .119, s * .4155, .225, d))
    }
  }
  return combine(parts)
}
