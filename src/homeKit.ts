// The home kit: the furniture catalogue's pieces (homesShop.ts FURN), the outside of the garden duplex and the
// hillside mansion (wall finish, wall colour, roof) and the lamp lights. Lazy-loaded with homes.ts.
// Every piece is built from simple low-poly parts, front towards +z, standing on y = 0; homes.ts merges each one
// into a mesh per material, so a piece costs a few draw calls whatever it is made of. Original designs only.
import * as THREE from 'three'
import { houseplantGeometry, houseplantMaterial } from './trees.ts'
import type { FinishId, RoofId } from './homesShop.ts'

/** The home's shared materials a piece may use (homes.ts `mats`). Upholstery is `sofa`, frames and tops `wood`. */
export type KitBase = Record<'sofa' | 'accent' | 'rug' | 'metal' | 'wood' | 'white' | 'linen' | 'dark' | 'stone' | 'marble' | 'chrome' | 'pot' | 'black' | 'screen' | 'shade' | 'glass', THREE.Material>

const std = (color: number, roughness = 0.8, metalness = 0, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra })
/** The kit's own colours, made once per home build (and freed with it). */
export function kitMats() {
  return {
    red: std(0xb8433a, 0.6), green: std(0x2f6b3a, 0.85), felt: std(0x1f6b3a, 0.95), blue: std(0x1f4f8a, 0.55), cork: std(0xc89a6a, 0.95),
    mat: std(0x7d5ba6, 0.95), cactus: std(0x4f8a3a, 0.8), terracotta: std(0xb5653f, 0.8), ceramic: std(0xf1ede4, 0.3), glaze: std(0x2f5d86, 0.25),
    blossom: std(0xf2b8c6, 0.8), brass: std(0xc8a14a, 0.3, 0.85), wicker: std(0xc8a070, 0.85, 0, { side: THREE.DoubleSide }),
    cloth: std(0xe8dccb, 0.95, 0, { side: THREE.DoubleSide }), canvas: std(0xefe7da, 0.9, 0, { side: THREE.DoubleSide }), net: std(0xf4f4f2, 0.9, 0, { transparent: true, opacity: 0.7 }),
    paper: std(0xf6f3ea, 0.9), ball1: std(0xe8c33a, 0.3), ball2: std(0xc23a2b, 0.3), ball3: std(0x2a4fa0, 0.3), ocean: std(0x3c7fb0, 0.45),
  }
}
export type KitMats = ReturnType<typeof kitMats>

// ---- part helpers (each adds a mesh to g and returns it) ----
const mesh = (g: THREE.Group, geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; g.add(o); return o }
const box = (g: THREE.Group, w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) => mesh(g, new THREE.BoxGeometry(w, h, d), m, x, y + h / 2, z)
const cyl = (g: THREE.Group, rt: number, rb: number, h: number, m: THREE.Material, x = 0, y = 0, z = 0, seg = 14) => mesh(g, new THREE.CylinderGeometry(rt, rb, h, seg), m, x, y + h / 2, z)
const ball = (g: THREE.Group, r: number, m: THREE.Material, x = 0, y = 0, z = 0, sy = 1) => mesh(g, new THREE.SphereGeometry(r, 14, 10).scale(1, sy, 1), m, x, y, z)
/** Upholstery: a box with its top puffed a little, so it reads soft. */
function soft(g: THREE.Group, w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) {
  const geo = new THREE.BoxGeometry(w, h, d, 2, 2, 2)
  const pos = geo.getAttribute('position') as THREE.BufferAttribute
  for (let i = 0; i < pos.count; i++) { const px = pos.getX(i), py = pos.getY(i), pz = pos.getZ(i); const k = 1 + 0.06 * (1 - Math.abs(px) / (w / 2)) * (1 - Math.abs(pz) / (d / 2)); pos.setY(i, py * (py > 0 ? k : 1)) }
  geo.computeVertexNormals()
  return mesh(g, geo, m, x, y + h / 2, z)
}
const legs4 = (g: THREE.Group, m: THREE.Material, hx: number, hz: number, h: number, t = 0.035, y = 0) => { for (const [x, z] of [[-hx, -hz], [hx, -hz], [-hx, hz], [hx, hz]] as const) box(g, t, h, t, m, x, y, z) }

function chair(g: THREE.Group, M: KitBase, x: number, z: number, ry: number) {
  const c = new THREE.Group()
  soft(c, 0.46, 0.08, 0.46, M.sofa, 0, 0.44, 0); soft(c, 0.46, 0.5, 0.08, M.sofa, 0, 0.5, -0.2); legs4(c, M.wood, 0.2, 0.2, 0.44, 0.035)
  c.position.set(x, 0, z); c.rotation.y = ry; g.add(c)
}
function officeChair(g: THREE.Group, M: KitBase, x: number, z: number, ry: number) {
  const c = new THREE.Group()
  for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; const leg = box(c, 0.05, 0.04, 0.32, M.black, Math.sin(a) * 0.15, 0.05, Math.cos(a) * 0.15); leg.rotation.y = a; ball(c, 0.03, M.black, Math.sin(a) * 0.3, 0.03, Math.cos(a) * 0.3) }
  cyl(c, 0.03, 0.03, 0.38, M.chrome, 0, 0.09); soft(c, 0.5, 0.08, 0.5, M.sofa, 0, 0.46, 0); const back = soft(c, 0.46, 0.62, 0.07, M.sofa, 0, 0.56, -0.24); back.rotation.x = -0.1
  for (const s of [-1, 1]) box(c, 0.05, 0.03, 0.3, M.black, s * 0.27, 0.66, 0)
  c.position.set(x, 0, z); c.rotation.y = ry; g.add(c)
}
const LAMP_BULB = new Map<string, [number, number, number]>()

/** Build one catalogue piece. Returns null for an id it does not know. Lamps record where their bulb is. */
export function buildFurn(id: string, M: KitBase, K: KitMats): THREE.Group | null {
  const g = new THREE.Group()
  const bulb = (x: number, y: number, z: number) => { g.userData.bulb = [x, y, z]; LAMP_BULB.set(id, [x, y, z]) }
  switch (id) {
    // ---------------- seating
    case 'f-chair': chair(g, M, 0, 0, 0); break
    case 'f-barstools': for (const x of [-0.3, 0.3]) { cyl(g, 0.2, 0.2, 0.02, M.metal, x, 0); cyl(g, 0.025, 0.025, 0.72, M.metal, x, 0.02); const r = mesh(g, new THREE.TorusGeometry(0.15, 0.012, 6, 20), M.metal, x, 0.28, 0); r.rotation.x = Math.PI / 2; cyl(g, 0.19, 0.17, 0.07, M.sofa, x, 0.72) } break
    case 'f-wingback': {
      soft(g, 0.8, 0.4, 0.75, M.sofa, 0, 0.12, 0.02); soft(g, 0.8, 0.85, 0.18, M.sofa, 0, 0.45, -0.32)
      for (const s of [-1, 1]) { soft(g, 0.14, 0.55, 0.42, M.sofa, s * 0.38, 0.72, -0.14); soft(g, 0.14, 0.24, 0.62, M.sofa, s * 0.38, 0.45, 0.04) }
      soft(g, 0.42, 0.3, 0.1, M.accent, 0, 0.62, -0.18); legs4(g, M.wood, 0.34, 0.3, 0.12, 0.05)
      break
    }
    case 'f-rocker': {
      for (const x of [-0.26, 0.26]) { const arc = new THREE.TorusGeometry(1.4, 0.025, 6, 14, 0.72); arc.rotateZ(-Math.PI / 2 - 0.36); arc.rotateY(Math.PI / 2); mesh(g, arc, M.wood, x, 1.42, 0) }
      for (const [x, z] of [[-0.24, -0.2], [0.24, -0.2], [-0.24, 0.2], [0.24, 0.2]] as const) box(g, 0.035, 0.42, 0.035, M.wood, x, 0.04, z)
      box(g, 0.55, 0.05, 0.5, M.wood, 0, 0.42); soft(g, 0.5, 0.06, 0.45, M.sofa, 0, 0.47)
      for (const s of [-1, 1]) box(g, 0.035, 0.6, 0.035, M.wood, s * 0.24, 0.45, -0.24)
      const back = soft(g, 0.46, 0.5, 0.06, M.sofa, 0, 0.55, -0.24); back.rotation.x = -0.18
      break
    }
    case 'f-beanbag': ball(g, 0.45, M.sofa, 0, 0.28, 0, 0.62); ball(g, 0.3, M.sofa, 0, 0.46, -0.18, 0.7); break
    case 'f-pouf': cyl(g, 0.3, 0.3, 0.38, M.sofa, 0, 0, 0, 20); { const r = mesh(g, new THREE.TorusGeometry(0.3, 0.015, 6, 28), M.accent, 0, 0.38, 0); r.rotation.x = Math.PI / 2 } break
    case 'f-loveseat': {
      soft(g, 1.7, 0.42, 0.9, M.sofa, 0, 0.1, 0); soft(g, 1.7, 0.5, 0.22, M.sofa, 0, 0.45, -0.34)
      for (const s of [-1, 1]) { soft(g, 0.2, 0.3, 0.9, M.sofa, s * 0.75, 0.45, 0); soft(g, 0.64, 0.14, 0.66, M.sofa, s * 0.33, 0.52, 0.06); soft(g, 0.42, 0.32, 0.12, M.accent, s * 0.4, 0.62, -0.18).rotation.x = -0.25 }
      legs4(g, M.metal, 0.75, 0.38, 0.1, 0.05)
      break
    }
    case 'f-daybed': {
      box(g, 2.0, 0.3, 0.9, M.wood, 0, 0.1, 0); soft(g, 1.9, 0.18, 0.82, M.sofa, 0, 0.4, 0.02); soft(g, 2.0, 0.45, 0.12, M.sofa, 0, 0.4, -0.42)
      for (const s of [-1, 1]) { soft(g, 0.12, 0.4, 0.9, M.sofa, s * 0.95, 0.4, 0); const b = cyl(g, 0.1, 0.1, 0.6, M.accent, s * 0.62, 0.38, -0.22); b.rotation.z = Math.PI / 2 }
      legs4(g, M.metal, 0.92, 0.38, 0.1, 0.05)
      break
    }
    case 'f-office': officeChair(g, M, 0, 0, 0); break
    case 'f-eggchair': {
      cyl(g, 0.38, 0.4, 0.04, M.metal); cyl(g, 0.03, 0.03, 1.95, M.metal, 0, 0.04, -0.55)
      box(g, 0.05, 0.05, 0.6, M.metal, 0, 1.97, -0.28); cyl(g, 0.008, 0.008, 0.25, M.metal, 0, 1.72, 0)
      const shell = new THREE.SphereGeometry(0.55, 22, 14, Math.PI / 2 + 0.95, Math.PI * 2 - 1.9, 0.15, Math.PI - 0.15); shell.scale(1, 1.22, 1)
      mesh(g, shell, K.wicker, 0, 1.05, 0); ball(g, 0.4, M.sofa, 0, 0.62, 0.02, 0.32); soft(g, 0.42, 0.34, 0.1, M.accent, 0, 0.78, -0.3)
      break
    }
    case 'f-floorcush': for (const x of [-0.38, 0.38]) soft(g, 0.6, 0.14, 0.6, M.sofa, x, 0, 0); { const b = cyl(g, 0.09, 0.09, 0.5, M.accent, 0, 0.14, -0.38); b.rotation.z = Math.PI / 2; b.position.y = 0.14 } break
    // ---------------- tables (tops and frames are `wood`, so recolouring a table changes them)
    case 'f-sidetable': cyl(g, 0.18, 0.2, 0.02, M.metal); cyl(g, 0.03, 0.03, 0.53, M.metal, 0, 0.02); cyl(g, 0.25, 0.25, 0.04, M.wood, 0, 0.55, 0, 24); cyl(g, 0.06, 0.05, 0.16, K.ceramic, 0.05, 0.59); break
    case 'f-console': box(g, 1.4, 0.04, 0.38, M.wood, 0, 0.78); box(g, 1.3, 0.025, 0.32, M.wood, 0, 0.2); legs4(g, M.metal, 0.66, 0.16, 0.78, 0.03); cyl(g, 0.07, 0.05, 0.3, K.glaze, -0.4, 0.82); box(g, 0.26, 0.06, 0.2, M.accent, 0.35, 0.82); box(g, 0.22, 0.05, 0.18, M.white, 0.35, 0.88); break
    case 'f-rounddining': {
      cyl(g, 0.35, 0.38, 0.04, M.metal, 0, 0, 0, 20); cyl(g, 0.08, 0.08, 0.69, M.metal, 0, 0.04); cyl(g, 0.75, 0.75, 0.05, M.wood, 0, 0.73, 0, 32)
      for (let k = 0; k < 4; k++) { const a = (k / 4) * Math.PI * 2 + Math.PI / 4; chair(g, M, Math.sin(a) * 0.95, Math.cos(a) * 0.95, a + Math.PI) }
      cyl(g, 0.09, 0.07, 0.22, K.ceramic, 0, 0.78)
      break
    }
    case 'f-nesting': box(g, 0.55, 0.03, 0.45, M.wood, -0.1, 0.5); legs4(g, M.metal, 0.25, 0.2, 0.5, 0.025); { const s = new THREE.Group(); box(s, 0.45, 0.03, 0.4, M.wood, 0, 0.4); legs4(s, M.metal, 0.2, 0.18, 0.4, 0.025); s.position.set(0.22, 0, 0.12); g.add(s) } break
    case 'f-nightstand': box(g, 0.5, 0.5, 0.42, M.wood, 0, 0.06); legs4(g, M.metal, 0.22, 0.18, 0.06, 0.03); box(g, 0.44, 0.012, 0.01, M.dark, 0, 0.31, 0.215); ball(g, 0.018, M.metal, 0, 0.42, 0.22); box(g, 0.2, 0.04, 0.15, M.accent, 0.08, 0.56); break
    case 'f-gamingdesk': {
      box(g, 1.6, 0.04, 0.75, M.wood, 0, 0.74, -0.2); for (const s of [-1, 1]) box(g, 0.05, 0.74, 0.6, M.metal, s * 0.75, 0, -0.2)
      for (const s of [-1, 1]) { const mon = new THREE.Group(); box(mon, 0.64, 0.4, 0.03, M.black, 0, 0, 0); mesh(mon, new THREE.PlaneGeometry(0.6, 0.36), M.screen, 0, 0.2, 0.017); mon.position.set(s * 0.34, 0.9, -0.45); mon.rotation.y = -s * 0.22; g.add(mon); cyl(g, 0.012, 0.012, 0.16, M.black, s * 0.34, 0.78, -0.48) }
      box(g, 0.46, 0.02, 0.15, M.black, 0, 0.78, -0.05); ball(g, 0.03, M.black, 0.34, 0.79, -0.05, 0.5); box(g, 1.5, 0.012, 0.012, M.screen, 0, 0.73, 0.17)
      officeChair(g, M, 0, 0.5, Math.PI)
      break
    }
    case 'f-tvunit': box(g, 2.0, 0.42, 0.42, M.wood, 0, 0.12); legs4(g, M.metal, 0.9, 0.16, 0.12, 0.04); for (const x of [-0.5, 0, 0.5]) box(g, 0.01, 0.38, 0.01, M.dark, x, 0.14, 0.215); box(g, 0.9, 0.08, 0.12, M.black, 0, 0.54, -0.05); break
    case 'f-bartable': cyl(g, 0.25, 0.27, 0.03, M.metal, 0, 0, 0, 20); cyl(g, 0.04, 0.04, 1.02, M.metal, 0, 0.03); cyl(g, 0.35, 0.35, 0.04, M.wood, 0, 1.05, 0, 24); break
    // ---------------- beds (headboard `sofa`, frame `wood`)
    case 'f-singlebed': box(g, 1.0, 0.3, 2.0, M.wood, 0, 0.1); soft(g, 0.95, 0.22, 1.95, M.linen, 0, 0.4); soft(g, 0.98, 0.08, 1.2, M.white, 0, 0.6, 0.35); soft(g, 0.6, 0.14, 0.35, M.white, 0, 0.62, -0.72); soft(g, 1.1, 0.9, 0.1, M.sofa, 0, 0.3, -1.0); soft(g, 0.98, 0.05, 0.4, M.accent, 0, 0.66, 0.75); legs4(g, M.wood, 0.45, 0.95, 0.1, 0.06); break
    case 'f-canopybed': {
      box(g, 2.0, 0.3, 2.2, M.wood, 0, 0.1); soft(g, 1.95, 0.22, 2.1, M.linen, 0, 0.4, 0.02); soft(g, 1.98, 0.08, 1.3, M.white, 0, 0.6, 0.42); for (const s of [-1, 1]) soft(g, 0.7, 0.16, 0.38, M.white, s * 0.45, 0.62, -0.78)
      soft(g, 2.0, 1.0, 0.12, M.sofa, 0, 0.3, -1.08)
      for (const [x, z] of [[-1, -1.1], [1, -1.1], [-1, 1.1], [1, 1.1]] as const) cyl(g, 0.05, 0.05, 2.35, M.wood, x, 0, z)
      box(g, 2.1, 0.06, 0.06, M.wood, 0, 2.32, -1.1); box(g, 2.1, 0.06, 0.06, M.wood, 0, 2.32, 1.1); box(g, 0.06, 0.06, 2.26, M.wood, -1, 2.32, 0); box(g, 0.06, 0.06, 2.26, M.wood, 1, 2.32, 0)
      box(g, 2.0, 0.02, 2.2, K.cloth, 0, 2.3); for (const [x, z] of [[-1, -1.1], [1, -1.1], [-1, 1.1], [1, 1.1]] as const) box(g, 0.05, 1.9, 0.36, K.cloth, x, 0.4, z)
      break
    }
    case 'f-bunkbed': {
      for (const [x, z] of [[-0.5, -1.0], [0.5, -1.0], [-0.5, 1.0], [0.5, 1.0]] as const) box(g, 0.07, 1.85, 0.07, M.wood, x, 0, z)
      for (const y of [0.25, 1.25]) { box(g, 1.0, 0.08, 2.0, M.wood, 0, y); soft(g, 0.92, 0.16, 1.9, M.linen, 0, y + 0.08); soft(g, 0.94, 0.06, 1.1, M.white, 0, y + 0.24, 0.35); soft(g, 0.55, 0.12, 0.32, M.white, 0, y + 0.26, -0.72) }
      for (const s of [-1, 1]) soft(g, 1.0, 0.45, 0.06, M.sofa, 0, 1.33, s * 1.0); box(g, 0.04, 0.2, 1.4, M.wood, -0.5, 1.55, -0.2)
      for (const z of [0.75, 0.95]) box(g, 0.04, 1.4, 0.04, M.wood, 0.55, 0.25, z); for (let k = 0; k < 4; k++) box(g, 0.04, 0.03, 0.24, M.wood, 0.55, 0.45 + k * 0.28, 0.85)
      break
    }
    case 'f-platformbed': box(g, 2.4, 0.18, 2.5, M.wood, 0, 0, 0.05); soft(g, 2.0, 0.25, 2.1, M.linen, 0, 0.18, 0.1); soft(g, 2.02, 0.08, 1.3, M.white, 0, 0.43, 0.5); for (const s of [-1, 1]) soft(g, 0.75, 0.16, 0.4, M.white, s * 0.48, 0.45, -0.72); soft(g, 2.4, 0.8, 0.08, M.sofa, 0, 0.2, -1.22); soft(g, 2.02, 0.06, 0.5, M.accent, 0, 0.5, 0.95); break
    // ---------------- storage
    case 'f-bookcase': {
      for (const s of [-1, 1]) box(g, 0.03, 2.0, 0.35, M.wood, s * 0.485, 0)
      for (const y of [0, 0.42, 0.82, 1.22, 1.62, 1.97]) box(g, 0.94, 0.03, 0.33, M.wood, 0, y)
      box(g, 0.97, 2.0, 0.01, M.dark, 0, 0, -0.17)
      const cols = [M.accent, K.red, M.white, K.glaze, M.dark, K.green, K.cork]
      for (const [sh, y] of [[0, 0.03], [1, 0.45], [2, 0.85], [3, 1.25]] as const) { let x = -0.43; let k = sh * 3; while (x < 0.36) { const w = 0.04 + ((k * 7) % 5) * 0.012, h = 0.24 + ((k * 5) % 4) * 0.035; box(g, w, h, 0.22, cols[k % cols.length]!, x + w / 2, y, 0.02); x += w + 0.006; k++ } }
      break
    }
    case 'f-sideboard': box(g, 1.8, 0.7, 0.45, M.wood, 0, 0.15); legs4(g, M.metal, 0.82, 0.18, 0.15, 0.04); for (const x of [-0.45, 0, 0.45]) box(g, 0.01, 0.64, 0.01, M.dark, x, 0.18, 0.226); cyl(g, 0.12, 0.08, 0.34, K.glaze, -0.5, 0.85); cyl(g, 0.16, 0.1, 0.07, K.ceramic, 0.4, 0.85, 0, 18); break
    case 'f-wardrobe': box(g, 1.4, 2.1, 0.6, M.wood, 0, 0.05); box(g, 1.46, 0.05, 0.64, M.wood, 0, 2.15); box(g, 0.01, 1.98, 0.01, M.dark, 0, 0.1, 0.305); for (const s of [-1, 1]) box(g, 0.02, 0.3, 0.02, M.metal, s * 0.06, 1.0, 0.32); legs4(g, M.wood, 0.64, 0.24, 0.05, 0.05); break
    case 'f-shelves': {
      for (const s of [-1, 1]) { const r = box(g, 0.04, 1.85, 0.04, M.wood, s * 0.38, 0, 0); r.rotation.x = -0.12 }
      for (let k = 0; k < 4; k++) { const y = 0.25 + k * 0.42, d = 0.4 - k * 0.07; box(g, 0.76, 0.025, d, M.wood, 0, y, 0.05 - k * 0.05) }
      cyl(g, 0.08, 0.06, 0.14, K.terracotta, -0.2, 0.275, 0.05); mesh(g, houseplantGeometry(23, 0.32, 0.22), houseplantMaterial(), -0.2, 0.41, 0.05)
      box(g, 0.25, 0.18, 0.15, M.accent, 0.15, 0.695, 0); cyl(g, 0.06, 0.06, 0.12, K.ceramic, -0.15, 1.115, -0.05); box(g, 0.2, 0.14, 0.1, K.glaze, 0.12, 1.535, -0.1)
      break
    }
    // ---------------- lighting (the glow is `shade`, which takes the home's lamp colour)
    case 'f-arclamp': {
      box(g, 0.36, 0.05, 0.36, M.marble, -0.4, 0); cyl(g, 0.02, 0.02, 1.7, M.metal, -0.4, 0.05)
      const arc = new THREE.TorusGeometry(0.4, 0.018, 6, 20, Math.PI); mesh(g, arc, M.metal, 0, 1.75, 0)
      const dome = new THREE.SphereGeometry(0.22, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2); dome.rotateX(Math.PI); mesh(g, dome, M.shade, 0.4, 1.66, 0); cyl(g, 0.01, 0.01, 0.1, M.metal, 0.4, 1.66)
      bulb(0.4, 1.52, 0)
      break
    }
    case 'f-tablelamp': cyl(g, 0.18, 0.2, 0.02, M.metal); cyl(g, 0.03, 0.03, 0.53, M.metal, 0, 0.02); cyl(g, 0.22, 0.22, 0.04, M.wood, 0, 0.55, 0, 24); ball(g, 0.1, K.ceramic, 0, 0.68); cyl(g, 0.012, 0.012, 0.12, M.metal, 0, 0.76); cyl(g, 0.12, 0.17, 0.22, M.shade, 0, 0.84); bulb(0, 0.9, 0); break
    case 'f-pendant': for (const [x, z, h] of [[-0.3, 0, 0.75], [0.25, -0.15, 0.6], [0.1, 0.25, 0.9]] as const) { cyl(g, 0.005, 0.005, h, M.black, x, 2.95 - h, z); ball(g, 0.13, M.shade, x, 2.95 - h - 0.1, z) } box(g, 0.7, 0.03, 0.12, M.metal, 0, 2.95); bulb(0, 2.1, 0); break
    case 'f-lantern': {
      box(g, 0.32, 0.03, 0.32, M.black, 0, 0); for (const [x, z] of [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14]] as const) box(g, 0.025, 0.62, 0.025, M.black, x, 0.03, z)
      box(g, 0.25, 0.55, 0.25, M.shade, 0, 0.06); const cap = new THREE.ConeGeometry(0.24, 0.16, 4); cap.rotateY(Math.PI / 4); mesh(g, cap, M.black, 0, 0.73, 0); bulb(0, 0.35, 0)
      break
    }
    case 'f-neon': {
      box(g, 1.25, 0.55, 0.02, M.glass, 0, 1.35, -0.02)
      const pts: THREE.Vector3[] = []; for (let k = 0; k <= 40; k++) { const u = k / 40; pts.push(new THREE.Vector3(-0.5 + u, 1.62 + Math.sin(u * Math.PI * 3) * 0.14, 0.02)) }
      mesh(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.018, 6), M.shade, 0, 0, 0)
      bulb(0, 1.62, 0.25)
      break
    }
    // ---------------- decor
    case 'f-floorvase': {
      const prof = [[0.0, 0], [0.13, 0], [0.17, 0.12], [0.18, 0.3], [0.12, 0.5], [0.07, 0.6], [0.08, 0.66]].map(([r, y]) => new THREE.Vector2(r!, y!))
      mesh(g, new THREE.LatheGeometry(prof, 18), K.glaze, 0, 0, 0)
      for (const [a, t, l] of [[0, 0.25, 0.9], [2.1, -0.3, 0.8], [4.2, 0.2, 1.0]] as const) { const b = cyl(g, 0.008, 0.012, l, M.wood, 0, 0.6, 0); b.rotation.set(t, a, Math.sin(a) * 0.25); for (let k = 0; k < 4; k++) ball(g, 0.035, K.blossom, Math.sin(a) * (0.05 + k * 0.07), 0.95 + k * 0.12, Math.cos(a) * (0.05 + k * 0.07) * t * 3) }
      break
    }
    case 'f-clock': {
      box(g, 0.5, 1.9, 0.34, M.wood, 0, 0); box(g, 0.56, 0.06, 0.4, M.wood, 0, 1.9); box(g, 0.3, 0.75, 0.01, M.glass, 0, 0.55, 0.175)
      cyl(g, 0.012, 0.012, 0.5, K.brass, 0, 0.75, 0.15); ball(g, 0.07, K.brass, 0, 0.72, 0.15, 0.25)
      const face = cyl(g, 0.17, 0.17, 0.02, K.paper, 0, 0, 0, 24); face.rotation.x = Math.PI / 2; face.position.set(0, 1.55, 0.175)
      box(g, 0.012, 0.12, 0.01, M.black, 0, 1.55, 0.19); { const m = box(g, 0.01, 0.15, 0.01, M.black, 0.04, 1.5, 0.19); m.rotation.z = -1.0 }
      break
    }
    case 'f-globe': {
      for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2; const l = cyl(g, 0.015, 0.02, 0.62, M.wood, 0, 0, 0); l.position.set(Math.sin(a) * 0.14, 0.3, Math.cos(a) * 0.14); l.rotation.set(Math.cos(a) * 0.3, 0, -Math.sin(a) * 0.3) }
      const ring = mesh(g, new THREE.TorusGeometry(0.31, 0.012, 6, 32), K.brass, 0, 0.92, 0); ring.rotation.y = 0.4
      const earth = ball(g, 0.28, K.ocean, 0, 0.92, 0); earth.rotation.z = 0.4
      for (const [x, y, z, r] of [[0.15, 1.02, 0.2, 0.1], [-0.2, 0.88, 0.14, 0.09], [0.05, 0.8, -0.24, 0.11], [-0.12, 1.08, -0.16, 0.08]] as const) { const land = ball(g, r, K.green, x, y, z, 0.35); land.lookAt(0, 0.92, 0); land.scale.set(1, 1, 0.3) }
      break
    }
    case 'f-roundrug': { const r = mesh(g, new THREE.CircleGeometry(1.1, 40), M.rug, 0, 0.012, 0); r.rotation.x = -Math.PI / 2; r.castShadow = false; const b = mesh(g, new THREE.RingGeometry(0.9, 0.98, 40), M.accent, 0, 0.016, 0); b.rotation.x = -Math.PI / 2; b.castShadow = false; break }
    case 'f-runner': { const r = mesh(g, new THREE.PlaneGeometry(0.9, 3.0), M.rug, 0, 0.012, 0); r.rotation.x = -Math.PI / 2; r.castShadow = false; for (const z of [-1.2, 0, 1.2]) { const s = mesh(g, new THREE.PlaneGeometry(0.9, 0.12), M.accent, 0, 0.016, z); s.rotation.x = -Math.PI / 2; s.castShadow = false } break }
    case 'f-curtains': {
      const rod = cyl(g, 0.015, 0.015, 2.4, M.metal, 0, 0, 0); rod.rotation.z = Math.PI / 2; rod.position.set(0, 2.62, 0)
      for (const s of [-1, 1]) {
        const p = new THREE.PlaneGeometry(0.9, 2.55, 18, 1); const pos = p.getAttribute('position') as THREE.BufferAttribute
        for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(pos.getX(i) * 22) * 0.04)
        p.computeVertexNormals(); mesh(g, p, K.cloth, s * 0.7, 1.33, 0)
      }
      break
    }
    case 'f-fig': cyl(g, 0.2, 0.16, 0.45, M.pot); cyl(g, 0.025, 0.035, 1.0, M.wood, 0, 0.42); mesh(g, houseplantGeometry(57, 1.7, 0.7, true), houseplantMaterial(), 0, 0.42, 0); break
    case 'f-cactus': for (const [x, h, arms] of [[-0.25, 0.55, 1], [0.05, 0.85, 2], [0.3, 0.4, 0]] as const) { cyl(g, 0.11, 0.08, 0.18, K.terracotta, x, 0); mesh(g, new THREE.CapsuleGeometry(0.06, h, 4, 10), K.cactus, x, 0.18 + h / 2 + 0.06, 0); for (let a = 0; a < arms; a++) { const s = a ? -1 : 1; const arm = mesh(g, new THREE.CapsuleGeometry(0.035, 0.18, 4, 8), K.cactus, x + s * 0.09, 0.18 + h * 0.6, 0); arm.rotation.z = s * 0.5 } } break
    // ---------------- play
    case 'f-pooltable': {
      box(g, 2.5, 0.2, 1.4, M.wood, 0, 0.62); box(g, 2.3, 0.02, 1.2, K.felt, 0, 0.82)
      for (const s of [-1, 1]) { box(g, 2.5, 0.06, 0.1, M.wood, 0, 0.82, s * 0.65); box(g, 0.1, 0.06, 1.4, M.wood, s * 1.2, 0.82, 0) }
      for (const [x, z] of [[-1.1, -0.55], [1.1, -0.55], [-1.1, 0.55], [1.1, 0.55]] as const) box(g, 0.14, 0.62, 0.14, M.wood, x, 0, z)
      for (const [x, z] of [[-1.13, -0.58], [0, -0.6], [1.13, -0.58], [-1.13, 0.58], [0, 0.6], [1.13, 0.58]] as const) cyl(g, 0.055, 0.055, 0.025, M.black, x, 0.83, z)
      const balls = [K.ball1, K.ball2, K.ball3, M.black, K.ball1, K.ball2]; balls.forEach((m, k) => ball(g, 0.028, m, 0.5 + (k % 3) * 0.05, 0.86, -0.06 + Math.floor(k / 3) * 0.06)); ball(g, 0.028, M.white, -0.6, 0.86, 0)
      { const cue = cyl(g, 0.008, 0.014, 1.4, M.wood, 0, 0, 0); cue.rotation.z = Math.PI / 2; cue.position.set(0, 0.9, 0.5) }
      break
    }
    case 'f-pingpong': {
      box(g, 2.74, 0.03, 1.52, K.blue, 0, 0.73); box(g, 2.74, 0.005, 0.02, M.white, 0, 0.761, 0); box(g, 2.74, 0.005, 0.02, M.white, 0, 0.761, 0.75); box(g, 2.74, 0.005, 0.02, M.white, 0, 0.761, -0.75)
      box(g, 0.01, 0.15, 1.6, K.net, 0, 0.76); for (const s of [-1, 1]) box(g, 0.03, 0.17, 0.03, M.black, 0, 0.76, s * 0.8)
      legs4(g, M.metal, 1.2, 0.65, 0.73, 0.05)
      for (const s of [-1, 1]) { const p = cyl(g, 0.075, 0.075, 0.012, K.red, 0, 0, 0, 18); p.position.set(s * 0.9, 0.77, 0.3) }
      ball(g, 0.02, M.white, 0.3, 0.78, -0.2)
      break
    }
    case 'f-arcade': {
      box(g, 0.72, 1.8, 0.7, M.dark, 0, 0); box(g, 0.74, 0.22, 0.04, M.screen, 0, 1.6, 0.34)
      const scr = mesh(g, new THREE.PlaneGeometry(0.55, 0.42), M.screen, 0, 1.25, 0.31); scr.rotation.x = -0.18
      const panel = box(g, 0.72, 0.05, 0.32, M.black, 0, 0.92, 0.45); panel.rotation.x = 0.2
      cyl(g, 0.012, 0.012, 0.1, M.metal, -0.15, 0.96, 0.46); ball(g, 0.03, K.red, -0.15, 1.07, 0.46); for (let k = 0; k < 3; k++) cyl(g, 0.025, 0.025, 0.02, [K.ball1, K.ball3, K.ball2][k]!, 0.05 + k * 0.08, 0.97, 0.47)
      break
    }
    case 'f-treadmill': {
      box(g, 0.8, 0.12, 1.8, M.black, 0, 0); box(g, 0.6, 0.02, 1.6, M.dark, 0, 0.12)
      for (const s of [-1, 1]) { const u = box(g, 0.05, 1.15, 0.05, M.metal, s * 0.36, 0.1, -0.78); u.rotation.x = 0.15; box(g, 0.04, 0.04, 0.45, M.metal, s * 0.36, 1.0, -0.6) }
      box(g, 0.75, 0.25, 0.12, M.black, 0, 1.15, -0.95); mesh(g, new THREE.PlaneGeometry(0.4, 0.15), M.screen, 0, 1.28, -0.885)
      break
    }
    case 'f-yoga': { const mat = mesh(g, new THREE.PlaneGeometry(0.65, 1.8), K.mat, 0, 0.01, 0); mat.rotation.x = -Math.PI / 2; mat.castShadow = false; box(g, 0.23, 0.1, 0.15, K.cork, 0.5, 0, -0.5); box(g, 0.23, 0.1, 0.15, K.cork, 0.5, 0, -0.25); break }
    case 'f-records': {
      // An open-fronted cabinet with records standing inside, the turntable on top.
      for (const s of [-1, 1]) box(g, 0.03, 0.5, 0.42, M.wood, s * 0.385, 0.12); box(g, 0.8, 0.03, 0.42, M.wood, 0, 0.12); box(g, 0.8, 0.03, 0.42, M.wood, 0, 0.59); box(g, 0.8, 0.48, 0.01, M.dark, 0, 0.13, -0.2)
      legs4(g, M.metal, 0.36, 0.17, 0.12, 0.03)
      for (let k = 0; k < 14; k++) box(g, 0.012, 0.3, 0.3, [M.accent, M.dark, K.red, K.glaze, M.white][k % 5]!, -0.34 + k * 0.05, 0.15, 0)
      box(g, 0.46, 0.08, 0.36, M.black, 0.08, 0.62); cyl(g, 0.15, 0.15, 0.015, M.dark, 0.02, 0.7, 0, 24); cyl(g, 0.04, 0.04, 0.017, K.red, 0.02, 0.7, 0)
      { const arm = box(g, 0.012, 0.012, 0.22, M.chrome, 0.22, 0.72, 0); arm.rotation.y = 0.5 }
      break
    }
    // ---------------- garden
    case 'f-bbq': {
      const bowl = new THREE.SphereGeometry(0.32, 18, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); mesh(g, bowl, M.black, 0, 0.85, 0)
      const lid = new THREE.SphereGeometry(0.32, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2); const l = mesh(g, lid, M.black, 0, 0.87, 0); l.rotation.x = -0.9; l.position.set(0, 1.0, -0.2)
      for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2; const leg = cyl(g, 0.015, 0.015, 0.75, M.metal, 0, 0, 0); leg.position.set(Math.sin(a) * 0.18, 0.37, Math.cos(a) * 0.18); leg.rotation.set(Math.cos(a) * 0.2, 0, -Math.sin(a) * 0.2) }
      { const side = new THREE.Group(); box(side, 0.42, 0.03, 0.4, M.wood, 0, 0.78); legs4(side, M.metal, 0.18, 0.17, 0.78, 0.025); side.position.x = 0.58; g.add(side) }
      break
    }
    case 'f-parasol': {
      box(g, 0.4, 0.1, 0.4, M.stone, 0, 0); cyl(g, 0.025, 0.025, 2.35, M.white, 0, 0.1)
      const can = new THREE.ConeGeometry(1.35, 0.45, 8, 1, true); mesh(g, can, K.canvas, 0, 2.3, 0)
      for (const s of [-1, 1]) { const c = new THREE.Group(); box(c, 0.55, 0.04, 0.5, M.wood, 0, 0.4); const b = box(c, 0.55, 0.5, 0.04, M.wood, 0, 0.45, -0.24); b.rotation.x = -0.25; legs4(c, M.wood, 0.24, 0.21, 0.4, 0.04); soft(c, 0.5, 0.06, 0.45, M.sofa, 0, 0.44, 0); c.position.set(s * 0.65, 0, 0.35); c.rotation.y = -s * 0.35; g.add(c) }
      break
    }
    case 'f-hammock': {
      for (const s of [-1, 1]) { for (const t of [-1, 1]) { const p = box(g, 0.06, 1.5, 0.06, M.wood, s * 1.4, 0, t * 0.35); p.rotation.x = t * 0.22 } box(g, 0.06, 0.06, 0.4, M.wood, s * 1.4, 1.42, 0) }
      const sheet = new THREE.PlaneGeometry(2.3, 0.85, 18, 4); sheet.rotateX(-Math.PI / 2)
      const pos = sheet.getAttribute('position') as THREE.BufferAttribute
      for (let i = 0; i < pos.count; i++) { const x = pos.getX(i) / 1.15, zz = pos.getZ(i) / 0.42; pos.setY(i, 0.95 - 0.38 * (1 - x * x) + 0.08 * zz * zz) }
      sheet.computeVertexNormals(); mesh(g, sheet, K.canvas, 0, 0, 0)
      for (const s of [-1, 1]) { const r = cyl(g, 0.01, 0.01, 0.3, M.dark, 0, 0, 0); r.rotation.z = Math.PI / 2 + s * 0.6; r.position.set(s * 1.27, 1.2, 0) }
      break
    }
    default: return null
  }
  return g
}
/** Where a lamp piece's bulb is (piece-local), for the real light. `lamp` is the original floor lamp. */
export function bulbOf(kind: string): [number, number, number] | null {
  if (kind === 'lamp') return [0, 1.5, 0]
  return LAMP_BULB.get(kind) ?? null
}

// ---------------------------------------------------------------- outside: wall finishes and roofs

const canvases = new Map<string, HTMLCanvasElement>()
function paint(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  let c = canvases.get(key)
  if (!c) { c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!; draw(g); canvases.set(key, c) }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4
  return t
}
let s0 = 7
const rnd = () => ((s0 = (s0 * 16807) % 2147483647) / 2147483647)
/** A wall finish texture (white-ish, so the wall colour tints it) and how many metres one tile covers. */
function finishTex(id: FinishId): { map: THREE.CanvasTexture | null; tile: number; rough: number } {
  if (id === 'plaster') return { map: null, tile: 1, rough: 0.92 }
  if (id === 'brick') return { tile: 1.2, rough: 0.9, map: paint('w-brick', 256, 256, (g) => { s0 = 3; g.fillStyle = '#d9cbb8'; g.fillRect(0, 0, 256, 256); for (let r = 0; r < 16; r++) for (let c = -1; c < 5; c++) { const x = c * 64 + (r % 2 ? 32 : 0), v = (rnd() - 0.5) * 30; g.fillStyle = `rgb(${172 + v},${88 + v * 0.6},${62 + v * 0.5})`; g.fillRect(x + 2, r * 16 + 2, 60, 13) } }) }
  if (id === 'stone') return { tile: 2.4, rough: 0.85, map: paint('w-stone', 256, 256, (g) => { s0 = 5; g.fillStyle = '#9a8f7c'; g.fillRect(0, 0, 256, 256); let y = 0; while (y < 256) { const h = 28 + rnd() * 26; let x = -rnd() * 40; while (x < 256) { const w = 40 + rnd() * 60, v = (rnd() - 0.5) * 36; g.fillStyle = `rgb(${206 + v},${194 + v},${170 + v})`; g.fillRect(x + 2, y + 2, w - 4, h - 4); x += w } y += h } }) }
  if (id === 'timber') return { tile: 1.6, rough: 0.8, map: paint('w-timber', 256, 256, (g) => { s0 = 9; for (let c = 0; c < 16; c++) { const v = (rnd() - 0.5) * 24; g.fillStyle = `rgb(${150 + v},${104 + v},${70 + v})`; g.fillRect(c * 16, 0, 16, 256); g.fillStyle = 'rgba(40,24,14,0.5)'; g.fillRect(c * 16, 0, 1, 256); for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(60,36,20,0.18)'; g.fillRect(c * 16 + 2 + rnd() * 12, 0, 1, 256) } } }) }
  if (id === 'concrete') return { tile: 2.4, rough: 0.9, map: paint('w-concrete', 256, 256, (g) => { s0 = 13; g.fillStyle = '#b4b2ad'; g.fillRect(0, 0, 256, 256); for (let r = 0; r < 8; r++) { g.fillStyle = `rgba(0,0,0,${0.03 + rnd() * 0.05})`; g.fillRect(0, r * 32, 256, 32); g.fillStyle = 'rgba(0,0,0,0.14)'; g.fillRect(0, r * 32, 256, 1) } for (let k = 0; k < 40; k++) { g.fillStyle = 'rgba(60,60,60,0.35)'; g.beginPath(); g.arc(rnd() * 256, rnd() * 256, 1.4, 0, 7); g.fill() } }) }
  return { tile: 0.9, rough: 0.3, map: paint('w-tile', 256, 256, (g) => { s0 = 17; g.fillStyle = '#e8efe9'; g.fillRect(0, 0, 256, 256); for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) { const v = (rnd() - 0.5) * 20; g.fillStyle = `rgb(${200 + v},${222 + v},${214 + v})`; g.fillRect(c * 64 + (r % 2 ? 32 : 0) - 32 + 2, r * 32 + 2, 60, 28); g.fillRect(c * 64 + (r % 2 ? 32 : 0) + 32 + 2, r * 32 + 2, 60, 28) } }) }
}
/** The skin on a wall's outside face, `len` metres long and `h` tall. */
export function wallSkin(id: FinishId, colour: number, len: number, h: number): THREE.MeshStandardMaterial {
  const f = finishTex(id)
  if (f.map) f.map.repeat.set(Math.max(1, len / f.tile), Math.max(1, h / f.tile))
  return std(colour, f.rough, 0, f.map ? { map: f.map } : {})
}
/** A roof over a rectangle of `w` (x) by `d` (z), its eaves at height 0. Gable along x for pitched roofs. */
export function roofFor(id: RoofId, w: number, d: number): THREE.Group {
  const g = new THREE.Group(); g.name = 'home-roof'
  if (id === 'flat' || id === 'green') {
    const top = id === 'green' ? std(0xffffff, 1, 0, { map: paint('r-green', 128, 128, (c) => { s0 = 21; c.fillStyle = '#5f8f3e'; c.fillRect(0, 0, 128, 128); for (let k = 0; k < 500; k++) { c.fillStyle = ['#8fbf5a', '#4a7a30', '#b7c95a', '#d97fa0'][k % 4]!; c.fillRect(rnd() * 128, rnd() * 128, 2, 2) } }) }) : std(0x9b9b96, 0.95)
    if (top.map) top.map.repeat.set(w / 2, d / 2)
    box(g, w + 0.3, 0.25, d + 0.3, std(0xd9d4c8, 0.9), 0, 0, 0)
    const t = mesh(g, new THREE.PlaneGeometry(w - 0.2, d - 0.2), top, 0, 0.26, 0); t.rotation.x = -Math.PI / 2
    for (const s of [-1, 1]) { box(g, w + 0.3, 0.4, 0.15, std(0xd9d4c8, 0.9), 0, 0.25, s * (d / 2 + 0.08)); box(g, 0.15, 0.4, d + 0.3, std(0xd9d4c8, 0.9), s * (w / 2 + 0.08), 0.25, 0) }
    return g
  }
  const look = id === 'slate' ? { c: 0x3d434a, line: '#2c3136', base: '#3d434a', rough: 0.7, metal: 0 } : id === 'clay' ? { c: 0xb8613e, line: '#8f4a2e', base: '#b8613e', rough: 0.85, metal: 0 } : id === 'zinc' ? { c: 0x7d8790, line: '#5f6870', base: '#7d8790', rough: 0.45, metal: 0.6 } : { c: 0x6fae99, line: '#4f8c79', base: '#6fae99', rough: 0.55, metal: 0.3 }
  const tex = paint(`r-${id}`, 128, 128, (c) => { s0 = 31; c.fillStyle = look.base; c.fillRect(0, 0, 128, 128); c.fillStyle = look.line; if (id === 'zinc' || id === 'copper') for (let k = 0; k < 8; k++) c.fillRect(k * 16, 0, 2, 128); else for (let r = 0; r < 8; r++) { c.fillRect(0, r * 16, 128, 2); for (let k = 0; k < 6; k++) c.fillRect(k * 22 + (r % 2 ? 11 : 0), r * 16, 1, 16) } })
  const rise = Math.min(2.6, d * 0.24), half = d / 2 + 0.45, slope = Math.hypot(half, rise)
  tex.repeat.set((w + 0.9) / 1.6, slope / 1.6)
  const m = std(0xffffff, look.rough, look.metal, { map: tex, side: THREE.DoubleSide })
  // Each slope runs from the ridge (z 0, y rise) down to its eave (z ±half, y 0).
  for (const s of [-1, 1]) { const p = mesh(g, new THREE.PlaneGeometry(w + 0.9, slope), m, 0, rise / 2, s * half / 2); p.rotation.x = -s * Math.atan2(half, rise) }
  // Gable ends, in the wall colour's neutral.
  const tri = new THREE.Shape(); tri.moveTo(-d / 2, 0); tri.lineTo(d / 2, 0); tri.lineTo(0, rise); tri.lineTo(-d / 2, 0)
  for (const s of [-1, 1]) { const e = new THREE.ShapeGeometry(tri); e.rotateY(Math.PI / 2); mesh(g, e, std(0xe7e0d2, 0.9, 0, { side: THREE.DoubleSide }), s * w / 2, 0, 0) }
  box(g, w + 0.95, 0.08, 0.12, std(look.c, look.rough, look.metal), 0, rise - 0.02, 0)
  return g
}
