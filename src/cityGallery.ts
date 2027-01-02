import { studioGalleryLounge } from './studioGalleryLounge.ts'
import { studioRevolvingDoor } from './studioDoor.ts'
import { STUDIO_BRASS, STUDIO_FRAME, STUDIO_STONE, studioPortal } from './studioStreets.ts'
// The Chain Gallery in the city (where the Chain Atlas building used to stand, south-east of the plaza): one glass hall
// with the Chain Atlas inside it. A ring of chain blocks, one for every chain the Atlas lists, stands round the Atlas
// stand in the middle. Tap a block (or step up to it and press the button) and that chain's atlas page opens.
// Display only: no wallet, no network calls from here, no minting. The airport version (chainGallery.ts) stays in the
// code behind a flag. About ten draw calls in all (frame, glass, floor, sign, plinths, bodies, cards, strips, stand).
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { Obstacle } from './physics.ts'
import type { Hotspot } from './world.ts'
import { CHAINS as ATLAS, openChain, openChainAtlas } from './chains.ts'
import { attendChurch } from './state.ts'
import { buildGalleryExhibit } from './galleryExhibit.ts'
import { CITY_GALLERY as G, GALLERY_CX as cx, GALLERY_CZ as cz, GALLERY_D as D, GALLERY_RING as RING, GALLERY_W as W } from './galleryPlan.ts'

/** A chain block is smaller than a player (a player stands about 1.8 m): 1.6 m in all, narrow and tall. */
export const BLOCK = { w: 1.1, baseH: 0.18, bodyH: 1.42, d: 0.3 }
export const BLOCK_TOP = BLOCK.baseH + BLOCK.bodyH

/** Brand colours for the cards and the light strip under each block (the atlas keeps the logos themselves). */
const BRAND: Record<string, string> = {
  near: '#00ec97', base: '#0052ff', solana: '#9945ff', polygon: '#8247e5', robinhood: '#00c805', ethereum: '#627eea', bitcoin: '#f7931a',
  arbitrum: '#28a0f0', optimism: '#ff0420', bnb: '#f3ba2f', hyperliquid: '#97fce4', hedera: '#9aa0a6', midnight: '#5b6cff', sui: '#4da2ff',
  ton: '#0098ea', avalanche: '#e84142', cardano: '#3468d1',
}
/** The first blocks are the chains Grind District itself runs on; any chain added to the atlas later follows them. */
const FIRST = ['near', 'base', 'polygon', 'robinhood', 'ethereum', 'bitcoin', 'arbitrum', 'optimism', 'bnb', 'hyperliquid', 'hedera', 'midnight', 'sui', 'ton', 'avalanche', 'cardano']

const CELL_W = 256, CELL_H = 320, COLS = 4
const FONT = '"Inter Variable", Inter, system-ui, sans-serif'

function signTexture(): THREE.CanvasTexture {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 192
  const g = cv.getContext('2d')!
  g.fillStyle = __STUDIO_TITLE__ ? '#0a2c21' : '#101418'; g.fillRect(0, 0, 1024, 192)
  if (__STUDIO_TITLE__) { g.strokeStyle = '#d4b475'; g.lineWidth = 3; g.strokeRect(8, 8, 1008, 176) }
  g.fillStyle = '#f2ead8'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 84px ' + FONT
  g.fillText('CHAIN GALLERY', 512, 78)
  g.fillStyle = '#d8b04a'; g.font = '600 38px ' + FONT
  g.fillText('The Chain Atlas is inside', 512, 150)
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4
  return t
}

function bandTexture(): THREE.CanvasTexture {
  const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 128
  const g = cv.getContext('2d')!
  g.fillStyle = '#101418'; g.fillRect(0, 0, 2048, 128)
  g.fillStyle = '#f2ead8'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 64px ' + FONT
  for (let i = 0; i < 4; i++) g.fillText('CHAIN ATLAS', 256 + i * 512, 66)
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4
  return t
}

type Placed = { id: string; name: string; x: number; z: number; yaw: number; stand: { x: number; z: number } }

export type CityGallery = {
  /** Spots to add to the street spots: one per chain block, plus the Atlas stand in the middle. */
  spots: Hotspot[]
  /** Which block (or the Atlas stand: '_atlas') a tap ray hits in front of `reach`, if any. */
  pick: (ray: THREE.Ray, reach: number) => string | null
  /** Open a block's atlas page ('_atlas' opens the whole atlas). */
  open: (id: string) => void
  /** Every chain with a block, in ring order. */
  chains: { id: string; name: string }[]
}

export function buildCityGallery(scene: THREE.Scene, o: { obstacles: Obstacle[]; toast?: (t: string) => void }): CityGallery {
  const grp = new THREE.Group(); grp.name = 'chain-gallery'; scene.add(grp)
  const add = (m: THREE.Object3D) => { grp.add(m) }
  const wall = (x0: number, z0: number, x1: number, z1: number) => o.obstacles.push({ kind: 'box', x: (x0 + x1) / 2, z: (z0 + z1) / 2, hx: (x1 - x0) / 2, hz: (z1 - z0) / 2 })
  const box = (w: number, h: number, d: number, x: number, y: number, z: number) => new THREE.BoxGeometry(w, h, d).translate(x, y, z)
  const merge = (list: THREE.BufferGeometry[]) => mergeGeometries(list.map((g) => g.toNonIndexed()))!

  // Floor: polished stone, with a darker disc and a thin gold ring inlaid under the ring of blocks.
  const floor = new THREE.Mesh(new THREE.BoxGeometry(W, 0.12, D), new THREE.MeshStandardMaterial({ color: 0xe7e3dc, roughness: 0.22, metalness: 0.05, emissive: __STUDIO_TITLE__ ? 0xb8a789 : 0, emissiveIntensity: .16 }))
  floor.position.set(cx, 0.04, cz); floor.receiveShadow = true; add(floor)
  const disc = new THREE.Mesh(new THREE.CircleGeometry(RING.r + 1.1, 64).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xd3cbbb, roughness: 0.3, metalness: 0.05, polygonOffset: true, polygonOffsetFactor: -2 }))
  disc.position.set(RING.x, 0.105, RING.z); disc.receiveShadow = true; add(disc)
  const inlay = new THREE.Mesh(new THREE.RingGeometry(RING.r + 0.95, RING.r + 1.05, 64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xd8b04a, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4 }))
  inlay.position.set(RING.x, 0.108, RING.z); add(inlay)

  // Frame: corner posts, mullions every 4 m, the roof edge and the skylight grid, merged into one mesh.
  const frame: THREE.BufferGeometry[] = []
  for (const [x, z] of [[G.x0, G.z0], [G.x1, G.z0], [G.x0, G.z1], [G.x1, G.z1]] as const) frame.push(box(0.5, G.h, 0.5, x, G.h / 2, z))
  for (let x = G.x0 + 4; x < G.x1 - 0.5; x += 4) { if (x > G.door[0] - 0.2 && x < G.door[1] + 0.2) continue; frame.push(box(0.14, G.h, 0.14, x, G.h / 2, G.z0), box(0.14, G.h, 0.14, x, G.h / 2, G.z1)) }
  for (let z = G.z0 + 4; z < G.z1 - 0.5; z += 4) frame.push(box(0.14, G.h, 0.14, G.x0, G.h / 2, z), box(0.14, G.h, 0.14, G.x1, G.h / 2, z))
  frame.push(box(W + 0.8, 0.7, 0.8, cx, G.h, G.z0), box(W + 0.8, 0.7, 0.8, cx, G.h, G.z1), box(0.8, 0.7, D, G.x0, G.h, cz), box(0.8, 0.7, D, G.x1, G.h, cz))
  for (let x = G.x0 + 4; x < G.x1; x += 4) frame.push(box(0.12, 0.2, D, x, G.h + 0.1, cz))
  frame.push(box(G.door[1] - G.door[0], 0.3, 0.3, (G.door[0] + G.door[1]) / 2, 3.1, G.z0))
  if (__STUDIO_TITLE__) {
    const stone: THREE.BufferGeometry[] = [], brass: THREE.BufferGeometry[] = []
    for (const edge of [G.z0, G.z1]) {
      stone.push(box(W + 1, .22, .87, cx, G.h + .44, edge))
      brass.push(box(W + .77, .045, .885, cx, G.h + .286, edge))
      for (const x of [G.x0 + .35, G.x0 + 4, G.x1 - 4, G.x1 - .35]) {
        stone.push(box(.46, G.h - .02, .54, x, G.h / 2, edge))
        brass.push(box(.53, .09, .58, x, G.h - .45, edge))
      }
    }
    for (const side of [G.x0, G.x1]) {
      stone.push(box(.88, .22, D, side, G.h + .44, cz))
      brass.push(box(.89, .045, D, side, G.h + .286, cz))
    }
    add(new THREE.Mesh(merge(stone), new THREE.MeshStandardMaterial({ color: STUDIO_STONE, roughness: .79 })))
    add(new THREE.Mesh(merge(brass), new THREE.MeshStandardMaterial({ color: STUDIO_BRASS, roughness: .45, metalness: .38, emissive: 0x31240f, emissiveIntensity: .23 })))
    add(studioPortal(cx, G.z0 - .24, Math.PI, 2.13, 2.54))
    add(studioRevolvingDoor(cx, G.z0 + .16, Math.PI, 1.23, 2.91, o.obstacles, 2))
    // Warm ivory luminous soffits and champagne edging make the gallery readable
    // from inside at night without adding any dynamic light or shadow pass.
    const soffits:THREE.BufferGeometry[] = [], rims:THREE.BufferGeometry[] = [], opal:THREE.BufferGeometry[] = []
    for(const x of [cx-5.8,cx+5.8])for(const z of [cz-7,cz,cz+7]){
      soffits.push(box(3.2,.10,1.05,x,G.h-.27,z))
      rims.push(box(3.08,.045,.96,x,G.h-.34,z))
      opal.push(box(2.75,.025,.73,x,G.h-.375,z))
    }
    add(new THREE.Mesh(merge(soffits),new THREE.MeshStandardMaterial({color:0xf8f4e8,roughness:.82,emissive:0xeaf3fa,emissiveIntensity:.38})))
    add(new THREE.Mesh(merge(rims),new THREE.MeshStandardMaterial({color:STUDIO_BRASS,roughness:.45,metalness:.35})))
    add(new THREE.Mesh(merge(opal),new THREE.MeshBasicMaterial({color:0xfff0d7,toneMapped:false})))
  }
  const frameMesh = new THREE.Mesh(merge(frame), new THREE.MeshStandardMaterial({ color: __STUDIO_TITLE__ ? STUDIO_FRAME : 0x2b2f35, roughness: 0.35, metalness: 0.7 }))
  frameMesh.castShadow = true; add(frameMesh)
  // A low cream stone skirt along the outside of the walls (the city's own stone), so the hall sits on the street.
  const skirt: THREE.BufferGeometry[] = [
    box(G.door[0] - G.x0 + 0.5, 0.5, 0.5, (G.x0 - 0.25 + G.door[0]) / 2, 0.25, G.z0), box(G.x1 - G.door[1] + 0.5, 0.5, 0.5, (G.door[1] + G.x1 + 0.25) / 2, 0.25, G.z0),
    box(W + 0.5, 0.5, 0.5, cx, 0.25, G.z1), box(0.5, 0.5, D, G.x0, 0.25, cz), box(0.5, 0.5, D, G.x1, 0.25, cz),
  ]
  const skirtMesh = new THREE.Mesh(merge(skirt), new THREE.MeshStandardMaterial({ color: 0xe9dfc9, roughness: 0.7 }))
  skirtMesh.castShadow = true; skirtMesh.receiveShadow = true; add(skirtMesh)
  // Glass: the four curtain walls (the doorway left open) and the roof, one transparent mesh.
  const glass: THREE.BufferGeometry[] = [
    box(G.door[0] - G.x0, G.h, 0.04, (G.x0 + G.door[0]) / 2, G.h / 2, G.z0), box(G.x1 - G.door[1], G.h, 0.04, (G.door[1] + G.x1) / 2, G.h / 2, G.z0),
    box(G.door[1] - G.door[0], G.h - 3.25, 0.04, (G.door[0] + G.door[1]) / 2, 3.25 + (G.h - 3.25) / 2, G.z0),
    box(W, G.h, 0.04, cx, G.h / 2, G.z1), box(0.04, G.h, D, G.x0, G.h / 2, cz), box(0.04, G.h, D, G.x1, G.h / 2, cz),
    box(W, 0.04, D, cx, G.h + 0.02, cz),
  ]
  const glassMesh = new THREE.Mesh(merge(glass), new THREE.MeshPhysicalMaterial({ color: __STUDIO_TITLE__ ? 0xc9e5dc : 0xcfe3ea, emissive: __STUDIO_TITLE__ ? 0xf5faff : 0, emissiveIntensity: .09, roughness: 0.08, metalness: 0.12, transparent: true, opacity: __STUDIO_TITLE__ ? .14 : .2, side: THREE.DoubleSide, depthWrite: false }))
  glassMesh.renderOrder = 3; add(glassMesh)
  // Sign over the doorway, facing the plaza.
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(__STUDIO_TITLE__ ? 5.9 : 8, __STUDIO_TITLE__ ? 1.03 : 1.5), new THREE.MeshBasicMaterial({ map: signTexture(), toneMapped: false }))
  sign.position.set((G.door[0] + G.door[1]) / 2, G.h - (__STUDIO_TITLE__ ? .46 : 1.25), G.z0 - (__STUDIO_TITLE__ ? .49 : .26)); sign.rotation.y = Math.PI; add(sign)
  // Walls block movement; the doorway stays open.
  wall(G.x0 - 0.2, G.z0 - 0.2, G.door[0], G.z0 + 0.2); wall(G.door[1], G.z0 - 0.2, G.x1 + 0.2, G.z0 + 0.2)
  wall(G.x0 - 0.2, G.z1 - 0.2, G.x1 + 0.2, G.z1 + 0.2); wall(G.x0 - 0.2, G.z0, G.x0 + 0.2, G.z1); wall(G.x1 - 0.2, G.z0, G.x1 + 0.2, G.z1)

  // The Chain Atlas stand in the middle: a low round dais with the name round it and a small wire globe above it.
  const dais = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.6, 0.45, 40), new THREE.MeshStandardMaterial({ color: 0xe9e1d0, roughness: 0.45 }))
  dais.position.set(RING.x, 0.33, RING.z); dais.castShadow = true; dais.receiveShadow = true; add(dais)
  const band = new THREE.Mesh(new THREE.CylinderGeometry(1.545, 1.605, 0.3, 48, 1, true), new THREE.MeshBasicMaterial({ map: bandTexture(), toneMapped: false }))
  band.position.set(RING.x, 0.3, RING.z); add(band)
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.7, 12), new THREE.MeshStandardMaterial({ color: __STUDIO_TITLE__ ? STUDIO_FRAME : 0x2b2f35, roughness: 0.35, metalness: 0.7 }))
  post.position.set(RING.x, 0.9, RING.z); add(post)
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 14), new THREE.MeshStandardMaterial({ color: 0x0d1014, roughness: 0.4, metalness: 0.4 }))
  core.position.set(RING.x, 1.7, RING.z); add(core)
  const net = new THREE.Mesh(new THREE.IcosahedronGeometry(0.66, 1), new THREE.MeshBasicMaterial({ color: 0x7fe9c8, wireframe: true, toneMapped: false }))
  net.position.set(RING.x, 1.7, RING.z); add(net)
  o.obstacles.push({ kind: 'circle', x: RING.x, z: RING.z, r: 1.75 })

  // The blocks: every chain in the Atlas, in a ring that leaves the side facing the doorway open.
  // Solana block hidden: Base only.
  const list = [...FIRST.map((id) => ATLAS.find((c) => c.id === id)).filter((c): c is (typeof ATLAS)[number] => !!c), ...ATLAS.filter((c) => !FIRST.includes(c.id))].filter((c) => c.id !== 'solana')
  const n = list.length, rows = Math.ceil(n / COLS)
  const gap = 30, step = n > 1 ? (360 - 2 * gap) / (n - 1) : 0
  const placed: Placed[] = list.map((c, i) => {
    const a = ((gap + i * step) * Math.PI) / 180 // from north, clockwise
    const sx = Math.sin(a), sz = -Math.cos(a)
    const x = RING.x + sx * RING.r, z = RING.z + sz * RING.r
    return { id: c.id, name: c.name, x, z, yaw: Math.atan2(-sx, -sz), stand: { x: RING.x + sx * (RING.r - 1.15), z: RING.z + sz * (RING.r - 1.15) } }
  })
  // One shared card sheet: a cell per chain (logo disc, name, kind), repainted as each logo file arrives.
  const sheet = document.createElement('canvas'); sheet.width = CELL_W * COLS; sheet.height = CELL_H * rows
  const g = sheet.getContext('2d')!
  const tex = new THREE.CanvasTexture(sheet); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4
  const cellAt = (i: number) => ({ ox: (i % COLS) * CELL_W, oy: Math.floor(i / COLS) * CELL_H })
  list.forEach((c, i) => {
    const color = BRAND[c.id] ?? '#d8b04a', { ox, oy } = cellAt(i)
    g.save(); g.translate(ox, oy)
    g.fillStyle = __STUDIO_TITLE__ ? '#f8f4e8' : '#0d1014'; g.fillRect(0, 0, CELL_W, CELL_H)
    const gr = g.createLinearGradient(0, 0, 0, CELL_H); gr.addColorStop(0, color + (__STUDIO_TITLE__ ? '2a' : '66')); gr.addColorStop(1, '#0d101400'); g.fillStyle = gr; g.fillRect(0, 0, CELL_W, CELL_H)
    g.strokeStyle = __STUDIO_TITLE__ ? '#c9a96a' : color; g.lineWidth = 6; g.strokeRect(5, 5, CELL_W - 10, CELL_H - 10)
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(128, 112, 68, 0, Math.PI * 2); g.fill()
    g.fillStyle = __STUDIO_TITLE__ ? '#0a2c21' : '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'
    let px = 38; g.font = '800 ' + px + 'px ' + FONT; while (g.measureText(c.name).width > 216 && px > 18) { px -= 2; g.font = '800 ' + px + 'px ' + FONT }
    g.fillText(c.name, 128, 232)
    g.fillStyle = __STUDIO_TITLE__ ? '#345742' : '#c9ced6'; g.font = '500 17px ' + FONT; g.fillText(c.kind.length > 26 ? c.kind.slice(0, 25) + '…' : c.kind, 128, 262)
    g.fillStyle = __STUDIO_TITLE__ ? '#624514' : '#d8b04a'; g.font = '700 16px ' + FONT; g.fillText('Tap to open in the Atlas', 128, 296)
    g.restore()
    const img = new Image()
    img.onload = () => {
      const w = img.naturalWidth || 92, h = img.naturalHeight || 92, k = Math.min(96 / w, 96 / h)
      g.save(); g.translate(ox, oy); g.drawImage(img, 128 - (w * k) / 2, 112 - (h * k) / 2, w * k, h * k); g.restore(); tex.needsUpdate = true
    }
    img.onerror = () => { g.save(); g.translate(ox, oy); g.fillStyle = __STUDIO_TITLE__ ? '#0a2c21' : color; g.font = '800 72px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(c.name[0] ?? '?', 128, 116); g.restore(); tex.needsUpdate = true }
    img.src = c.logo
  })
  tex.needsUpdate = true
  const plinths: THREE.BufferGeometry[] = [], bodies: THREE.BufferGeometry[] = [], cards: THREE.BufferGeometry[] = [], strips: THREE.BufferGeometry[] = []
  const at = new THREE.Matrix4(), turn = new THREE.Matrix4()
  placed.forEach((p, i) => {
    at.makeTranslation(p.x, 0, p.z); turn.makeRotationY(p.yaw); const m = at.clone().multiply(turn)
    plinths.push(box(BLOCK.w + 0.24, BLOCK.baseH, 0.62, 0, BLOCK.baseH / 2, 0).applyMatrix4(m))
    bodies.push(box(BLOCK.w, BLOCK.bodyH, BLOCK.d, 0, BLOCK.baseH + BLOCK.bodyH / 2, 0).applyMatrix4(m))
    const u0 = (i % COLS) / COLS, u1 = u0 + 1 / COLS, rr = Math.floor(i / COLS), v0 = 1 - (rr + 1) / rows, v1 = 1 - rr / rows
    for (const side of [1, -1]) {
      const pl = new THREE.PlaneGeometry(BLOCK.w - 0.1, BLOCK.bodyH - 0.14)
      const uv = pl.getAttribute('uv'); for (let k = 0; k < uv.count; k++) uv.setXY(k, u0 + uv.getX(k) * (u1 - u0), v0 + uv.getY(k) * (v1 - v0))
      if (side < 0) pl.rotateY(Math.PI)
      pl.translate(0, BLOCK.baseH + BLOCK.bodyH / 2, side * (BLOCK.d / 2 + 0.024)); cards.push(pl.applyMatrix4(m))
    }
    const strip = box(BLOCK.w + 0.1, 0.05, 0.03, 0, BLOCK.baseH / 2, 0.325).applyMatrix4(m).toNonIndexed()
    const col = new THREE.Color(BRAND[p.id] ?? '#d8b04a'), arr = new Float32Array(strip.getAttribute('position').count * 3)
    for (let k = 0; k < arr.length; k += 3) { arr[k] = col.r; arr[k + 1] = col.g; arr[k + 2] = col.b }
    strip.setAttribute('color', new THREE.BufferAttribute(arr, 3)); strip.deleteAttribute('uv'); strip.deleteAttribute('normal'); strips.push(strip)
    o.obstacles.push({ kind: 'circle', x: p.x, z: p.z, r: 0.62 })
  })
  const plinthMesh = new THREE.Mesh(merge(plinths), new THREE.MeshStandardMaterial({ color: __STUDIO_TITLE__?0xe9dfc9:0xd9d3c7, roughness: 0.4 })); plinthMesh.receiveShadow = true; add(plinthMesh)
  const bodyMesh = new THREE.Mesh(merge(bodies), new THREE.MeshBasicMaterial({ color: 0x356760, toneMapped: false })); bodyMesh.castShadow = true; add(bodyMesh)
  add(new THREE.Mesh(merge(cards), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 })))
  add(new THREE.Mesh(mergeGeometries(strips)!, new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })))

  // Tapping a block: the chain's market line first (its coin price and the day's move, or its one-line summary if the
  // price is not there yet), then that chain's atlas page.
  const open = (id: string) => {
    try { attendChurch() } catch { /* the daily Atlas visit; never blocks the page */ }
    if (id === '_atlas') { openChainAtlas(); return }
    const c = ATLAS.find((x) => x.id === id)
    if (!c) { openChain(id); return }
    const go = (line: string) => { o.toast?.(line); openChain(id) }
    if (!c.cg) { go(c.name + ': ' + c.one); return }
    void fetch('/api/track?op=cg-prices&ids=' + c.cg, { signal: AbortSignal.timeout(2500) })
      .then((r) => (r.ok ? r.json() : null)).catch(() => null)
      .then((j: { prices?: Record<string, { usd: number; chg: number }> } | null) => {
        const p = j?.prices?.[c.cg]
        go(p ? c.name + ': ' + c.coin.split(' ')[0] + ' $' + (p.usd >= 1 ? p.usd.toLocaleString('en-US', { maximumFractionDigits: 2 }) : p.usd.toPrecision(3)) + ', ' + (p.chg >= 0 ? '+' : '') + p.chg.toFixed(1) + '% today' : c.name + ': ' + c.one)
      })
  }
  const catalog = buildGalleryExhibit(grp, 'networks', cx, G.z1-.22, Math.PI, 7.4)
  const lounge = __STUDIO_TITLE__ ? studioGalleryLounge(grp, o.obstacles, cx - 5.1, G.z0 + 4.4, 0, true) : null
  lounge?.placeHost()
  const spots: Hotspot[] = [
    ...catalog.spots,
    { id: 'chain-atlas-stand', x: RING.x, z: RING.z, r: 2.7, title: 'Chain Atlas', body: 'Every big blockchain in one place: what it is, how fast it runs, what people build and earn there, and its blocks arriving live. Display and reading only.', enter: 'Open the atlas', use: () => open('_atlas') },
    ...placed.map((p, i): Hotspot => ({ id: 'chain-' + p.id, x: p.stand.x, z: p.stand.z, r: 1.15, title: p.name + ' · Chain Gallery', body: (list[i]?.one ?? '') + ' Tap its block, or the button, to open ' + p.name + ' in the Chain Atlas.', enter: 'Open ' + p.name, use: () => open(p.id) })),
  ]
  if (lounge) spots.push({
    id: 'chain-gallery-host', x: lounge.x, z: lounge.z, r: 1.35, title: 'Chain Gallery host',
    body: 'Welcome. Compare what people build on different chains before you pick one to explore.',
    enter: 'Browse the Chain Atlas', use: () => open('_atlas'),
  })
  const hit = new THREE.Vector3()
  const boxes: Array<{ id: string; box: THREE.Box3 }> = [
    ...placed.map((p) => ({ id: p.id, box: new THREE.Box3(new THREE.Vector3(p.x - 0.7, 0, p.z - 0.7), new THREE.Vector3(p.x + 0.7, BLOCK_TOP, p.z + 0.7)) })),
    { id: '_atlas', box: new THREE.Box3(new THREE.Vector3(RING.x - 1.5, 0, RING.z - 1.5), new THREE.Vector3(RING.x + 1.5, 2.4, RING.z + 1.5)) },
  ]
  const pick = (ray: THREE.Ray, reach: number): string | null => {
    let best: string | null = null, bd = Math.min(reach, 40)
    for (const b of boxes) { if (!ray.intersectBox(b.box, hit)) continue; const d = hit.distanceTo(ray.origin); if (d < bd) { bd = d; best = b.id } }
    return best
  }
  return { spots, pick, open, chains: placed.map((p) => ({ id: p.id, name: p.name })) }
}
