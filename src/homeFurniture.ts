import * as THREE from 'three'
import { pbrSet } from './pbrTex.ts'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { Obstacle } from './physics.ts'
import { RANKS } from './logic.ts'
import { LOOK } from './lookPalette.ts'
import { houseplantMaterial, houseplantGeometry } from './trees.ts'

// Player-home furniture, tiered by the ladder (RANKS). Each rank unlocks a small, modest set;
// the home shows everything up to the player's rank. Every piece is built from low-poly parts,
// then ALL parts are merged per material, so the whole set costs ~10 draw calls whatever the tier.

const STUDIO_FURNISHING = typeof __STUDIO_TITLE__ !== 'undefined' && __STUDIO_TITLE__
type Mat = 'oak' | 'walnut' | 'white' | 'linen' | 'fabric' | 'cushion' | 'blue' | 'metal' | 'shade' | 'leaf' | 'pot' | 'rug' | 'rug2' | 'screen' | 'book'
const MATS: Record<Mat, () => THREE.Material> = {
  oak: () => new THREE.MeshStandardMaterial({ ...pbrSet('wood_table_001', 1), color: STUDIO_FURNISHING?0xc7ad8c:0xe0c3a0, roughness: .68 }),
  walnut: () => new THREE.MeshStandardMaterial({ ...pbrSet('wood_table_001', 1), color: STUDIO_FURNISHING?0x75543a:0x8a6448, roughness: .59 }),
  white: () => new THREE.MeshStandardMaterial({ color: STUDIO_FURNISHING?0xf4eee2:0xe8e4dc, roughness: 0.72 }),
  linen: () => new THREE.MeshStandardMaterial({ map: pbrSet('fabric_pattern_07', 3).map, color: 0xf1ede4, roughness: 1 }),
  // Plain warm upholstery: the old patterned texture read as black on phones.
  fabric: () => new THREE.MeshStandardMaterial({ map: pbrSet('fabric_pattern_07', 3).map, color: STUDIO_FURNISHING?0xe9ddc9:0xc9b9a0, roughness: .89 }),
  // Cushions and the armchair in light, soft colours (the patterned texture under navy and brown read as black).
  cushion: () => new THREE.MeshStandardMaterial({ color: STUDIO_FURNISHING?0xc7a16a:0xe3b27c, roughness: .9 }),
  blue: () => new THREE.MeshStandardMaterial({ color: STUDIO_FURNISHING?0x356b57:0xa9bfcd, roughness: .9 }),
  // Dark bronze by default (lookPalette.ts) so lamp stems and brackets sit with the city's brass trim.
  metal: () => new THREE.MeshStandardMaterial({ color: STUDIO_FURNISHING?0xb4935b:LOOK.furnitureMetal, roughness: .42, metalness: 0.6 }),
  // Lamp shades: faint warm self-light only (no extra real lights).
  shade: () => new THREE.MeshStandardMaterial({ color: 0xf3e6cf, roughness: 0.9, emissive: 0xffd8a0, emissiveIntensity: 0.22 }),
  // Real leaf cards (trees.ts), shared with the city's trees and planters.
  leaf: () => houseplantMaterial(),
  pot: () => new THREE.MeshStandardMaterial({ color: STUDIO_FURNISHING?0xd8c9ae:0xa8664a, roughness: .8 }),
  rug: () => new THREE.MeshStandardMaterial({ ...pbrSet('fabric_pattern_07', 2), color: 0xd8cbb6, roughness: 1 }),
  rug2: () => new THREE.MeshStandardMaterial({ color: 0x6c7a72, roughness: 1 }),
  screen: () => new THREE.MeshStandardMaterial({ color: 0x111316, roughness: 0.25, metalness: 0.3 }),
  book: () => new THREE.MeshStandardMaterial({ color: 0x7a4a3a, roughness: 0.85 }),
}

export type FurnitureTier = { rank: string; items: string[] }

/**
 * Builds the furniture for rank index `tier` (0 = Shrimp). Coordinates are room-local.
 * `trace` (tests only) receives each piece's room-local bounds; it costs nothing when omitted.
 */
export function buildHomeFurniture(tier: number, ox: number, oz: number, trace?: (bounds: THREE.Box3) => void, singleTv = false) {
  const parts = new Map<Mat, THREE.BufferGeometry[]>()
  const obstacles: Obstacle[] = []
  // Sittable spots (room-local, facing yaw, seat-top height) and wall-TV screens, wired up by interiors.ts.
  const seats: Array<{ id: string; title: string; x: number; z: number; yaw: number; y: number }> = []
  const screens: Array<{ x: number; y: number; z: number; ry: number; width: number }> = []
  const sit = (id: string, title: string, x: number, z: number, yaw: number, y: number) => seats.push({ id, title, x, z, yaw, y })
  const m4 = new THREE.Matrix4()
  const q = new THREE.Quaternion()
  const up = new THREE.Vector3(0, 1, 0)
  let px = 0, pz = 0, pry = 0
  let traced: THREE.BufferGeometry[] | null = null
  const push = (mat: Mat, g: THREE.BufferGeometry, x: number, y: number, z: number) => {
    g.translate(x, y, z)
    g.applyMatrix4(m4.compose(new THREE.Vector3(px, 0, pz), q.setFromAxisAngle(up, pry), new THREE.Vector3(1, 1, 1)))
    if (g.index) g = g.toNonIndexed()
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k) && !(mat === 'leaf' && k === 'color')) g.deleteAttribute(k)
    ;(parts.get(mat) ?? parts.set(mat, []).get(mat)!).push(g)
    traced?.push(g)
  }
  // Leaves: real leaf cards fitted exactly into the space the old leaf shapes took (`old`, piece-local), so every
  // piece keeps its bounds; `dense` keeps the card count at or above the old triangle count.
  const leaves = (seed: number, old: THREE.BufferGeometry[], dense = 1) => {
    const want = new THREE.Box3()
    for (const g of old) { g.computeBoundingBox(); want.union(g.boundingBox!); g.dispose() }
    const n = houseplantGeometry(seed, 1, 1, false, dense)
    n.computeBoundingBox()
    const have = n.boundingBox!, hs = have.getSize(new THREE.Vector3()), ws = want.getSize(new THREE.Vector3())
    n.translate(-have.min.x, -have.min.y, -have.min.z).scale(ws.x / hs.x, ws.y / hs.y, ws.z / hs.z).translate(want.min.x, want.min.y, want.min.z)
    push('leaf', n, 0, 0, 0)
  }
  // b: box with its bottom at y. c: cylinder with its bottom at y.
  const b = (mat: Mat, w: number, h: number, d: number, x: number, y: number, z: number) => push(mat, new THREE.BoxGeometry(w, h, d), x, y + h / 2, z)
  // r: soft rounded box (sofas, cushions, mattresses) with its bottom at y.
  const r = (mat: Mat, w: number, h: number, d: number, x: number, y: number, z: number, rad = 0.05) => push(mat, new RoundedBoxGeometry(w, h, d, 2, Math.min(rad, h / 2 - 0.001, w / 2 - 0.001, d / 2 - 0.001)), x, y + h / 2, z)
  const c = (mat: Mat, rt: number, rb: number, h: number, x: number, y: number, z: number, seg = 10) => push(mat, new THREE.CylinderGeometry(rt, rb, h, seg), x, y + h / 2, z)
  const piece = (x: number, z: number, ry: number, hx: number, hz: number, build: () => void, block = true) => {
    px = x; pz = z; pry = ry
    traced = trace ? [] : null
    build()
    if (trace && traced) {
      const box = new THREE.Box3()
      for (const g of traced) { g.computeBoundingBox(); box.union(g.boundingBox!) }
      trace(box)
      traced = null
    }
    if (block) {
      const sw = Math.abs(Math.cos(ry)) > 0.5
      obstacles.push({ kind: 'box', x: ox + x, z: oz + z, hx: sw ? hx : hz, hz: sw ? hz : hx })
    }
  }
  const legs4 = (mat: Mat, w: number, d: number, h: number, t = 0.05) => {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b(mat, t, h, t, sx * (w / 2 - t), 0, sz * (d / 2 - t))
  }

  // ---- Furniture parts (local: +z is the "front" the piece faces) ----
  const bed = (w: number) => { // frame, slats box, mattress, pillow(s), blanket, headboard
    b('oak', w + 0.1, 0.3, 2.1, 0, 0.12, 0)
    legs4('oak', w + 0.1, 2.1, 0.12, 0.08)
    r('linen', w, 0.2, 1.95, 0, 0.42, 0.03, 0.06)
    r('blue', w + 0.04, 0.06, 1.3, 0, 0.6, 0.36, 0.025)
    const n = w > 1.3 ? 2 : 1
    for (let i = 0; i < n; i++) r('white', n === 2 ? w / 2 - 0.12 : w - 0.3, 0.12, 0.38, n === 2 ? (i - 0.5) * (w / 2) : 0, 0.62, -0.72)
    b('oak', w + 0.1, 0.75, 0.07, 0, 0.12, -1.04)
    // Detail: low footboard and a turned-down sheet edge so it reads as a made bed from above.
    b('oak', w + 0.1, 0.42, 0.05, 0, 0.12, 1.025)
    b('white', w + 0.02, 0.015, 0.16, 0, 0.655, -0.21)
  }
  const chair = (mat: Mat = 'oak') => { // legs, seat, back with two posts
    legs4(mat, 0.42, 0.42, 0.44, 0.04)
    b(mat, 0.44, 0.04, 0.44, 0, 0.44, 0)
    for (const sx of [-0.19, 0.19]) b(mat, 0.04, 0.45, 0.04, sx, 0.48, -0.2)
    b(mat, 0.42, 0.14, 0.03, 0, 0.76, -0.2)
    for (const sx of [-0.17, 0.17]) b(mat, 0.02, 0.025, 0.32, sx, 0.12, 0) // side stretchers
  }
  const table = (w: number, d: number, h: number, mat: Mat = 'oak') => {
    legs4(mat, w, d, h - 0.04); b(mat, w, 0.04, d, 0, h - 0.04, 0)
    // Apron under the top, inside the legs: the cue that makes a box-and-sticks read as a table.
    const ap = 0.07, y = h - 0.04 - ap
    for (const sz of [-1, 1]) b(mat, w - 0.1, ap, 0.02, 0, y, sz * (d / 2 - 0.06))
    for (const sx of [-1, 1]) b(mat, 0.02, ap, d - 0.1, sx * (w / 2 - 0.06), y, 0)
  }
  const nightstand = () => { b('oak', 0.45, 0.5, 0.4, 0, 0.04, 0); legs4('oak', 0.45, 0.4, 0.04, 0.04); b('oak', 0.39, 0.2, 0.008, 0, 0.27, 0.204); b('walnut', 0.3, 0.03, 0.02, 0, 0.36, 0.2) }
  const tableLamp = (y: number) => { c('metal', 0.08, 0.1, 0.03, 0, y, 0); c('metal', 0.012, 0.012, 0.3, 0, y + 0.03, 0, 6); c('shade', 0.15, 0.15, 0.18, 0, y + 0.28, 0, 12) } // drum shade (a tapered one read as a funnel)
  const floorLamp = () => { c('metal', 0.16, 0.18, 0.03, 0, 0, 0, 12); c('metal', 0.015, 0.015, 1.45, 0, 0.03, 0, 6); c('shade', 0.22, 0.22, 0.28, 0, 1.4, 0, 14) }
  const shelf = () => { // wall shelf: two boards on brackets with books
    for (const y of [1.2, 1.6]) { b('walnut', 1.0, 0.03, 0.24, 0, y, 0); for (const sx of [-0.4, 0.4]) b('metal', 0.02, 0.1, 0.18, sx, y - 0.1, -0.02) }
    for (let i = 0; i < 6; i++) b(i % 2 ? 'book' : 'blue', 0.05, 0.2 + (i % 3) * 0.03, 0.17, -0.38 + i * 0.07, 1.23, 0)
    b('pot', 0.12, 0.1, 0.12, 0.3, 1.63, 0); leaves(21, [new THREE.BoxGeometry(0.18, 0.12, 0.16).translate(0.3, 1.78, 0)])
  }
  const bookcase = () => {
    for (const sx of [-0.45, 0.45]) b('oak', 0.03, 1.7, 0.32, sx, 0, 0)
    b('oak', 0.93, 0.02, 0.02, 0, 0, -0.15); b('oak', 0.93, 1.7, 0.02, 0, 0, -0.16)
    for (const y of [0.05, 0.45, 0.85, 1.25, 1.68]) b('oak', 0.88, 0.03, 0.3, 0, y, 0)
    for (const y of [0.08, 0.48, 0.88]) for (let i = 0; i < 9; i++) b(i % 3 ? 'book' : 'blue', 0.06, 0.26 + (i % 2) * 0.04, 0.22, -0.36 + i * 0.075, y, 0)
    b('pot', 0.14, 0.12, 0.14, 0.25, 1.28, 0); leaves(23, [new THREE.BoxGeometry(0.2, 0.14, 0.18).translate(0.25, 1.47, 0)]) // a plant on the upper shelf
  }
  const sofa = () => { // base, 2 seat cushions, back, arms, little feet
    legs4('walnut', 1.7, 0.8, 0.1, 0.05)
    r('fabric', 1.7, 0.28, 0.8, 0, 0.1, 0, 0.06)
    for (const sx of [-0.39, 0.39]) r('fabric', 0.74, 0.14, 0.62, sx, 0.38, 0.06, 0.06)
    r('fabric', 1.7, 0.46, 0.2, 0, 0.38, -0.3, 0.08)
    for (const sx of [-0.8, 0.8]) r('fabric', 0.16, 0.32, 0.8, sx, 0.38, 0, 0.07)
    for (const sx of [-0.55, 0.55]) r('cushion', 0.36, 0.32, 0.12, sx, 0.52, -0.16, 0.05) // throw pillows
  }
  const armchair = () => {
    legs4('walnut', 0.8, 0.78, 0.1, 0.05)
    r('blue', 0.8, 0.28, 0.78, 0, 0.1, 0, 0.06); r('blue', 0.56, 0.12, 0.6, 0, 0.38, 0.06, 0.05)
    r('blue', 0.8, 0.48, 0.18, 0, 0.38, -0.3, 0.07); for (const sx of [-0.33, 0.33]) r('blue', 0.16, 0.26, 0.78, sx, 0.38, 0, 0.06)
    r('cushion', 0.34, 0.3, 0.1, 0, 0.5, -0.18, 0.04)
  }
  const plant = (s = 1) => {
    c('pot', 0.16 * s, 0.12 * s, 0.3 * s, 0, 0, 0)
    // A full leafy plant on its soil, in the same space the old three clumps filled.
    leaves(27, [new THREE.IcosahedronGeometry(0.26 * s, 0).translate(0, 0.55 * s, 0), new THREE.IcosahedronGeometry(0.18 * s, 0).translate(0.1 * s, 0.82 * s, 0.05), new THREE.IcosahedronGeometry(0.15 * s, 0).translate(-0.09 * s, 0.74 * s, -0.06 * s)], 1.5)
  }
  const rug = (w: number, d: number, mat: Mat = 'rug') => { b(mat, w, 0.015, d, 0, 0.005, 0); b('white', w - 0.2, 0.004, 0.04, 0, 0.02, d / 2 - 0.15); b('white', w - 0.2, 0.004, 0.04, 0, 0.02, -d / 2 + 0.15) }
  const tv = () => { // low media stand with doors, flat TV on a foot
    b('walnut', 1.5, 0.45, 0.42, 0, 0.06, 0); legs4('metal', 1.5, 0.42, 0.06, 0.03)
    for (const sx of [-0.37, 0.37]) b('oak', 0.7, 0.36, 0.01, sx, 0.1, 0.21)
    if (singleTv) {
      // Keep the earned media-console footprint, but only the wall plasma is a television.
      b('book',.27,.045,.18,-.40,.51,.01);b('book',.24,.035,.17,-.40,.555,.012)
      c('pot',.11,.08,.22,.43,.51,0)
      return
    }
    b('metal', 0.3, 0.02, 0.18, 0, 0.51, 0); b('metal', 0.05, 0.12, 0.03, 0, 0.53, 0)
    b('screen', 1.2, 0.7, 0.04, 0, 0.62, 0)
    screens.push({ x: px + Math.sin(pry) * 0.025, y: 0.97, z: pz + Math.cos(pry) * 0.025, ry: pry, width: 1.12 })
  }
  const dresser = () => {
    b('white', 1.1, 0.8, 0.45, 0, 0.08, 0); legs4('oak', 1.1, 0.45, 0.08, 0.04)
    for (const y of [0.12, 0.37, 0.62]) b('white', 1.02, 0.22, 0.008, 0, y, 0.229) // drawer fronts catch an edge of light
    for (const y of [0.22, 0.47, 0.72]) b('oak', 0.2, 0.03, 0.02, 0, y, 0.23)
  }
  const coffeeTable = () => table(0.9, 0.5, 0.4, 'walnut')
  const art = () => { b('walnut', 0.8, 0.6, 0.03, 0, 1.4, 0); b('rug2', 0.68, 0.48, 0.01, 0, 1.46, 0.02); b('pot', 0.3, 0.18, 0.012, 0.1, 1.55, 0.025) }

  // ---- Ladder unlocks (house is 20 x 15; door on the west wall at z -2.2; hall to bedroom lane kept clear) ----
  const T: Array<{ items: string[]; place: () => void }> = [
    { items: ['Twin bed', 'Nightstand + table lamp', 'Desk chair', 'Bedroom rug', 'Armchair corner'], place: () => {
      piece(1.0, 6.35, Math.PI, 0.6, 1.05, () => bed(1.0))
      piece(2.0, 7.0, 0, 0.25, 0.22, () => { nightstand(); tableLamp(0.54) })
      piece(1.0, 4.4, 0, 0, 0, () => rug(2.0, 1.3), false)
      piece(1.3, 2.35, Math.PI, 0.24, 0.24, () => chair()); sit('desk', 'Desk chair', 1.3, 2.35, Math.PI, 0.48)
      // Starter living corner: an armchair, side table with a lamp, a rug and a plant, so the first home reads as lived-in.
      piece(-2.6, -3.0, 0, 0, 0, () => rug(2.2, 1.6), false)
      piece(-3.4, -3.3, Math.PI / 2, 0.42, 0.42, () => armchair()); sit('arm0', 'Armchair', -3.4, -3.3, Math.PI / 2, 0.48)
      piece(-3.4, -4.3, 0, 0.22, 0.22, () => { table(0.4, 0.4, 0.5, 'walnut'); tableLamp(0.5) })
      piece(-4.8, -6.8, 0, 0.2, 0.2, () => plant())
    } },
    { items: ['Small dining table + 2 chairs', 'Wall shelf with books'], place: () => {
      piece(-6.0, 4.4, 0, 0.62, 0.42, () => table(1.2, 0.8, 0.76))
      piece(-6.0, 3.6, 0, 0.24, 0.24, () => chair()); sit('din1', 'Dining chair', -6.0, 3.6, 0, 0.48)
      piece(-6.0, 5.2, Math.PI, 0.24, 0.24, () => chair()); sit('din2', 'Dining chair', -6.0, 5.2, Math.PI, 0.48)
      piece(-1.4, 7.35, 0, 0, 0, () => shelf(), false)
    } },
    { items: ['Two-seat sofa', 'Coffee table', 'Living-room rug', 'Potted plant'], place: () => {
      piece(-0.5, -3.2, 0, 0, 0, () => rug(3.0, 2.0, 'rug2'), false)
      piece(-0.5, -2.0, Math.PI, 0.88, 0.42, () => sofa())
      sit('sofa-l', 'Sofa', -0.9, -2.05, Math.PI, 0.5); sit('sofa-r', 'Sofa', -0.1, -2.05, Math.PI, 0.5)
      piece(-0.5, -3.4, 0, 0.47, 0.27, () => coffeeTable())
    } },
    { items: ['TV on media stand', 'Floor lamp'], place: () => {
      piece(-0.5, -7.1, 0, 0.77, 0.24, () => tv())
      piece(2.0, -2.0, 0, 0.2, 0.2, () => floorLamp())
    } },
    { items: ['Bookcase', 'Two more dining chairs', 'Second plant'], place: () => {
      piece(3.7, -7.1, 0, 0.48, 0.18, () => bookcase())
      piece(-7.0, 4.4, Math.PI / 2, 0.24, 0.24, () => chair()); sit('din3', 'Dining chair', -7.0, 4.4, Math.PI / 2, 0.48)
      piece(-5.0, 4.4, -Math.PI / 2, 0.24, 0.24, () => chair()); sit('din4', 'Dining chair', -5.0, 4.4, -Math.PI / 2, 0.48)
      piece(-3.2, 7.0, 0, 0.2, 0.2, () => plant(1.2))
    } },
    { items: ['Full-size bed upgrade', 'Dresser', 'Framed wall art'], place: () => {
      piece(3.9, 6.95, Math.PI, 0.57, 0.25, () => dresser())
      piece(-0.5, 1.1, Math.PI, 0, 0, () => art(), false) // on the living|bedroom partition, living side
    } },
  ]
  const lvl = Math.max(0, Math.min(tier, T.length - 1))
  for (let i = 0; i <= lvl; i++) {
    if (i === 0 && lvl >= 5) { // full bed replaces the twin
      piece(1.0, 6.35, Math.PI, 0.8, 1.05, () => bed(1.4))
      piece(2.2, 7.0, 0, 0.25, 0.22, () => { nightstand(); tableLamp(0.54) })
      piece(1.0, 4.4, 0, 0, 0, () => rug(2.2, 1.3), false)
      piece(1.3, 2.35, Math.PI, 0.24, 0.24, () => chair()); sit('desk', 'Desk chair', 1.3, 2.35, Math.PI, 0.48)
      piece(-2.6, -3.0, 0, 0, 0, () => rug(2.2, 1.6), false)
      piece(-3.4, -3.3, Math.PI / 2, 0.42, 0.42, () => armchair()); sit('arm0', 'Armchair', -3.4, -3.3, Math.PI / 2, 0.48)
      piece(-3.4, -4.3, 0, 0.22, 0.22, () => { table(0.4, 0.4, 0.5, 'walnut'); tableLamp(0.5) })
      piece(-4.8, -6.8, 0, 0.2, 0.2, () => plant())
      continue
    }
    T[i].place()
  }

  if(singleTv&&lvl===0){
    // The free starter home comes with basic dining seating, while the rank-one
    // book shelf and later decor still unlock in their existing tiers.
    piece(-6.0,4.4,0,.62,.42,()=>table(1.2,.8,.76))
    piece(-6.0,3.6,0,.24,.24,()=>chair());sit('din1','Dining chair',-6.0,3.6,0,.48)
    piece(-6.0,5.2,Math.PI,.24,.24,()=>chair());sit('din2','Dining chair',-6.0,5.2,Math.PI,.48)
  }
  const group = new THREE.Group()
  for (const [mat, geos] of parts) {
    const mesh = new THREE.Mesh(mergeGeometries(geos)!, MATS[mat]())
    mesh.castShadow = mat !== 'rug' && mat !== 'rug2'
    mesh.receiveShadow = true
    group.add(mesh)
    for (const g of geos) g.dispose()
  }
  // The shared leaf material stays (the city's trees use it too).
  const dispose = () => group.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); const m = o.material as THREE.Material; if (!m.userData.foliage) m.dispose() } })
  return { group, obstacles, seats, screens, dispose }
}

export const FURNITURE_TIERS: FurnitureTier[] = ['Twin bed, nightstand + table lamp, desk chair, bedroom rug, armchair corner with lamp and plant', 'Small dining table + 2 chairs, wall shelf with books', 'Two-seat sofa, coffee table, living-room rug, potted plant', 'TV on media stand, floor lamp', 'Bookcase, two more dining chairs, second plant', 'Full-size bed upgrade, dresser, framed wall art']
  .map((s, i) => ({ rank: RANKS[i]?.label ?? `Tier ${i}`, items: s.split(', ') }))
