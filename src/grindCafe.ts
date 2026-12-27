// Grind Café: the city's glass café beside McGrind (it was the brick Campus café). A steel-and-glass pavilion you
// can see straight into and walk into through its open front: a barista at the espresso bar, people at little
// tables with cups and laptops, more outside, warm pendants under a timber soffit. Also McGrind's patio, so the
// restaurant front has customers eating outside.
// Built like the other street fronts: every part merged per material (a few draws for the whole café), people as
// frozen instanced crowds (hallCrowd.ts), and nothing that rays or taps test (ghost meshes), so the camera never
// snaps on the glass. Colliders are plain boxes and circles in the world's obstacle list.
import * as THREE from 'three'
import { placeGoods, TINTS, type Placed } from './groceries.ts'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { hallCrowd, standing, STUDENTS, ATTENDEES, type Cast, type CrowdSpot } from './hallCrowd.ts'
import type { Obstacle } from './physics.ts'
import { posedHuman } from './humans.ts'
import { drawMcGrindMark, MCGRIND_GREEN } from './brandFronts.ts'
import { houseplantMaterial, houseplantGeometry } from './trees.ts'
import { studioCafeTerrace } from './studioCafeTerrace.ts'

type Parts = Map<THREE.Material, THREE.BufferGeometry[]>
const put = (parts: Parts, mat: THREE.Material, geo: THREE.BufferGeometry, x: number, y: number, z: number, ry = 0) => {
  const g = (geo.index ? geo.toNonIndexed() : geo)
  if (ry) g.rotateY(ry)
  g.translate(x, y, z)
  const l = parts.get(mat) ?? []; l.push(g); parts.set(mat, l)
}
const box = (parts: Parts, mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number, ry = 0) => put(parts, mat, new THREE.BoxGeometry(w, h, d), x, y + h / 2, z, ry)
const cyl = (parts: Parts, mat: THREE.Material, rt: number, rb: number, h: number, x: number, y: number, z: number, seg = 14) => put(parts, mat, new THREE.CylinderGeometry(rt, rb, h, seg), x, y + h / 2, z)
function build(parts: Parts, group: THREE.Group, shadows = true): void {
  for (const [mat, geos] of parts) {
    const m = new THREE.Mesh(mergeGeometries(geos, false)!, mat)
    const glassy = (mat as THREE.MeshStandardMaterial).transparent
    m.castShadow = shadows && !glassy; m.receiveShadow = !glassy
    m.userData.ghost = true; m.raycast = () => undefined
    if (glassy) m.renderOrder = 2
    group.add(m)
  }
}
const std = (color: number, roughness = 0.7, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness })
function tex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const c = document.createElement('canvas'); c.width = w; c.height = h
  draw(c.getContext('2d')!)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4
  return t
}
/** A coffee cup with steam, drawn as the café's mark. */
function cupMark(g: CanvasRenderingContext2D, x: number, y: number, s: number, ink: string): void {
  g.save(); g.translate(x, y); g.scale(s, s)
  g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = 0.09; g.lineCap = 'round'; g.lineJoin = 'round'
  g.beginPath(); g.moveTo(-0.42, -0.1); g.lineTo(0.3, -0.1); g.lineTo(0.24, 0.36); g.quadraticCurveTo(-0.06, 0.52, -0.36, 0.36); g.closePath(); g.fill()
  g.beginPath(); g.arc(0.36, 0.1, 0.13, -1.2, 1.4); g.stroke()
  g.beginPath(); g.ellipse(-0.06, 0.52, 0.5, 0.06, 0, 0, Math.PI * 2); g.fill()
  for (const sx of [-0.22, 0, 0.18]) { g.beginPath(); g.moveTo(sx, -0.22); g.bezierCurveTo(sx - 0.1, -0.36, sx + 0.1, -0.46, sx, -0.62); g.stroke() }
  g.restore()
}
const FONT = '"Archivo Black", "Inter Variable", Inter, system-ui, sans-serif'

/**
 * People are frozen figures in instanced draws; how many depends on the device (`many` false on Light). They sit in
 * `people`, which the world shows only when the player is near (about 4k triangles a figure is wasted far away).
 */
export type Built = { group: THREE.Group; obstacles: Obstacle[]; people: THREE.Group }

/**
 * Grind Café, centred at (cx, cz), w x d, its open front facing +z. Returns the meshes and colliders; the caller adds
 * its hotspots (the front step and the counter).
 */
export function grindCafe(cx: number, cz: number, many: boolean): Built {
  const W = 8, D = 7, H = 3.4
  const x0 = cx - W / 2, x1 = cx + W / 2, zb = cz - D / 2, zf = cz + D / 2
  const group = new THREE.Group(); group.name = 'grind-cafe'
  const parts: Parts = new Map()
  // Few materials, so the whole café is about a dozen draws: light (render, stone, cups, pots), dark (steel frame
  // and stone tops), metal (chrome and laptops), two woods, leaves, soil, glass and the lamp glow.
  const light = std(0xefe9de, 0.75), dark = std(0x23292a, 0.4, 0.45), metal = std(0xc2c9ce, 0.3, 0.8)
  const steel = dark, stone = light, white = light, timber = std(0xb98652, 0.6)
  const walnut = std(0x6b4428, 0.55), top = dark, chrome = metal
  const leaf = houseplantMaterial(), soil = std(0x2e2118, 1), pot = light, cream = light, mug = light, laptop = metal
  const glass = new THREE.MeshStandardMaterial({ color: 0xcfe9f2, emissive: __STUDIO_TITLE__ ? 0xf5faff : 0, emissiveIntensity:.25, roughness: 0.05, metalness: 0.15, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide })
  const glow = new THREE.MeshStandardMaterial({ color: 0xf6faff, emissive: 0xf5faff, emissiveIntensity: 1.1, roughness: 0.5 })
  // Floor, frame and roof: a stone plinth, slim steel posts, a white roof slab with a timber soffit.
  box(parts, stone, W + 0.6, 0.05, D + 0.6, cx, 0, cz)
  for (const x of [x0, x1]) for (const z of [zb, zf]) box(parts, steel, 0.14, H, 0.14, x, 0, z)
  for (const x of [cx - 1.4, cx + 1.4]) box(parts, steel, 0.12, H, 0.12, x, 0, zf)
  box(parts, white, W + 1.0, 0.26, D + 1.0, cx, H, cz)
  box(parts, timber, W + 0.9, 0.04, D + 0.9, cx, H - 0.04, cz)
  box(parts, steel, W + 1.02, 0.08, 0.06, cx, H + 0.09, zf + 0.5)
  // Glass on three sides and either side of the open front; steel mullions between the panes.
  box(parts, glass, 0.04, H - 0.1, D - 0.1, x0, 0.05, cz)
  box(parts, glass, 0.04, H - 0.1, D - 0.1, x1, 0.05, cz)
  box(parts, glass, (W / 2 - 1.4) - 0.08, H - 0.1, 0.04, (x0 + cx - 1.4) / 2, 0.05, zf)
  box(parts, glass, (W / 2 - 1.4) - 0.08, H - 0.1, 0.04, (x1 + cx + 1.4) / 2, 0.05, zf)
  for (const z of [cz - D / 6, cz + D / 6]) { box(parts, steel, 0.06, H, 0.06, x0, 0, z); box(parts, steel, 0.06, H, 0.06, x1, 0, z) }
  for (const x of [x0, x1]) box(parts, steel, 0.08, 0.06, D, x, 1.05, cz)
  // The back wall: warm timber with shelves of bags and jars, and the menu board.
  box(parts, walnut, W - 0.1, H, 0.14, cx, 0, zb)
  // Shelves of what the café sells by the bag: Grind Roast pouches below, tins of beans and jars above.
  const goods: Placed[] = []
  for (const [k, y] of [[0, 1.55], [1, 2.05]] as const) {
    box(parts, timber, 3.2, 0.05, 0.3, cx + 2.0, y, zb + 0.22)
    for (let i = 0; i < 9; i++) {
      const x = cx + 0.62 + i * 0.34
      if (k === 0) goods.push({ p: 'coffee', x, y: y + 0.05, z: zb + 0.24, tint: TINTS[i % 3], s: 1.05 })
      else goods.push({ p: i % 3 === 2 ? 'jar' : 'beans', x, y: y + 0.05, z: zb + 0.24, tint: TINTS[(i + 2) % TINTS.length] })
    }
  }
  const menu = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.2), new THREE.MeshBasicMaterial({ map: tex(520, 240, (g) => {
    g.fillStyle = '#16201c'; g.fillRect(0, 0, 520, 240)
    g.strokeStyle = '#c9a25e'; g.lineWidth = 6; g.strokeRect(6, 6, 508, 228)
    g.fillStyle = '#f6efe2'; g.font = `400 34px ${FONT}`; g.textAlign = 'left'; g.textBaseline = 'middle'
    g.fillText('GRIND CAFÉ', 28, 46); cupMark(g, 470, 48, 44, '#f6efe2')
    g.font = '600 24px Inter, system-ui, sans-serif'
    const rows: Array<[string, string]> = [['Coffee', '$3'], ['Tea & chin chin', '$2'], ['Meat pie', '$4'], ['Water', 'free']]
    rows.forEach(([a, b], i) => { g.fillStyle = '#eadfca'; g.fillText(a, 32, 98 + i * 36); g.textAlign = 'right'; g.fillStyle = '#17f790'; g.fillText(b, 490, 98 + i * 36); g.textAlign = 'left' })
  }) }))
  menu.position.set(cx - 1.6, 2.15, zb + 0.08); menu.userData.ghost = true; menu.raycast = () => undefined
  group.add(menu)
  // The espresso bar: a walnut counter with a stone top, the machine, a grinder, cups and a pastry case.
  const cz2 = zb + 1.25
  box(parts, walnut, 5.0, 1.0, 0.7, cx, 0, cz2)
  box(parts, top, 5.2, 0.06, 0.82, cx, 1.0, cz2)
  box(parts, chrome, 0.8, 0.46, 0.5, cx - 1.2, 1.06, cz2 - 0.05)
  for (const dx of [-0.2, 0.2]) cyl(parts, top, 0.05, 0.05, 0.12, cx - 1.2 + dx, 1.14, cz2 + 0.24)
  cyl(parts, top, 0.12, 0.16, 0.5, cx - 0.4, 1.06, cz2 - 0.1)
  for (let i = 0; i < 4; i++) cyl(parts, mug, 0.05, 0.04, 0.1, cx + 0.1 + (i % 2) * 0.13, 1.06 + Math.floor(i / 2) * 0.1, cz2 - 0.15)
  box(parts, glass, 1.4, 0.5, 0.6, cx + 1.4, 1.06, cz2)
  // The pastry case: two trays, croissants and muffins above, puff-puff and loaves below.
  for (const y of [1.07, 1.3]) box(parts, cream, 1.3, 0.015, 0.5, cx + 1.4, y, cz2)
  for (let i = 0; i < 4; i++) goods.push({ p: 'croissant', x: cx + 0.88 + i * 0.32, y: 1.315, z: cz2 - 0.1, yaw: 0.3 * (i % 2 ? 1 : -1), s: 1.1 })
  for (let i = 0; i < 4; i++) goods.push({ p: 'muffin', x: cx + 0.9 + i * 0.32, y: 1.315, z: cz2 + 0.12 })
  for (let i = 0; i < 9; i++) goods.push({ p: 'puff', x: cx + 0.84 + (i % 5) * 0.12, y: 1.085, z: cz2 - 0.12 + Math.floor(i / 5) * 0.1 })
  for (let i = 0; i < 2; i++) goods.push({ p: 'loaf', x: cx + 1.62 + i * 0.32, y: 1.085, z: cz2 + 0.02, yaw: Math.PI / 2 })
  placeGoods(goods, group)
  // Little tables by the glass, two seats each, with cups and the odd laptop; more outside on the terrace.
  const tables: Array<[number, number]> = [[x0 + 1.3, cz - 0.4], [x0 + 1.3, cz + 1.8], [x1 - 1.3, cz - 0.4], [x1 - 1.3, cz + 1.8]]
  const terrace: Array<[number, number]> = [[x0 + 0.9, zf + 1.6], [x1 - 0.9, zf + 1.6]]
  const seated: CrowdSpot[] = []
  const obstacles: Obstacle[] = []
  ;[...tables, ...terrace].forEach(([tx, tz], i) => {
    cyl(parts, top, 0.42, 0.42, 0.04, tx, 0.74, tz, 20); cyl(parts, chrome, 0.04, 0.04, 0.72, tx, 0.02, tz, 8); cyl(parts, chrome, 0.24, 0.26, 0.03, tx, 0, tz, 16)
    cyl(parts, mug, 0.045, 0.038, 0.09, tx - 0.12, 0.78, tz + 0.1, 10)
    if (i % 2 === 0) { box(parts, laptop, 0.34, 0.02, 0.24, tx + 0.08, 0.78, tz - 0.05); box(parts, laptop, 0.34, 0.22, 0.015, tx + 0.08, 0.79, tz - 0.17, 0) }
    for (const s of [-1, 1]) {
      const sx = tx + s * 0.72
      box(parts, timber, 0.42, 0.05, 0.42, sx, 0.43, tz); box(parts, steel, 0.04, 0.43, 0.04, sx - 0.17, 0, tz - 0.17); box(parts, steel, 0.04, 0.43, 0.04, sx + 0.17, 0, tz + 0.17)
      box(parts, steel, 0.04, 0.43, 0.04, sx - 0.17, 0, tz + 0.17); box(parts, steel, 0.04, 0.43, 0.04, sx + 0.17, 0, tz - 0.17)
      box(parts, timber, 0.04, 0.46, 0.4, sx + s * 0.2, 0.45, tz)
      seated.push({ x: sx, z: tz, yaw: s > 0 ? -Math.PI / 2 : Math.PI / 2 })
    }
    obstacles.push({ kind: 'circle', x: tx, z: tz, r: 0.95 })
  })
  // Warm pendants over the tables and the bar; plants in the corners.
  for (const [px, pz] of [[x0 + 1.3, cz + 0.7], [x1 - 1.3, cz + 0.7], [cx - 1.2, cz2], [cx + 1.2, cz2]] as Array<[number, number]>) {
    cyl(parts, steel, 0.008, 0.008, 0.7, px, H - 0.7, pz, 4)
    cyl(parts, glow, 0.16, 0.2, 0.18, px, H - 0.88, pz, 12)
  }
  for (const [px, pz] of [[x0 + 0.45, zb + 0.5], [x1 - 0.45, zb + 0.5], [cx - 2.2, zf + 0.7], [cx + 2.2, zf + 0.7]] as Array<[number, number]>) {
    cyl(parts, pot, 0.24, 0.2, 0.46, px, 0, pz); cyl(parts, soil, 0.228, 0.228, 0.012, px, 0.444, pz, 24)
    put(parts, leaf, houseplantGeometry(Math.round(px * 7 + pz * 3) & 63, 0.85, 0.46), px, 0.44, pz)
  }
  build(parts, group)
  // The sign on the roof edge over the open front: GRIND CAFÉ with the cup.
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.72), new THREE.MeshBasicMaterial({ transparent: true, map: tex(1024, 160, (g) => {
    g.fillStyle = '#16201c'; g.beginPath(); g.roundRect(4, 4, 1016, 152, 30); g.fill()
    g.fillStyle = '#f6efe2'; g.font = `400 92px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'
    g.fillText('GRIND CAFÉ', 470, 86); cupMark(g, 880, 82, 110, '#17f790')
  }) }))
  sign.position.set(cx, H + 0.62, zf + 0.52); sign.userData.ghost = true; sign.raycast = () => undefined
  group.add(sign)
  // People: a barista behind the bar, customers at the tables and outside, two waiting at the counter.
  const people = new THREE.Group(); people.name = 'grind-cafe-people'; group.add(people)
  standing(people, ATTENDEES[1] ?? STUDENTS[0]!, cx - 0.9, 0, cz2 - 0.65, 0)
  // A few figures from the city's cast, repeated (each figure is one model to load and one draw).
  hallCrowd(people, seated, [...STUDENTS.slice(0, 3), ...ATTENDEES.slice(0, 2)], { cap: many ? seated.length : Math.ceil(seated.length / 2), seatY: 0.45 })
  hallCrowd(people, [{ x: cx + 0.2, z: cz2 + 0.9, yaw: Math.PI }, { x: cx + 1.0, z: cz2 + 1.0, yaw: Math.PI + 0.3 }], ATTENDEES.slice(2, 5), { cap: many ? 2 : 1, pose: 'stand' })
  // Colliders: back wall and bar, the glass sides, the glass either side of the open front.
  obstacles.push(
    { kind: 'box', x: cx, z: zb, hx: W / 2, hz: 0.2 },
    { kind: 'box', x: cx, z: cz2, hx: 2.6, hz: 0.45 },
    { kind: 'box', x: x0, z: cz, hx: 0.12, hz: D / 2 },
    { kind: 'box', x: x1, z: cz, hx: 0.12, hz: D / 2 },
    { kind: 'box', x: (x0 + cx - 1.4) / 2, z: zf, hx: (W / 2 - 1.4) / 2, hz: 0.12 },
    { kind: 'box', x: (x1 + cx + 1.4) / 2, z: zf, hx: (W / 2 - 1.4) / 2, hz: 0.12 },
    { kind: 'circle', x: cx + 0.6, z: cz2 + 0.95, r: 0.55 },
  )
  return { group, obstacles, people }
}

/**
 * McGrind's patio: green-and-white parasols over tables either side of the door, with people eating, and a few
 * friends chatting by the A-boards. The door at (doorX, doorZ) stays clear.
 */
export function mcgrindPatio(doorX: number, doorZ: number, many: boolean, covered = false): Built {
  const group = new THREE.Group(); group.name = 'mcgrind-patio'
  const parts: Parts = new Map()
  const steel = std(0x1f2a26, 0.45, 0.6), top = std(0xf4f1ea, 0.5), seat = std(0x0f7a48, 0.6), food = std(0xe2a24a, 0.6), cup = top
  const studioOutdoor = __STUDIO_TITLE__ && !covered
  const canvas = covered || studioOutdoor ? null : new THREE.MeshStandardMaterial({ roughness: 0.8, side: THREE.DoubleSide, map: tex(256, 64, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#f4f1ea' : MCGRIND_GREEN; g.fillRect(i * 32, 0, 32, 64) } }) })
  const tables: Array<[number, number]> = __STUDIO_TITLE__
    ? covered
      ? [[-19.55, -53.85], [-15.6, -53.85], [-15.6, -50.15]]
      : [[doorX - 4.25, doorZ + 1.9], [doorX - 4.25, doorZ + 4.45]]
    : [[doorX - 4.6, doorZ + 2.4], [doorX - 4.6, doorZ + 5.4], [doorX + 4.4, doorZ + 5.6]]
  const seated: CrowdSpot[] = []
  const obstacles: Obstacle[] = []
  for (const [tx, tz] of tables) {
    if (!studioOutdoor) {
      box(parts, top, 0.9, 0.04, 0.9, tx, 0.74, tz); cyl(parts, steel, 0.04, 0.04, 0.72, tx, 0.02, tz, 8); box(parts, steel, 0.6, 0.03, 0.6, tx, 0, tz)
      if (canvas) {
        cyl(parts, steel, 0.025, 0.025, 2.3, tx, 0, tz, 6)
        put(parts, canvas, new THREE.ConeGeometry(1.35, 0.5, 8, 1, true), tx, 2.35, tz)
      }
      box(parts, food, 0.18, 0.08, 0.18, tx - 0.15, 0.78, tz); cyl(parts, cup, 0.05, 0.04, 0.14, tx + 0.2, 0.78, tz + 0.1, 10)
    }
    for (const s of [-1, 1]) {
      const sz = tz + s * 0.75
      if (!studioOutdoor) {
        box(parts, seat, 0.44, 0.05, 0.42, tx, 0.43, sz); box(parts, seat, 0.44, 0.44, 0.04, tx, 0.45, sz + s * 0.2)
        for (const [dx, dz] of [[-0.18, -0.17], [0.18, -0.17], [-0.18, 0.17], [0.18, 0.17]]) box(parts, steel, 0.035, 0.43, 0.035, tx + dx!, 0, sz + dz!)
      }
      seated.push({ x: tx, z: sz, yaw: s > 0 ? Math.PI : 0 })
    }
    obstacles.push({ kind: 'box', x: tx, z: tz, hx: 0.45, hz: 0.45 })
    for (const side of [-1, 1]) obstacles.push({ kind: 'box', x: tx, z: tz + side * 0.75, hx: 0.23, hz: 0.23 })
  }
  build(parts, group)
  if (studioOutdoor) studioCafeTerrace(group, tables, [doorX - 2.9, doorZ - 1.45])
  const people = new THREE.Group(); people.name = 'mcgrind-patio-people'; group.add(people)
  hallCrowd(people, seated, [...ATTENDEES.slice(0, 2), ...STUDENTS.slice(2, 4)], { cap: many ? seated.length : 3, seatY: 0.45 })
  // Keep the main door and pickup queue clear; visitors gather beside the seating instead.
  const friends = __STUDIO_TITLE__
    ? covered
      ? [{ x: -14.3, z: -54.75, yaw: 2.36 }, { x: -13.45, z: -55.35, yaw: -.79 }]
      : [{ x: doorX - 2.7, z: doorZ + 5.2, yaw: 2.36 }, { x: doorX - 1.9, z: doorZ + 4.4, yaw: -.79 }]
    : [{ x: doorX + 2.2, z: doorZ + 3.2, yaw: 2.36 }, { x: doorX + 3.0, z: doorZ + 2.4, yaw: -.79 }, { x: doorX + (covered ? 4.2 : 6.4), z: doorZ + 1.0, yaw: -Math.PI / 2 }]
  hallCrowd(people, friends, STUDENTS.slice(1, 4), { cap: many ? 3 : 2, pose: 'stand' })
  obstacles.push({ kind: 'circle', x: (friends[0]!.x + friends[1]!.x) / 2, z: (friends[0]!.z + friends[1]!.z) / 2, r: .6 })
  return { group, obstacles, people }
}

/** One continuous dining room from the restaurant's east wall to the end of the old terrace.
 * The two openings on the plaza side are wide enough to walk between the tables. */
export function mcgrindDining(many: boolean): Built {
  const room = mcgrindPatio(-15, -54.1, many, true)
  const parts: Parts = new Map()
  const steel = std(0x143b31, 0.35, 0.5), wood = std(0xa77349, 0.65)
  const warm = new THREE.MeshBasicMaterial({ color: __STUDIO_TITLE__ ? 0xf5faff : 0xffebaf })
  const glass = new THREE.MeshStandardMaterial({ color: 0xc9e5dc, emissive: __STUDIO_TITLE__ ? 0xf5faff : 0, emissiveIntensity:.30, roughness: 0.15, transparent: true, opacity: 0.14, depthWrite: false })
  // Studio's service kitchen and dining room share one roof, frontage and shell.
  const studio = __STUDIO_TITLE__
  const roofX = studio ? -22.47 : -16
  const roofWidth = studio ? 20.56 : 15.4
  box(parts, steel, roofWidth, studio ? .54 : .32, 10.1, roofX, studio ? 4.24 : 4.44, -51.65)
  box(parts, wood, roofWidth - .3, 0.12, 9.8, roofX, studio ? 4.12 : 4.32, -51.65)
  box(parts, warm, roofWidth - .2, studio ? .05 : .07, 0.06, roofX, studio ? 4.36 : 4.5, -46.56)
  const wall = (x: number, z: number, w: number, d: number, mat: THREE.Material) => {
    box(parts, mat, w, 4.32, d, x, 0, z)
    room.obstacles.push({ kind: 'box', x, z, hx: w / 2, hz: d / 2 })
  }
  wall(studio ? -22.47 : -16.25, -56.4, studio ? 20.05 : 14.5, 0.16, wood)
  wall(studio ? -12.46 : -9, -51.8, 0.1, 9.2, glass)
  if (studio) wall(-32.4, -51.8, .16, 9.2, steel)
  else wall(-23.45, -48.35, 0.1, 2.3, glass)
  for (const x of studio ? [-23.35, -21.3, -18.4, -15.42, -12.52] : [-23.35, -21.3, -18.4, -16.3, -14.2, -12.1, -9.05]) {
    wall(x, -47.2, 0.14, 0.16, steel)
    box(parts, steel, 0.08, 0.9, 0.08, x, 3.42, -52)
    cyl(parts, warm, 0.12, 0.32, 0.25, x, 3.2, -52)
  }
  if (__STUDIO_TITLE__) {
    const gold = std(0xd2ad67, 0.26, 0.52), limestone = std(0xf2dfbb, 0.52)
    box(parts, steel, roofWidth, 0.64, 0.22, roofX, 3.6, -47.03)
    box(parts, gold, roofWidth, 0.05, 0.23, roofX, 3.61, -47.03)
    box(parts, limestone, roofWidth - .45, 0.035, 9.2, roofX, 0.006, -51.8)
    for (const x of [-32.3, -23.42, -12.46]) {
      wall(x, -47.2, .28, .26, limestone)
      box(parts, gold, .13, 3.55, .05, x, .04, -47.04)
    }
    // Warm pendants sit above the walk-up queue rather than a second striped awning.
    for (const x of [-31.25, -27.9, -24.65, -20.5, -16.9, -13.5]) {
      box(parts, steel, .06, .44, .06, x, 3.59, -48.15)
      cyl(parts, warm, .15, .22, .15, x, 3.44, -48.15)
    }
    // Full-height dining glazing, subdivided at the bay mullions.
    for (const x of [-21.7, -15.3, -12.57]) {
      box(parts, steel, .075, 3.58, .055, x, 0.05, -47.11)
      box(parts, gold, .09, .055, .06, x, 1.02, -47.08)
    }
    // Park the glass leaves beside the opening; keep a broad, uncluttered entrance.
    for (const x of [-21.42, -18.28]) {
      box(parts, glass, 0.82, 2.65, 0.055, x, 0.1, -46.99)
      box(parts, gold, 0.82, 0.038, 0.078, x, 0.11, -46.99)
      box(parts, gold, 0.82, 0.038, 0.078, x, 2.74, -46.99)
      box(parts, gold, 0.05, 0.44, 0.055, x, 1.04, -46.92)
    }
    box(parts, warm, 2.82, 0.07, 0.045, -19.85, 2.83, -46.91)
    for (const [x, z] of [[-13.18, -48.1], [-22.58, -48.1]] as const) {
      const leaves = std(0x285843, .8)
      box(parts, limestone, .58, .36, .52, x, .03, z)
      cyl(parts, leaves, .12, .2, .67, x, .31, z, 8)
      room.obstacles.push({ kind: 'box', x, z, hx: .31, hz: .3 })
    }
  }
  wall(-22.32, -47.2, 2, 0.08, glass)
  wall(studio ? -15.43 : -15.25, -47.2, studio ? 5.9 : 6.2, 0.08, glass)
  // One brand sign over the dining entrance; the service hatch gets only its wayfinding label.
  const fascia = new THREE.Mesh(new THREE.PlaneGeometry(studio ? 7.2 : 6.4, studio ? .7 : .8), new THREE.MeshBasicMaterial({ map: tex(1024, 144, (g) => {
    g.fillStyle = '#09392e'; g.fillRect(0, 0, 1024, 144)
    g.fillStyle = '#eac88a'; g.fillRect(0, 138, 1024, 6)
    if (studio) drawMcGrindMark(g, 68, 22, 100)
    else cupMark(g, 88, 62, 84, '#33f19c')
    g.fillStyle = '#fff4d6'; g.font = `700 ${studio ? 106 : 66}px ${FONT}`; g.textBaseline = 'middle'
    g.fillText(studio ? 'McGrind' : 'McGRIND   /   TERRACE', studio ? 214 : 166, 72, 790)
  }), toneMapped: false }))
  fascia.position.set(studio ? -22.47 : -19.85, studio ? 4.03 : 4.09, studio ? -46.89 : -46.51)
  fascia.userData.ghost = true
  room.group.add(fascia)
  build(parts, room.group)
  return room
}

/**
 * McGrind's glass show window: two lit bays either side of the door (a painted view of the kitchen and display case
 * behind steel-framed glass) and a take-away hatch on the right with a counter, two staff behind it and customers
 * in front. The door at (cx, cz + d / 2) stays clear. Parts are merged per material and tapped through (ghost).
 */
export function mcgrindWindow(cx: number, cz: number, d: number, many: boolean): Built {
  const group = new THREE.Group(); group.name = 'mcgrind-window'
  const parts: Parts = new Map()
  const face = cz + d / 2
  const steel = std(0x1f2a26, 0.4, 0.6), cream = std(0xfff4dc, 0.6), green = std(0x0f7a48, 0.55), wood = std(0x8a5a36, 0.65)
  const glass = new THREE.MeshStandardMaterial({ color: 0xdff5ea, emissive: __STUDIO_TITLE__ ? 0xf5faff : 0, emissiveIntensity:.30, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.16, depthWrite: false })
  const view = (variant: number) => {
    const t = tex(512, 320, (g) => {
      const wall = g.createLinearGradient(0, 0, 0, 320); wall.addColorStop(0, '#fff1d2'); wall.addColorStop(1, '#f1d9a8'); g.fillStyle = wall; g.fillRect(0, 0, 512, 320)
      g.fillStyle = MCGRIND_GREEN; g.fillRect(0, 214, 512, 106)
      g.fillStyle = '#17f790'; g.fillRect(0, 210, 512, 6)
      // pendant lamps with a warm glow
      for (const lx of [90, 256, 422]) {
        g.fillStyle = '#2a2a2a'; g.fillRect(lx - 1.5, 0, 3, 52)
        const glow = g.createRadialGradient(lx, 66, 4, lx, 66, 70); glow.addColorStop(0, 'rgba(255,214,120,.95)'); glow.addColorStop(1, 'rgba(255,214,120,0)'); g.fillStyle = glow; g.fillRect(lx - 72, 0, 144, 140)
        g.fillStyle = '#ffe3a3'; g.beginPath(); g.arc(lx, 62, 16, 0, Math.PI * 2); g.fill()
      }
      if (variant === 0) {
        // shelves of cups and jars, and a coffee machine
        g.fillStyle = '#6b3a1f'; g.fillRect(30, 118, 190, 7); g.fillRect(30, 168, 190, 7)
        for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#fff4dc' : '#e9b872'; g.fillRect(40 + i * 22, 98, 14, 20); g.fillStyle = i % 3 ? '#e89ab0' : '#8a5a36'; g.fillRect(40 + i * 22, 148, 14, 20) }
        g.fillStyle = '#b9c0c6'; g.fillRect(300, 120, 150, 90); g.fillStyle = '#23262a'; g.fillRect(318, 136, 40, 40); g.fillRect(392, 136, 40, 40); g.fillStyle = '#17f790'; g.fillRect(366, 140, 18, 8)
      } else {
        // a display case of fries, burgers and boba under a menu board
        g.fillStyle = '#0f7a48'; g.fillRect(40, 70, 190, 70); g.strokeStyle = '#17f790'; g.lineWidth = 4; g.strokeRect(42, 72, 186, 66)
        g.fillStyle = '#fff4dc'; g.font = '700 22px sans-serif'; g.fillText('COFFEE  BOBA', 56, 100); g.fillText('SMOOTHIES', 56, 128)
        g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(270, 130, 200, 84); g.fillStyle = '#e2a24a'; for (let i = 0; i < 4; i++) g.fillRect(282 + i * 46, 168, 34, 34)
        g.fillStyle = '#e89ab0'; for (let i = 0; i < 3; i++) g.fillRect(290 + i * 58, 140, 18, 28)
      }
    })
    return new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.7, roughness: 0.8 })
  }
  const bays = [{ x: cx - 2.9, hatch: false }, { x: cx + 2.9, hatch: true }]
  let transferBag:THREE.Group|undefined
  const obstacles: Obstacle[] = []
  bays.forEach((b, i) => {
    const bw = 2.5, y0 = 0.95, bh = 1.65
    if (!__STUDIO_TITLE__) {
      put(parts, view(i), new THREE.PlaneGeometry(bw, bh), b.x, y0 + bh / 2, face + (__STUDIO_TITLE__ ? -.75 : .04))
    } else if (b.hatch) {
      // Real depth at the open hatch, not a painted kitchen. Continuous roof belongs to mcgrindDining.
      box(parts, cream, 2.46,3.12,.08,b.x,0,face-2.72)
      box(parts, green,2.4,.95,.66,b.x,0,face-1.55)
      box(parts, wood,2.5,.06,.72,b.x,.95,face-1.55)
      for (const x of [-.8,-.25,.35,.9]){
        box(parts, cream,.21,.18,.22,b.x+x,1.01,face-1.4)
        box(parts, steel,.20,.025,.21,b.x+x,1.19,face-1.4)
      }
      box(parts, steel,.7,.45,.5,b.x-.67,1.01,face-1.58)
      box(parts, wood,2.29,.05,.34,b.x,2.15,face-2.47)
      for(const x of [-.8,-.4,0,.4,.8])cyl(parts,cream,.068,.055,.17,b.x+x,2.2,face-2.42,10)
    } else {
      // Real depth behind the glass: waiting bench, side table and warm oak backdrop.
      box(parts, wood, 2.25, .12, .58, b.x, .45, face - 1.3)
      box(parts, green, 2.25, .36, .16, b.x, .55, face - 1.61)
      box(parts, cream, 2.45, 3.15, .08, b.x, 0, face - 2.72)
      box(parts, cream, .49, .06, .49, b.x + .77, .64, face - .75)
      cyl(parts, steel, .045, .09, .63, b.x + .77, .01, face - .75, 10)
    }
    // steel frame, mullion and a cream sill under it
    box(parts, steel, bw + 0.14, 0.07, 0.1, b.x, y0 - 0.04, face + 0.1); box(parts, steel, bw + 0.14, 0.07, 0.1, b.x, y0 + bh - 0.03, face + 0.1)
    for (const sx of [-1, 1]) box(parts, steel, 0.07, bh + 0.1, 0.1, b.x + sx * (bw / 2 + 0.035), y0 - 0.05, face + 0.1)
    box(parts, steel, 0.05, bh, 0.08, b.x, y0, face + 0.1)
    box(parts, cream, bw + 0.3, 0.07, 0.3, b.x, y0 - 0.11, face + 0.16)
    box(parts, green, bw + 0.3, 0.9, 0.06, b.x, 0.04, face + 0.03)
    // glass: the whole bay on the left, only the upper half over the hatch on the right
    const gh = b.hatch ? bh * 0.42 : bh
    put(parts, glass, new THREE.PlaneGeometry(bw, gh), b.x, y0 + bh - gh / 2, face + 0.09)
    if (b.hatch) {
      if (__STUDIO_TITLE__) {
        const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.65, 0.39), new THREE.MeshBasicMaterial({ toneMapped: false, map: tex(512, 88, g => {
          g.fillStyle = '#10382d'; g.fillRect(0, 0, 512, 88)
          g.fillStyle = '#dab675'; g.fillRect(0, 84, 512, 4)
          g.fillStyle = '#fff4d6'; g.font = '700 43px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'
          g.fillText('ORDER & PICK UP', 256, 43)
        }) }))
        sign.position.set(b.x, 2.84, face + 0.14)
        sign.userData.ghost = true
        group.add(sign)
      }
      box(parts, wood, bw + 0.2, 0.06, 0.62, b.x, 0.98, face + 0.62); box(parts, green, bw + 0.2, 0.98, 0.5, b.x, 0, face + 0.62)
      for (const k of [-0.7, 0.1, 0.8]) { box(parts, cream, 0.2, 0.1, 0.2, b.x + k, 1.04, face + 0.62); cyl(parts, cream, 0.05, 0.04, 0.13, b.x + k + 0.3, 1.04, face + 0.55, 10) }
      if(__STUDIO_TITLE__){
        const kraft=std(0xc4a77a,.85)
        // Boxed meal on the pickup ledge, between the staff and receiving customer.
        const bagParts:Parts=new Map()
        box(bagParts,kraft,.36,.30,.23,0,0,0)
        box(bagParts,green,.29,.045,.025,0,.225,.12)
        box(bagParts,kraft,.025,.10,.025,-.11,.30,0)
        box(bagParts,kraft,.025,.10,.025,.11,.30,0)
        box(bagParts,kraft,.24,.022,.025,0,.40,0)
        transferBag = new THREE.Group();transferBag.name='McGrind pickup bag'
        build(bagParts,transferBag,false);transferBag.position.set(b.x-.55,1.035,face+.42)
        group.add(transferBag)
      }
      obstacles.push({ kind: 'box', x: b.x, z: face + 0.62, hx: bw / 2 + 0.1, hz: 0.3 })
    } else obstacles.push({ kind: 'box', x: b.x, z: face + 0.2, hx: bw / 2 + 0.1, hz: 0.2 })
  })
  // The door: a normal single door (1.3 m wide, 2.2 m high) in a steel frame with a glass transom, and solid green
  // panels either side of it, so the opening between the two bays is no wider than a door (it used to be 3.3 m).
  {
    const dw = 1.3, dh = 2.2, top = 2.6, zf = face + 0.1
    for (const sx of [-1, 1]) {
      const px = cx + sx * (dw / 2 + 0.45)
      box(parts, green, 0.9, top, 0.16, px, 0, face + 0.05)
      box(parts, cream, 0.9, 0.16, 0.2, px, 0, face + 0.06)                    // cream kick plate
      box(parts, steel, 0.9, 0.05, 0.2, px, top - 0.05, face + 0.06)
      box(parts, steel, 0.05, top, 0.2, px + sx * 0.425, 0, face + 0.06)
    }
    for (const sx of [-1, 1]) box(parts, steel, 0.07, dh + 0.07, 0.14, cx + sx * (dw / 2 + 0.035), 0, zf)   // jambs
    box(parts, steel, dw + 0.14, 0.07, 0.14, cx, dh, zf)                         // head
    box(parts, steel, dw + 0.14, 0.05, 0.14, cx, top - 0.05, zf)
    put(parts, glass, new THREE.PlaneGeometry(dw, top - dh - 0.12), cx, dh + 0.07 + (top - dh - 0.12) / 2, zf)   // transom
    put(parts, glass, new THREE.PlaneGeometry(dw - 0.06, dh - 0.05), cx, (dh - 0.05) / 2 + 0.03, zf + 0.02)      // door leaf
    box(parts, steel, dw - 0.06, 0.04, 0.05, cx, 0.4, zf + 0.04); box(parts, steel, dw - 0.06, 0.04, 0.05, cx, dh - 0.12, zf + 0.04)
    box(parts, steel, 0.04, 0.55, 0.06, cx + dw / 2 - 0.14, 0.7, zf + 0.09)      // pull handle
    box(parts, cream, dw + 0.5, 0.05, 0.5, cx, 0, face + 0.3)                    // threshold step
  }
  build(parts, group, false)
  const people = new THREE.Group(); people.name = 'mcgrind-window-people'; group.add(people)
  const crew = { bottom: 0x23262a, shoes: 0x1a1c1f }
  const staff: Cast[] = [
    { model: 'woman2', look: { ...crew, top: 0x0f7a48, skin: 0x8d5a3b, hair: 0x16110e } },
    { model: 'man2', look: { ...crew, top: 0x0f7a48, skin: 0x5a3825, hair: 0x0e0c0b } },
  ]
  // Two staff at the hatch (facing the street), and customers waiting in front of it (facing the window).
  if (__STUDIO_TITLE__) {
    // One live rig performs the handoff; the second employee stays an inexpensive
    // instanced pose. This is ambient animation only, never a purchase or reward.
    const server=posedHuman(staff[0]!.model,{pose:'serve',look:staff[0]!.look,height:1.66,detail:.5,onReady:()=>server.traverse(o=>{o.userData.ghost=true;o.raycast=()=>undefined})})
    server.name='McGrind serving employee';server.position.set(cx+2.35,0,face+.10);people.add(server)
    server.traverse(o=>{o.userData.ghost=true;o.raycast=()=>undefined})
    if(many)hallCrowd(people,[{x:cx+3.45,z:face+.22,yaw:0}],staff.slice(1),{cap:1,pose:'stand'})
    people.userData.serveTick=(time:number)=>{
      if(!server.userData.serveReach||!transferBag)return
      // Hold, reach across the open lower hatch, place on the ledge, withdraw.
      // Reset between orders while the pickup prop is hidden, never snap it back in view.
      const t=((time%9)+9)%9
      const reach=THREE.MathUtils.smoothstep(t,1,2.15)*(1-THREE.MathUtils.smoothstep(t,3.1,4.4))
      server.userData.serveReach(reach)
      server.position.z=face+.1+reach*.09
      const pass=THREE.MathUtils.smoothstep(t,1,2.75)
      transferBag.position.z=face+.40+pass*.37
      transferBag.position.y=1.035+.055*Math.sin(Math.PI*pass)
      transferBag.visible=t<7.5
    }
  } else hallCrowd(people, [{ x: cx + 2.35, z: face + 0.22, yaw: 0 }, { x: cx + 3.45, z: face + 0.22, yaw: 0 }], staff, { cap: many ? 2 : 1, pose:'stand' })
  hallCrowd(people, [{ x: cx + 1.9, z: face + 1.7, yaw: Math.PI }, { x: cx + 3.9, z: face + 1.5, yaw: Math.PI }, { x: cx - 2.4, z: face + 1.2, yaw: Math.PI }], [...STUDENTS.slice(0, 4)], { cap: many ? 3 : 2, pose: 'stand' })
  return { group, obstacles, people }
}
