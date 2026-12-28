import { SUMMIT_RECEPTION } from './summitPlan.ts'
import { STUDIO_STONE, STUDIO_BRASS, STUDIO_FRAME, studioPortal, studioCampusCrown, studioLimestoneMaps } from './studioStreets.ts'
// City architecture kit: every civic building, shop and house is built from the same parts and merged
// per material across the whole city (about a dozen draw calls in total, whatever the building count).
// Facades tile in metres (one window bay per texture cell), so windows never stretch or blur with size.
import * as THREE from 'three'
import { shrubGeometry } from './trees.ts'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { paintFacets } from './facets.ts'
import { pbrSet } from './pbrTex.ts'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export type Door = 'px' | 'nx' | 'pz' | 'nz'
export type Style = 'civic' | 'glass' | 'brick' | 'arch' | 'pavilion' | 'kiosk' | 'house'
export type BuildingSpec = {
  x: number
  z: number
  w: number
  d: number
  h: number
  door: Door
  title: string
  seed?: number
  style?: Style
  /** Mint edge light instead of warm white (the Web3 desks). */
  mint?: boolean
  /** Upper floors above the shopfront podium. */
  floors?: number
  facade?: Facade
  sign?: boolean
}

const CELL = 128
const TILE = 4 // bays and floors per facade texture
const FLOOR = 3.2

export type Facade = 'stone' | 'brick' | 'glass' | 'render' | 'arch' | 'charcoal'

function rng(seed: number): () => number {
  let s = seed >>> 0 || 1
  return () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9) >>> 0) / 4294967296
}

/** A canvas of w x h units painted at `k` pixels per unit (2 = twice as sharp, same drawing code). */
function canvas(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, k = 1): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = w * k
  c.height = h * k
  const g = c.getContext('2d')
  if (g) { g.scale(k, k); draw(g) }
  return c
}

// Photographs (Poly Haven, CC0) that give the painted walls a real surface: brick for the brick fronts, cut
// limestone for the civic and arched ones. They arrive after the first paint; the facades are painted again.
type Photos = { brick?: HTMLImageElement; stone?: HTMLImageElement }
/** Lay a photograph over the whole canvas as `across` seamless tiles. `mode` multiplies it into the paint or replaces it. */
function layPhoto(g: CanvasRenderingContext2D, img: HTMLImageElement, across: number, mode: GlobalCompositeOperation = 'source-over', alpha = 1): void {
  const size = g.canvas.width / across
  const tile = document.createElement('canvas')
  tile.width = tile.height = Math.round(size)
  tile.getContext('2d')!.drawImage(img, 0, 0, tile.width, tile.height)
  const pattern = g.createPattern(tile, 'repeat')
  if (!pattern) return
  g.save()
  g.setTransform(1, 0, 0, 1, 0, 0)
  g.globalCompositeOperation = mode
  g.globalAlpha = alpha
  g.fillStyle = pattern
  g.fillRect(0, 0, g.canvas.width, g.canvas.height)
  g.restore()
}

const WALL: Record<Facade, string> = {
  stone: '#f2ece1', brick: '#8f4f3c', glass: '#3c464e', render: '#ece6dc', arch: '#e8dfd0', charcoal: '#3a3836',
}

/** One facade texture set (albedo, lit windows, roughness): TILE x TILE window bays, each CELL px square. */
function paintFacade(kind: Facade, seed: number, k = 1, photos: Photos = {}) {
  const S = CELL * TILE
  const r = rng(seed)
  const lit: boolean[] = []
  const blind: number[] = []
  for (let i = 0; i < TILE * TILE; i++) { lit.push(r() < 0.34); blind.push(r() < 0.45 ? r() * 0.45 : 0) }
  const cellRect = (cx: number, cy: number) => {
    // Window opening inside one cell (canvas y down; floor slab at the cell bottom).
    if (kind === 'glass') return { x: cx * CELL + 4, y: cy * CELL + 4, w: CELL - 8, h: CELL - 30 }
    if (kind === 'render') return { x: cx * CELL + 34, y: cy * CELL + 26, w: CELL - 68, h: 64 }
    if (kind === 'brick' || kind === 'charcoal') return { x: cx * CELL + 30, y: cy * CELL + 16, w: CELL - 60, h: 86 }
    if (kind === 'arch') return { x: cx * CELL + 32, y: cy * CELL + 14, w: CELL - 64, h: 90 }
    return { x: cx * CELL + 26, y: cy * CELL + 18, w: CELL - 52, h: 82 }
  }
  const archPath = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, inset = 0) => {
    const rad = (w - inset * 2) / 2
    g.beginPath()
    g.moveTo(x + inset, y + h - inset)
    g.lineTo(x + inset, y + rad + inset)
    g.arc(x + w / 2, y + rad + inset, rad, Math.PI, 0)
    g.lineTo(x + w - inset, y + h - inset)
    g.closePath()
  }
  const albedo = canvas(S, S, (g) => {
    g.fillStyle = WALL[kind]
    g.fillRect(0, 0, S, S)
    if ((kind === 'brick' || kind === 'charcoal') && photos.brick) {
      // Real brickwork, eight photographs across the four bays (about 100 mm courses). Charcoal brick is the
      // same wall under a dark wash, so its mortar lines still show.
      layPhoto(g, photos.brick, 8)
      g.fillStyle = kind === 'brick' ? 'rgba(150,84,62,0.16)' : 'rgba(40,38,37,0.76)'
      g.fillRect(0, 0, S, S)
    } else if (kind === 'brick' || kind === 'charcoal') {
      // Running-bond brick: 10 px courses, per-brick tone, recessed mortar.
      const base = kind === 'brick' ? [143, 79, 60] : [58, 56, 54]
      for (let y = 0; y < S; y += 10) for (let x = -((y / 10) % 2) * 12; x < S; x += 24) {
        const k = 0.92 + r() * 0.14
        g.fillStyle = `rgb(${base[0]! * k | 0},${base[1]! * k | 0},${base[2]! * k | 0})`
        g.fillRect(x + 0.5, y + 0.5, 23, 9)
      }
    } else if (kind !== 'glass') {
      // Flat wall in big soft facets (about 1.5 m): planar and matte, like the rest of the city.
      const c = parseInt(WALL[kind].slice(1), 16)
      paintFacets(g, S, S, seed, 5, 0.075, [(c >> 16) & 255, (c >> 8) & 255, c & 255])
      // Cut limestone on the civic and arched fronts: the photograph's joints and pitting, in the wall's colour.
      if (photos.stone && (kind === 'stone' || kind === 'arch')) { layPhoto(g, photos.stone, 8, 'multiply'); g.fillStyle = 'rgba(255,250,240,0.30)'; g.fillRect(0, 0, S, S) }
    }
    for (let cy = 0; cy < TILE; cy++) for (let cx = 0; cx < TILE; cx++) {
      const o = cellRect(cx, cy)
      const k = cy * TILE + cx
      if (kind !== 'glass') {
        // Floor slab line and a soft shadow under each sill.
        g.fillStyle = 'rgba(0,0,0,0.10)'
        g.fillRect(cx * CELL, cy * CELL + CELL - 4, CELL, 4)
      }
      if (kind === 'glass') {
        // Curtain wall: bronze mullions, spandrel band, sky reflection gradient.
        g.fillStyle = '#2b3036'
        g.fillRect(cx * CELL, cy * CELL + CELL - 26, CELL, 26)
        g.fillStyle = '#5b5248'
        g.fillRect(cx * CELL, cy * CELL + CELL - 27, CELL, 2)
      } else {
        // Deep reveal, then the frame.
        g.fillStyle = 'rgba(40,34,28,0.55)'
        if (kind === 'arch') { archPath(g, o.x - 4, o.y - 4, o.w + 8, o.h + 8); g.fill() } else g.fillRect(o.x - 4, o.y - 4, o.w + 8, o.h + 8)
      }
      const glass = g.createLinearGradient(0, o.y, 0, o.y + o.h)
      if (__STUDIO_TITLE__ && kind==='glass') {
        // Green-tinted curtain glazing with subtle warm reflected stone; other façades keep cooler neutral panes.
        glass.addColorStop(0,'#73918c');glass.addColorStop(.28,'#56756f');glass.addColorStop(.64,'#294b46');glass.addColorStop(1,'#16332f')
      } else {
        glass.addColorStop(0, '#c4d3da')
        glass.addColorStop(0.45, '#7c93a1')
        glass.addColorStop(1, '#3f505c')
      }
      g.fillStyle = glass
      if (kind === 'arch') { archPath(g, o.x, o.y, o.w, o.h); g.fill() } else g.fillRect(o.x, o.y, o.w, o.h)
      // Sky streak.
      g.save()
      if (kind === 'arch') { archPath(g, o.x, o.y, o.w, o.h); g.clip() } else { g.beginPath(); g.rect(o.x, o.y, o.w, o.h); g.clip() }
      g.fillStyle = 'rgba(255,255,255,0.10)'
      g.beginPath(); g.moveTo(o.x, o.y + o.h * 0.7); g.lineTo(o.x + o.w * 0.55, o.y); g.lineTo(o.x + o.w * 0.8, o.y); g.lineTo(o.x, o.y + o.h); g.fill()
      if (__STUDIO_TITLE__ && kind==='glass') {
        // Warm lobby/office fittings behind glass — painted in the existing atlas, no per-window meshes.
        const horizon=o.y+o.h*.70
        g.fillStyle='rgba(31,50,42,.16)';g.fillRect(o.x,horizon,o.w,o.h*.3)
        g.fillStyle='rgba(238,216,167,.17)';g.fillRect(o.x+5,o.y+o.h*.12,o.w-10,2)
        if((cx+cy)%3===0){g.fillStyle='rgba(239,217,174,.12)';g.fillRect(o.x+o.w*.20,horizon-12,o.w*.19,12);g.fillRect(o.x+o.w*.61,horizon-15,o.w*.17,15)}
      }
      if (blind[k]! > 0) { g.fillStyle = 'rgba(236,230,218,0.92)'; g.fillRect(o.x, o.y, o.w, o.h * blind[k]!) }
      g.restore()
      // Mullion + transom.
      const frame = kind === 'brick' ? '#24302b' : kind === 'charcoal' ? '#b89a62' : kind === 'render' ? '#f4f1ea' : __STUDIO_TITLE__ && kind==='glass' ? '#9a8056' : '#3d3832'
      g.fillStyle = frame
      g.fillRect(o.x + o.w / 2 - 1.5, o.y, 3, o.h)
      if (kind !== 'arch') g.fillRect(o.x, o.y + o.h * 0.3, o.w, 3)
      g.strokeStyle = frame
      g.lineWidth = 3
      if (kind === 'arch') { archPath(g, o.x, o.y, o.w, o.h); g.stroke() } else g.strokeRect(o.x + 1.5, o.y + 1.5, o.w - 3, o.h - 3)
      if (kind !== 'glass') {
        // Sill (stone) and, on brick, a stone lintel.
        g.fillStyle = kind === 'charcoal' ? '#8f8a82' : '#efe7da'
        g.fillRect(o.x - 6, o.y + o.h + 2, o.w + 12, 5)
        g.fillStyle = 'rgba(0,0,0,0.18)'
        g.fillRect(o.x - 6, o.y + o.h + 7, o.w + 12, 3)
        if (kind === 'brick' || kind === 'charcoal') { g.fillStyle = kind === 'brick' ? '#d8ccb6' : '#77726b'; g.fillRect(o.x - 6, o.y - 12, o.w + 12, 8) }
      }
      if (kind === 'render') {
        // Timber shutters either side.
        g.fillStyle = '#6f5a46'
        g.fillRect(o.x - 18, o.y, 14, o.h)
        g.fillRect(o.x + o.w + 4, o.y, 14, o.h)
        g.fillStyle = 'rgba(0,0,0,0.25)'
        for (let y = o.y + 4; y < o.y + o.h; y += 6) { g.fillRect(o.x - 18, y, 14, 1); g.fillRect(o.x + o.w + 4, y, 14, 1) }
      }
    }
  }, k)
  const glow = canvas(S, S, (g) => {
    g.fillStyle = '#000'
    g.fillRect(0, 0, S, S)
    for (let cy = 0; cy < TILE; cy++) for (let cx = 0; cx < TILE; cx++) {
      const k = cy * TILE + cx
      if (!lit[k] && !__STUDIO_TITLE__) continue
      const o = cellRect(cx, cy)
      // Neutral white ceiling light fades towards the sill; dimmer bays retain variation.
      // No bright rectangles across the stone, frames or shuttered residential windows.
      const warm = g.createLinearGradient(0, o.y, 0, o.y + o.h)
      warm.addColorStop(0, lit[k] ? '#f7fbff' : '#dce9ee')
      warm.addColorStop(.55, lit[k] ? '#d7e6ed' : '#a3b4bd')
      warm.addColorStop(1, lit[k] ? '#8d9da7' : '#51616c')
      g.save()
      if (kind === 'arch') { archPath(g, o.x, o.y, o.w, o.h, 2); g.clip() }
      else { g.beginPath(); g.rect(o.x+2,o.y+2,o.w-4,o.h-4);g.clip() }
      g.fillStyle = warm
      g.fillRect(o.x, o.y + o.h * blind[k]!, o.w, o.h * (1 - blind[k]!))
      g.fillStyle='#000'
      g.fillRect(o.x+o.w/2-1.5,o.y,3,o.h)
      if(kind!=='arch')g.fillRect(o.x,o.y+o.h*.3,o.w,3)
      g.restore()
    }
  })
  // Roughness (green) and metalness (blue): a matte wall, and smooth, mirror-like glazing that reflects the sky.
  const rough = canvas(S, S, (g) => {
    g.fillStyle = kind === 'glass' ? 'rgb(0,90,70)' : 'rgb(0,236,4)'
    g.fillRect(0, 0, S, S)
    g.fillStyle = 'rgb(0,26,170)'
    for (let cy = 0; cy < TILE; cy++) for (let cx = 0; cx < TILE; cx++) {
      const o = cellRect(cx, cy)
      if (kind === 'arch') { archPath(g, o.x, o.y, o.w, o.h); g.fill() } else g.fillRect(o.x, o.y, o.w, o.h)
    }
  })
  // Complementary masks keep stone, frames and mullions opaque while glazing is
  // a separate translucent surface. No screen-space reflection or transmission pass.
  const panes = canvas(S, S, (g) => {
    g.fillStyle = '#000'; g.fillRect(0,0,S,S)
    for (let cy=0;cy<TILE;cy++) for(let cx=0;cx<TILE;cx++){
      const o=cellRect(cx,cy)
      g.fillStyle='#fff'
      if(kind==='arch'){archPath(g,o.x,o.y,o.w,o.h,2);g.fill()}
      else g.fillRect(o.x+2,o.y+2,o.w-4,o.h-4)
      g.fillStyle='#000'
      g.fillRect(o.x+o.w/2-1.5,o.y,3,o.h)
      if(kind!=='arch')g.fillRect(o.x,o.y+o.h*.3,o.w,3)
    }
  })
  return { albedo, glow, rough, panes }
}

/** Shopfront podium: one bay = stone piers, granite plinth, tall glazing, fascia band. */
function paintPodium(seed: number) {
  const r = rng(seed)
  const W = 256, H = 512
  const albedo = canvas(W, H, (g) => {
    g.fillStyle = '#cfc6b6'
    g.fillRect(0, 0, W, H)
    void r
    g.fillStyle = '#3f3c39' // granite plinth
    g.fillRect(0, H - 34, W, 34)
    const gx = 24, gy = 120, gw = W - 48, gh = H - 34 - 120
    g.fillStyle = 'rgba(30,26,22,0.6)'
    g.fillRect(gx - 5, gy - 5, gw + 10, gh + 5)
    const glass = g.createLinearGradient(0, gy, 0, gy + gh)
    glass.addColorStop(0, '#9fb3bd'); glass.addColorStop(0.5, '#4d606b'); glass.addColorStop(1, '#2b363d')
    g.fillStyle = glass
    g.fillRect(gx, gy, gw, gh)
    // Hints of a lit interior: shelves and pendant dots.
    g.fillStyle = 'rgba(255,236,206,0.10)'
    for (let y = gy + 70; y < gy + gh - 20; y += 60) g.fillRect(gx + 10, y, gw - 20, 4)
    g.fillStyle = '#2e2a26' // bronze frame, transom
    g.fillRect(gx, gy + 46, gw, 5)
    g.fillRect(gx + gw / 2 - 2, gy + 46, 4, gh - 46)
    g.lineWidth = 5; g.strokeStyle = '#2e2a26'; g.strokeRect(gx, gy, gw, gh)
    g.fillStyle = 'rgba(255,255,255,0.08)'
    g.beginPath(); g.moveTo(gx, gy + gh * 0.6); g.lineTo(gx + gw * 0.5, gy); g.lineTo(gx + gw * 0.72, gy); g.lineTo(gx, gy + gh); g.fill()
    if (__STUDIO_TITLE__) {
      // Keep the same three maps and bay registration. A deep window reveal and the
      // warm interior at its foot read at walking height without transparent layers.
      g.fillStyle = '#e4d8c2'; g.fillRect(0, 0, W, gy-7)
      g.fillStyle = '#d4c5ad'; g.fillRect(0,gy-7,gx-5,H-gy); g.fillRect(gx+gw+5,gy-7,W-gx-gw-5,H-gy)
      g.fillStyle = '#766b59'; g.fillRect(0,H-34,W,5)
      g.save(); g.beginPath(); g.rect(gx,gy,gw,gh); g.clip()
      const view = g.createLinearGradient(0,gy,0,gy+gh)
      view.addColorStop(0,'#b1c6b4'); view.addColorStop(.32,'#788f7f')
      view.addColorStop(.71,'#355848'); view.addColorStop(1,'#263e32')
      g.fillStyle = view; g.fillRect(gx,gy,gw,gh)
      g.fillStyle = '#527161'; g.beginPath(); g.moveTo(gx+14,gy+gh); g.lineTo(gx+42,gy+gh*.57)
      g.lineTo(gx+gw-26,gy+gh*.57); g.lineTo(gx+gw-12,gy+gh); g.fill()
      // One softly lit ceiling pendant and a low timber display console behind the glass.
      g.fillStyle='#45564a'; g.fillRect(gx+gw*.69,gy+30,1.5,44)
      g.fillStyle='#efd5a7'; g.beginPath(); g.ellipse(gx+gw*.69,gy+76,11,5,0,0,2*Math.PI); g.fill()
      g.fillStyle='#79694a'; g.fillRect(gx+gw*.14,gy+gh*.72,gw*.7,gh*.095)
      g.fillStyle='#c9b18a'; g.fillRect(gx+gw*.12,gy+gh*.71,gw*.74,4)
      g.fillStyle='#33463d'; for (const off of [.2,.74]) g.fillRect(gx+gw*off,gy+gh*.82,3,gh*.1)
      g.fillStyle='rgba(246,244,222,0.13)'; g.beginPath(); g.moveTo(gx,gy+gh*.18)
      g.lineTo(gx+gw*.72,gy); g.lineTo(gx+gw,gy); g.lineTo(gx+gw,gy+gh*.1); g.lineTo(gx,gy+gh*.45); g.fill()
      g.fillStyle='#294c3f'; g.fillRect(gx,gy+46,gw,5); g.fillRect(gx+gw/2-2,gy,4,gh)
      g.strokeStyle='#9f966e'; g.lineWidth=3; g.strokeRect(gx+2,gy+2,gw-4,gh-4)
      g.restore()
    }
    g.fillStyle = 'rgba(0,0,0,0.12)' // fascia shadow line
    g.fillRect(0, 96, W, 6)
  })
  const glow = canvas(W, H, (g) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H)
    const gx = 24, gy = 120, gw = W - 48, gh = H - 34 - 120
    const warm = g.createLinearGradient(0, gy, 0, gy + gh)
    warm.addColorStop(0, '#f7fbff'); warm.addColorStop(1, '#859aa7')
    g.fillStyle = warm
    g.fillRect(gx, gy + 51, gw, gh - 51)
    g.fillStyle = '#000'
    g.fillRect(gx + gw / 2 - 2, gy, 4, gh)
  })
  // Roughness (green) and metalness (blue): stone piers, and shop glass that mirrors the street.
  const pbr = canvas(W, H, (g) => {
    g.fillStyle = 'rgb(0,200,4)'; g.fillRect(0, 0, W, H)
    g.fillStyle = 'rgb(0,90,30)'; g.fillRect(0, H - 34, W, 34) // polished granite plinth
    g.fillStyle = 'rgb(0,22,150)'; g.fillRect(24, 120, W - 48, H - 34 - 120)
  })
  const panes=canvas(W,H,g=>{
    g.fillStyle='#000';g.fillRect(0,0,W,H)
    g.fillStyle='#fff';g.fillRect(27,123,W-54,H-34-126)
    g.fillStyle='#000';g.fillRect(24,166,W-48,5);g.fillRect(W/2-2,120,4,H-154)
  })
  return { albedo, glow, pbr, panes }
}

function signCanvas(title: string, studio = false): { c: HTMLCanvasElement; aspect: number } {
  const label = title.toUpperCase()
  const probe = document.createElement('canvas').getContext('2d')
  const font = '600 64px -apple-system, BlinkMacSystemFont, "Inter Variable", Inter, sans-serif'
  let tw = label.length * 40
  if (probe) { probe.font = font; tw = probe.measureText(label).width + label.length * 6 }
  const W = Math.min(2048, Math.max(256, Math.ceil(tw + 120)))
  const c = canvas(W, 128, (g) => {
    g.fillStyle = studio ? '#0f261b' : '#1b1814'
    g.fillRect(0, 0, W, 128)
    g.strokeStyle = studio ? '#d9b878' : '#b8955a'
    g.lineWidth = 4
    g.strokeRect(6, 6, W - 12, 116)
    g.fillStyle = '#f3e3c3'
    g.font = font
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    const ctx = g as CanvasRenderingContext2D & { letterSpacing?: string }
    ctx.letterSpacing = '6px'
    g.fillText(label, W / 2, 68)
  })
  return { c, aspect: W / 128 }
}

export function createArchitecture(o: {
  anisotropy: number
  stone: THREE.MeshStandardMaterial
  stoneDark: THREE.MeshStandardMaterial
  leaf: THREE.Material
  boxUV: (g: THREE.BufferGeometry, scale: number) => void
  /** Scene capture may compare the original global batch with regional batching. */
  chunkSize?: number
}) {
  const tex = (c: HTMLCanvasElement, srgb: boolean, repeat = true) => {
    const t = new THREE.CanvasTexture(c)
    if (srgb) t.colorSpace = THREE.SRGBColorSpace
    if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.anisotropy = o.anisotropy
    t.generateMipmaps = true
    t.minFilter = THREE.LinearMipmapLinearFilter
    return t
  }
  const nightMats: Array<{ m: THREE.MeshStandardMaterial; day: number; night: number }> = []
  // Twice the pixels per window bay wherever the device has the memory for it (not on small phones).
  const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches
  const sharp = !coarse || ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4) >= 4 ? 2 : 1
  const photos: Photos = {}
  const repaint: Array<() => void> = []
  const glazing = new Map<THREE.Material,THREE.MeshStandardMaterial>()
  const registerGlazing=(m:THREE.MeshStandardMaterial,panes:HTMLCanvasElement)=>{
    const solid=canvas(panes.width,panes.height,g=>{
      g.fillStyle='#fff';g.fillRect(0,0,panes.width,panes.height)
      g.globalCompositeOperation='difference';g.drawImage(panes,0,0)
    })
    m.alphaMap=tex(solid,false);m.alphaTest=.5;m.side=THREE.DoubleSide
    const glass=new THREE.MeshPhysicalMaterial({
      // PMREM reflections, no transmission pass; the real furnished floor remains visible.
      color:0x527d72,roughness:.17,metalness:.12,envMapIntensity:1.35,ior:1.45,
      alphaMap:tex(panes,false),alphaTest:.01,transparent:true,opacity:.29,depthWrite:false,side:THREE.DoubleSide,
      // The opaque facade is cut out at the windows: put the existing glow map
      // on the glass itself, otherwise the emissive window pixels are discarded.
      emissive:0xffffff,emissiveMap:m.emissiveMap,emissiveIntensity:.18,
    })
    glass.name='studio-interior-window-glow'
    nightMats.push({m:glass,day:.025,night:1.65})
    glazing.set(m,glass)
  }
  const facadeMat = (kind: Facade, seed: number) => {
    const p = paintFacade(kind, seed, sharp)
    const pbr = tex(p.rough, false)
    const m = new THREE.MeshStandardMaterial({
      map: tex(p.albedo, true), emissiveMap: tex(p.glow, true), emissive: 0xffffff, emissiveIntensity: 0,
      roughnessMap: pbr, roughness: 1, metalnessMap: pbr, metalness: 1, envMapIntensity: kind === 'glass' ? 1.15 : 0.9,
    })
    if (__STUDIO_TITLE__) registerGlazing(m,p.panes)
    nightMats.push({ m, day: 0, night: 1.25 })
    if (kind !== 'glass' && kind !== 'render') repaint.push(() => {
      // Same seed, so the windows land exactly where the lit-window and roughness maps have them.
      const next = paintFacade(kind, seed, sharp, photos).albedo
      const g = p.albedo.getContext('2d')!
      g.setTransform(1, 0, 0, 1, 0, 0)
      g.drawImage(next, 0, 0)
      m.map!.needsUpdate = true
    })
    return m
  }
  // The photo-textured facades replace the drawn ones in one repaint, once both photos are in, in idle time after
  // the city is showing (or after 4 s, for the title preview), so repainting never holds up the city opening.
  let repaintTimer = 0
  const repaintSoon = () => {
    window.clearTimeout(repaintTimer)
    repaintTimer = window.setTimeout(() => {
      const run = () => { for (const f of repaint) f() }
      const idle = () => { const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback; if (ric) ric(run, { timeout: 2500 }); else run() }
      if (performance.getEntriesByName('gd:revealed').length || !document.getElementById('view')) idle()
      else {
        let done = false
        const go = () => { if (done) return; done = true; idle() }
        window.addEventListener('gd:revealed', go, { once: true })
        window.setTimeout(go, 4000)
      }
    }, 120)
  }
  const loadPhoto = (key: keyof Photos, url: string) => { const img = new Image(); img.decoding = 'async'; img.onload = () => { photos[key] = img; repaintSoon() }; img.src = url }
  loadPhoto('brick', '/tex/nature/brick.webp')
  loadPhoto('stone', '/tex/surf/stone_d.webp')
  const F: Record<Facade, THREE.MeshStandardMaterial> = {
    stone: facadeMat('stone', 11), brick: facadeMat('brick', 23), glass: facadeMat('glass', 5),
    render: facadeMat('render', 31), arch: facadeMat('arch', 19), charcoal: facadeMat('charcoal', 53),
  }
  // Preview-only Campus glazing reuses the existing texture and night cycle.
  const stoneStudio = new THREE.MeshStandardMaterial({ color: STUDIO_STONE, ...studioLimestoneMaps(o.anisotropy), roughness: 1 })
  const brassStudio = new THREE.MeshStandardMaterial({ color: STUDIO_BRASS, metalness: .33, roughness: .46, emissive: 0x362811, emissiveIntensity: .22 })
  const podiumStudio = new THREE.MeshStandardMaterial({ color: STUDIO_FRAME, roughness: .37, metalness: .25, emissive: 0x081d17, emissiveIntensity: .22 })
  // Residential exteriors are private: the existing painted glass highlights,
  // roughness and reflection remain visible, but window apertures are opaque.
  // Public civic and commercial facades keep their split clear-glazing layers.
  const privateHouseFacade = F.render.clone()
  privateHouseFacade.name = 'studio-private-home-window-glow'
  privateHouseFacade.alphaMap = null
  privateHouseFacade.alphaTest = 0
  privateHouseFacade.transparent = false
  privateHouseFacade.opacity = 1
  privateHouseFacade.depthWrite = true
  nightMats.push({m:privateHouseFacade,day:.10,night:.88})
  const privateDoor = new THREE.MeshStandardMaterial({color:0xa0b9b7,roughness:.12,metalness:.35,envMapIntensity:1.05})
  const campusGlass = __STUDIO_TITLE__ ? F.glass.clone() : null
  if (campusGlass) {
    // Low graphics can have little reflected sky. A reduced metallic fraction leaves
    // an emerald diffuse read on mobile instead of near-black glass.
    if(glazing.has(F.glass))glazing.set(campusGlass,glazing.get(F.glass)!)
    campusGlass.color.setHex(0xe4e9da)
    campusGlass.metalness = .53
    campusGlass.envMapIntensity = 1.30
    nightMats.push({ m: campusGlass, day: 0.02, night: 1.05 })
  }
  const pod = paintPodium(7)
  const podPbr = tex(pod.pbr, false)
  const podium = new THREE.MeshStandardMaterial({ map: tex(pod.albedo, true), emissiveMap: tex(pod.glow, true), emissive: 0xffffff, emissiveIntensity: 0.12, roughnessMap: podPbr, roughness: 1, metalnessMap: podPbr, metalness: 1, envMapIntensity: 1.0 })
  if(__STUDIO_TITLE__)registerGlazing(podium,pod.panes)
  nightMats.push({ m: podium, day: 0.1, night: 1.35 })
  const bronze = new THREE.MeshStandardMaterial({ color: 0x3b342d, roughness: 0.42, metalness: 0.75 })
  const roof = new THREE.MeshStandardMaterial({ color: 0x5d5a55, roughness: 0.96 })
  const plant = new THREE.MeshStandardMaterial({ color: 0xc3c6c8, roughness: 0.6, metalness: 0.3 })
  const solar = new THREE.MeshStandardMaterial({ color: 0x1c2a44, roughness: 0.25, metalness: 0.6, envMapIntensity: 1.2 })
  const timber = new THREE.MeshStandardMaterial({ color: 0x8a6446, roughness: 0.78 })
  const brickPlain = new THREE.MeshStandardMaterial({ color: 0x8c5240, roughness: 0.92 })
  const tiles = new THREE.MeshStandardMaterial({ color: 0x6e3f30, roughness: 0.85, map: tex(canvas(128, 128, (g) => {
    g.fillStyle = '#8a5a48'; g.fillRect(0, 0, 128, 128)
    for (let y = 0; y < 128; y += 16) { g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(0, y + 13, 128, 3); for (let x = (y / 16) % 2 * 8; x < 128; x += 16) { g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(x, y, 2, 13) } }
  }), true) })
  const lawn = new THREE.MeshStandardMaterial({ color: 0x5f8a45, roughness: 0.95 })
  const clearGlass = new THREE.MeshPhysicalMaterial({ emissive: __STUDIO_TITLE__ ? 0xf4f9ff : 0, emissiveIntensity: .14, color: 0x91b4a9, roughness: 0.13, metalness: 0.12, transparent: true, opacity: 0.26, depthWrite: false, envMapIntensity: 1.4, ior:1.45 })
  if (__STUDIO_TITLE__) nightMats.push({m:clearGlass,day:.025,night:.52})
  const doorGlass = new THREE.MeshStandardMaterial({ color: 0xc9e5dc, roughness: 0.12, metalness: 0.05, transparent:true, opacity:.15, depthWrite:false, side:THREE.DoubleSide, envMapIntensity: .4 })
  nightMats.push({ m: doorGlass, day: 0.12, night: 0.9 })
  const ledWarm = new THREE.MeshStandardMaterial({ color: 0x2a2620, emissive: 0xffecd0, emissiveIntensity: 0.15, roughness: 0.5 })
  const ledMint = new THREE.MeshStandardMaterial({ color: 0x1d2a26, emissive: 0x6dffc8, emissiveIntensity: 0.15, roughness: 0.5 })
  nightMats.push({ m: ledWarm, day: 0.12, night: 2.2 }, { m: ledMint, day: 0.12, night: 2.0 })
  const signs: THREE.MeshStandardMaterial[] = []

  const bag = new Map<THREE.Material, Map<string, THREE.BufferGeometry[]>>()
  const chunkSize = o.chunkSize ?? 0
  let activeChunk = ''
  const push = (m: THREE.Material, g: THREE.BufferGeometry) => {
    // Region batches let Three.js drop the architecture on streets outside the
    // camera's frustum. Transparent glass retains its previous global sorting.
    const key = chunkSize > 0 ? activeChunk : ''
    const chunks = bag.get(m) ?? new Map<string, THREE.BufferGeometry[]>()
    const list = chunks.get(key) ?? []
    list.push(g.index ? g.toNonIndexed() : g)
    chunks.set(key,list);bag.set(m,chunks)
  }
  const stoneBox = (w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material = o.stone) => {
    const g = new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z)
    if (m === o.stone || m === o.stoneDark) o.boxUV(g, 0.35)
    push(m, g)
  }
  /** One flat wall: width W (along its face), height H from y0, facing out at angle rotY around (cx, cz). */
  const wall = (m: THREE.Material, W: number, H: number, cx: number, y0: number, cz: number, rotY: number, uScale: number, vScale: number, v0 = 0) => {
    const g = new THREE.PlaneGeometry(W, H)
    const uv = g.getAttribute('uv') as THREE.BufferAttribute
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * W * uScale, v0 + uv.getY(i) * H * vScale)
    g.rotateY(rotY).translate(cx, y0 + H / 2, cz)
    push(m, g)
    const pane=glazing.get(m)
    if(pane)push(pane,g.clone())
  }
  /** Four facade walls round a w x d footprint. Bays fit each face exactly so no window is cut at a corner. */
  const shell = (m: THREE.Material, w: number, d: number, y0: number, H: number, cx: number, cz: number, bay: number, floor: number, v0 = 0) => {
    const nx = Math.max(1, Math.round(w / bay)), nz = Math.max(1, Math.round(d / bay))
    const uw = nx / w / TILE, ud = nz / d / TILE, vv = 1 / floor / TILE
    wall(m, w, H, cx, y0, cz + d / 2, 0, uw, vv, v0)
    wall(m, w, H, cx, y0, cz - d / 2, Math.PI, uw, vv, v0)
    wall(m, d, H, cx + w / 2, y0, cz, Math.PI / 2, ud, vv, v0)
    wall(m, d, H, cx - w / 2, y0, cz, -Math.PI / 2, ud, vv, v0)
  }
  // A lightweight, real-depth interior behind exterior glazing. Shared city
  // batches: floors, central circulation core, timber benches and warm ceiling strips.
  // Interactive room scenes remain unchanged and retain their existing entrances.
  const walnut=new THREE.MeshStandardMaterial({color:0x97704c,roughness:.65,...pbrSet('wood_table_001',1,o.anisotropy)})
  const linen=new THREE.MeshStandardMaterial({color:0xe1d2b8,roughness:.91,...pbrSet('fabric_pattern_07',1,o.anisotropy)})
  const velvet=new THREE.MeshStandardMaterial({color:0x447464,roughness:.84,...pbrSet('fabric_pattern_07',1,o.anisotropy)})
  const travertine=new THREE.MeshStandardMaterial({color:0xe8dbc2,roughness:.55})
  const opal=new THREE.MeshStandardMaterial({color:0xf6faff,roughness:.6,emissive:0xf5faff,emissiveIntensity:.85})
  // Baked bounced light belongs to these interior-only materials. It is
  // deliberately restrained, so furniture, people and daylight remain readable.
  for (const mat of [walnut,linen,velvet,travertine]) {
    mat.emissive.copy(mat.color).multiplyScalar(.65)
    nightMats.push({m:mat,day:.12,night:.42})
  }
  nightMats.push({m:opal,day:__STUDIO_TITLE__?.12:.85,night:1.85})
  const fitOut=(w:number,d:number,x:number,z:number,y:number,h:number,title='')=>{
    if(!__STUDIO_TITLE__)return
    stoneBox(w-.16,.14,d-.16,x,y-.06,z,travertine)
    // Clad the circulation core in walnut with champagne reveals rather than a blank monolith.
    const cw=Math.min(w*.18,1.8),cd=Math.min(d*.22,1.8)
    stoneBox(cw,h-.12,cd,x,y,z,walnut)
    for(const s of [-1,1]){
      for(const k of [-.36,-.12,.12,.36])
        stoneBox(.045,h-.32,.035,x+cw*k,y+.1,z+s*(cd/2+.012),brassStudio)
      stoneBox(cw+.06,.075,cd+.06,x,y+.12,z,brassStudio)
    }
    const deskRoom=/Campus|Conference|Trade|Bank|Mempool|Hospital|Builders/.test(title)
    const width=Math.min(1.85,w*.28),depth=Math.min(.66,d*.14)
    const soft=(bw:number,bh:number,bd:number,xx:number,yy:number,zz:number,m:THREE.Material)=>{
      push(m,new RoundedBoxGeometry(bw,bh,bd,1,Math.min(.055,bw/4,bh/4,bd/4)).translate(xx,yy+bh/2,zz))
    }
    // Two furnished window bays. Solid furnishings use the existing regional batches,
    // not a separate render pass or individual lights.
    for(const side of [-1,1]){
      const zz=z+side*d*.33
      for(const sx of [-1,1]){
        const xx=x+sx*w*.27
        if(deskRoom){
          stoneBox(width,.075,depth,xx,y+.75,zz,travertine)
          for(const e of [-1,1])stoneBox(.075,.74,depth*.84,xx+e*width*.42,y,zz,brassStudio)
          stoneBox(width*.46,.045,.32,xx,y+.825,zz,walnut)
          stoneBox(.46,.29,.035,xx,y+.88,zz-side*.12,podiumStudio)
          soft(.50,.13,.50,xx,y+.42,zz-side*.70,velvet)
          soft(.48,.48,.085,xx,y+.53,zz-side*.93,velvet)
          for(const a of [-.19,.19])for(const b of [-.19,.19])stoneBox(.045,.42,.045,xx+a,y,zz-side*.70+b,brassStudio)
        }else{
          soft(width,.34,depth,xx,y+.12,zz,linen)
          soft(width,.43,.15,xx,y+.43,zz+side*depth*.40,velvet)
          for(const e of [-1,1])soft(.13,.24,depth,xx+e*(width/2-.075),y+.44,zz,linen)
          stoneBox(width*.70,.075,.45,xx,y+.37,zz-side*.80,travertine)
          stoneBox(.08,.33,.08,xx,y+.04,zz-side*.80,brassStudio)
        }
        // Pendant fittings and a warm ceiling line are visible through the glass.
        push(brassStudio,new THREE.CylinderGeometry(.018,.018,.36,6).translate(xx,y+h-.24,zz))
        push(opal,new THREE.CylinderGeometry(.14,.22,.11,10).translate(xx,y+h-.45,zz))
      }
      stoneBox(Math.min(w*.68,5.6),.045,.11,x,y+h-.13,zz,ledWarm)
    }
    // Broad glass venues have a second furnished sightline on both short sides.
    // Use existing material/region batches; no window-sized lights or new textures.
    if (w >= 8 && d >= 7) for (const side of [-1,1]) {
      const xx=x+side*w*.34, zz=z
      const long=Math.min(d*.28,1.65)
      if(deskRoom){
        stoneBox(.58,.07,long,xx,y+.76,zz,travertine)
        stoneBox(.40,.73,.08,xx,y,zz-long*.40,brassStudio)
        stoneBox(.40,.73,.08,xx,y,zz+long*.40,brassStudio)
        stoneBox(.042,.29,.46,xx+side*.12,y+.84,zz,podiumStudio)
        soft(.46,.14,.46,xx-side*.65,y+.40,zz,velvet)
        soft(.10,.39,.46,xx-side*.85,y+.54,zz,velvet)
        stoneBox(.28,.40,.28,xx-side*.65,y,zz,walnut)
      }else{
        soft(.65,.40,long,xx,y+.12,zz,linen)
        soft(.16,.43,long,xx+side*.28,y+.49,zz,velvet)
        for(const end of [-1,1])soft(.65,.22,.13,xx,y+.49,zz+end*(long/2-.08),linen)
        stoneBox(.48,.07,long*.62,xx-side*.82,y+.38,zz,travertine)
        stoneBox(.22,.38,.25,xx-side*.82,y,zz,walnut)
      }
      stoneBox(.32,.33,.32,xx,y,zz+long*.65+.2,travertine)
      // Sterile open floors remain navigable-looking: no clutter all the way to the glass.
      stoneBox(.10,.045,Math.min(d*.62,4.8),xx,y+h-.13,z,ledWarm)
    }
  }
  const podiumShell = (w: number, d: number, H: number, cx: number, cz: number) => {
    const nx = Math.max(1, Math.round(w / 2.6)), nz = Math.max(1, Math.round(d / 2.6))
    wall(podium, w, H, cx, 0, cz + d / 2, 0, nx / w, 1 / H)
    wall(podium, w, H, cx, 0, cz - d / 2, Math.PI, nx / w, 1 / H)
    wall(podium, d, H, cx + w / 2, 0, cz, Math.PI / 2, nz / d, 1 / H)
    wall(podium, d, H, cx - w / 2, 0, cz, -Math.PI / 2, nz / d, 1 / H)
  }
  /** Parapet + coping + roof deck + LED edge strip. */
  const crown = (w: number, d: number, y: number, cx: number, cz: number, led: THREE.Material | null, parapet = 0.7) => {
    const t = 0.22
    stoneBox(w + 0.12, parapet, t, cx, y, cz + d / 2 - t / 2 + 0.06)
    stoneBox(w + 0.12, parapet, t, cx, y, cz - d / 2 + t / 2 - 0.06)
    stoneBox(t, parapet, d - 2 * t + 0.12, cx + w / 2 - t / 2 + 0.06, y, cz)
    stoneBox(t, parapet, d - 2 * t + 0.12, cx - w / 2 + t / 2 - 0.06, y, cz)
    stoneBox(w + 0.3, 0.08, d + 0.3, cx, y + parapet, cz) // coping lip (reads as a crisp roof line)
    push(roof, new THREE.PlaneGeometry(w - 0.3, d - 0.3).rotateX(-Math.PI / 2).translate(cx, y + 0.12, cz))
    if (led) {
      const e = 0.05, top = y + parapet + 0.08
      push(led, new THREE.BoxGeometry(w + 0.34, e, e).translate(cx, top + e / 2, cz + d / 2 + 0.15))
      push(led, new THREE.BoxGeometry(w + 0.34, e, e).translate(cx, top + e / 2, cz - d / 2 - 0.15))
      push(led, new THREE.BoxGeometry(e, e, d + 0.34).translate(cx + w / 2 + 0.15, top + e / 2, cz))
      push(led, new THREE.BoxGeometry(e, e, d + 0.34).translate(cx - w / 2 - 0.15, top + e / 2, cz))
    }
  }
  const corners = (w: number, d: number, y0: number, H: number, cx: number, cz: number, m: THREE.Material, s = 0.42) => {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) stoneBox(s, H, s, cx + sx * (w / 2 - s / 2 + 0.06), y0, cz + sz * (d / 2 - s / 2 + 0.06), m)
  }
  const rooftop = (w: number, d: number, y: number, cx: number, cz: number, r: () => number, kind: 'plant' | 'solar' | 'garden') => {
    if (w < 5 || d < 4) return
    if (kind === 'solar') {
      const rows = Math.max(1, Math.floor((d - 2) / 1.6))
      for (let i = 0; i < rows; i++) {
        const z = cz - d / 2 + 1.4 + i * 1.6
        push(solar, new THREE.BoxGeometry(Math.min(w - 2.2, 7), 0.05, 1.1).rotateX(-0.35).translate(cx, y + 0.55, z))
        push(bronze, new THREE.BoxGeometry(Math.min(w - 2.2, 7), 0.4, 0.06).translate(cx, y + 0.32, z - 0.42))
      }
    } else if (kind === 'garden') {
      push(lawn, new THREE.BoxGeometry(w - 1.4, 0.3, d - 1.4).translate(cx, y + 0.27, cz))
      for (let i = 0; i < 4; i++) {
        const bx = cx + (r() - 0.5) * (w - 3), bz = cz + (r() - 0.5) * (d - 3)
        { const rr = (0.45 + r() * 0.35) * 1.15; push(o.leaf, shrubGeometry(Math.floor(r() * 90) + 3).scale(rr, rr * 0.8, rr).translate(bx, y + 0.8, bz)) }
      }
      push(bronze, new THREE.BoxGeometry(w - 1.0, 0.05, 0.05).translate(cx, y + 1.25, cz + d / 2 - 0.5))
    } else {
      for (let k = 0; k < 2 + Math.floor(r() * 2); k++) {
        const ax = cx + (r() - 0.5) * (w - 3), az = cz + (r() - 0.5) * (d - 3)
        push(plant, new THREE.BoxGeometry(1.1, 0.7, 0.8).translate(ax, y + 0.47, az))
        push(bronze, new THREE.CylinderGeometry(0.28, 0.28, 0.06, 12).translate(ax, y + 0.85, az))
      }
    }
  }
  const outward = (door: Door) => ({ pz: [0, 1], nz: [0, -1], px: [1, 0], nx: [-1, 0] } as const)[door]
  const yawOf = (door: Door) => ({ pz: 0, nz: Math.PI, px: Math.PI / 2, nx: -Math.PI / 2 } as const)[door]
  /** Place geometry built in a door-local frame (facade plane z = 0, x along it, +z out of the building). */
  const doorFrame = (spec: BuildingSpec) => {
    const [fx, fz] = outward(spec.door)
    const yaw = yawOf(spec.door)
    const face = spec.door === 'px' || spec.door === 'nx' ? spec.w / 2 : spec.d / 2
    const cx = spec.x + fx * face, cz = spec.z + fz * face
    return (g: THREE.BufferGeometry, lx: number, ly: number, lz: number) => g.translate(lx, ly, lz).rotateY(yaw).translate(cx, 0, cz)
  }
  /** Recessed entrance: bronze portal, glazed double door, stone step, thin canopy blade with a light line. */
  const entrance = (spec: BuildingSpec, podH: number) => {
    const at = doorFrame(spec)
    const dw = Math.min(1.9, (spec.door === 'px' || spec.door === 'nx' ? spec.d : spec.w) * 0.45)
    const dh = Math.min(2.5, podH - 1.1)
    for(const side of [-1,1])push(bronze,at(new THREE.BoxGeometry(.18,dh+.18,.16),side*(dw/2+.09),dh/2+.05,.07))
    push(bronze,at(new THREE.BoxGeometry(dw+.36,.18,.16),0,dh+.14,.07))
    push(__STUDIO_TITLE__ && spec.style === 'house' ? privateDoor : doorGlass, at(new THREE.PlaneGeometry(dw, dh), 0, dh / 2 + 0.05, 0.16))
    push(bronze, at(new THREE.BoxGeometry(0.04, dh, 0.03), 0, dh / 2 + 0.05, 0.18))
    const step = at(new THREE.BoxGeometry(dw + 1.0, 0.1, 1.4), 0, 0.05, 0.7)
    o.boxUV(step, 0.35)
    push(o.stone, step)
    push(bronze, at(new THREE.BoxGeometry(dw + 1.2, 0.08, 1.35), 0, dh + 0.32, 0.68))
    push(ledWarm, at(new THREE.BoxGeometry(dw + 1.0, 0.02, 0.04), 0, dh + 0.27, 1.34))
  }
  /** Paired bow windows: curved limestone eaves turn the corners and return along the side
   * walls. The original central bay (and its sign and working doorway) remains uncovered.
   * Like the older structures, every piece enters the city-wide material batch. */
  const promenadeWings = (spec: BuildingSpec, floor0: number, storeys: number, glass: THREE.Material) => {
    const at = doorFrame(spec)
    const alongX = spec.door === 'pz' || spec.door === 'nz'
    const width = alongX ? spec.w : spec.d, depth = alongX ? spec.d : spec.w
    const half = width / 2, campus = spec.title === 'Campus'
    const gap = campus ? 2.99 : Math.min(1.23,half*.35)
    // The circular cheek is outside both planes of the old square shell. Its soffit
    // is above the doorway, so the visible footprint never cuts into a walking path.
    const radius = Math.min(1.28, .24*half), front = .65
    const xc = half + front - radius, zc = front - radius
    const lineLength = xc - gap, sideLength = Math.min(3.8,depth*.39)
    const arcLength = radius*Math.PI/2, length = lineLength + arcLength + sideLength
    const point = (along: number, off: number) => {
      if (along <= lineLength) return [gap+along, front+off, 0] as const
      if (along >= lineLength+arcLength) return [xc+radius+off,zc-(along-lineLength-arcLength),Math.PI/2] as const
      const a = (along-lineLength)/radius
      return [xc + Math.sin(a)*(radius+off), zc + Math.cos(a)*(radius+off), a] as const
    }
    const steps = [0, lineLength, ...Array.from({length:8},(_,i)=>lineLength+arcLength*(i+1)/8), length]
    for (const side of [-1,1]) {
      // Build oriented strips (front/top/underside), no hidden back faces or overlapping
      // box corners. UV follows distance around the bend, not the world X coordinate.
      const strip = (mat: THREE.Material, y1:number, y2:number, in1:number, in2:number, reverse=false) => {
        const pos:number[] = [], uv:number[] = []
        for(let i=1;i<steps.length;i++) {
          const lo=steps[i-1]!, hi=steps[i]!, a=point(lo,in1), b=point(hi,in1), c=point(hi,in2), e=point(lo,in2)
          const quad=[[side*a[0],y1,a[1],lo/6.4,0],[side*b[0],y1,b[1],hi/6.4,0],
            [side*c[0],y2,c[1],hi/6.4,.25],[side*e[0],y2,e[1],lo/6.4,.25]]
          for(const n of ((side === -1) !== reverse ? [0,2,1,0,3,2] : [0,1,2,0,2,3])) {
            const v=quad[n]!; pos.push(v[0]!,v[1]!,v[2]!); uv.push(v[3]!,v[4]!)
          }
        }
        const geo = new THREE.BufferGeometry()
        geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
        geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); geo.computeVertexNormals()
        push(mat,at(geo,0,0,0))
      }
      const slab = (y:number, top:boolean) => {
        const out = top ? .42 : .29, h = top ? .38 : .28
        strip(stoneStudio,y,y+h,out,out)
        strip(stoneStudio,y+h,y+h,out,-.68)
        strip(podiumStudio,y,y,-.68,out)
        // Dark shadow reveal and fine champagne bead beneath the projecting shelf.
        strip(podiumStudio,y-.095,y,.19,.19)
        strip(brassStudio,y+.045,y+.08,out+.003,out+.003)
        for(const s of [0,length]){
          const [xx,zz,angle]=point(s,(out-.68)/2)
          push(stoneStudio,at(new THREE.BoxGeometry(.045,h,out+.68).rotateY(side*angle),side*xx,y+h/2,zz))
        }
      }
      for(let j=0;j<storeys;j++){
        const base=floor0+j*FLOOR
        slab(base,false)
        strip(__STUDIO_TITLE__ ? clearGlass : glass,base+.27,base+FLOOR-.08,0,0)
        const bays=Math.max(3,Math.round(length/1.45))
        for(let i=0;i<=bays;i++){
          const [xx,zz,angle]=point(length*i/bays,.047)
          push(podiumStudio,at(new THREE.BoxGeometry(.085,FLOOR-.30,.14).rotateY(side*angle),side*xx,base+FLOOR/2+.11,zz))
        }
      }
      slab(floor0+storeys*FLOOR,true)
    }
  }
  /** Independent paired shop awnings leave the center portal and existing lettering clear. */
  const storefrontShades = (spec: BuildingSpec, podH:number) => {
    const at=doorFrame(spec)
    const width=spec.door==='pz'||spec.door==='nz'?spec.w:spec.d, half=width/2
    const near = Math.min(2,half*.56), end=half-.18, wing=end-near
    if (wing<.85) return
    const hi=podH-.56
    for(const side of [-1,1]){
      const cx=side*(near+wing/2)
      push(podiumStudio,at(new THREE.BoxGeometry(wing,.11,.96).rotateX(.16),cx,hi,.48))
      push(brassStudio,at(new THREE.BoxGeometry(wing,.045,.043),cx,hi-.12,.946))
      for(const f of [-.38,.38]){
        push(brassStudio,at(new THREE.CylinderGeometry(.021,.021,.86,5).rotateX(-.91),cx+f*wing,hi+.21,.37))
      }
    }
  }
  /** Lit public entrances read clearly from the plaza without putting posts in walkways. */
  const studioEntryCanopy = (spec: BuildingSpec) => {
    const at = doorFrame(spec)
    const face = spec.door === 'pz' || spec.door === 'nz' ? spec.w : spec.d
    const width = Math.min(5.1, face * .72)
    if (width < 2.3) return
    const y = 2.95
    push(podiumStudio, at(new THREE.BoxGeometry(width, .18, 1.08), 0, y, .55))
    push(stoneStudio, at(new THREE.BoxGeometry(width + .14, .13, 1.19), 0, y + .13, .55))
    push(brassStudio, at(new THREE.BoxGeometry(width, .035, .030), 0, y + .04, 1.10))
    for (const side of [-1, 1]) {
      const x = side * (width / 2 - .16)
      push(brassStudio, at(new THREE.BoxGeometry(.055, .48, .055).rotateX(-.70), x, y - .23, .29))
    }
    for (const x of [-.32, 0, .32])
      push(ledWarm, at(new THREE.BoxGeometry(width * .18, .023, .055), width * x, y - .094, .68))
  }
  const sign = (spec: BuildingSpec, y: number, maxW: number, out = 0.06) => {
    if (spec.sign === false) return null
    const { c, aspect } = signCanvas(spec.title, __STUDIO_TITLE__)
    const t = tex(c, true, false)
    const m = new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.25, roughness: 0.6, metalness: 0.2 })
    signs.push(m)
    const w = Math.min(maxW, (__STUDIO_TITLE__ && spec.title === 'Campus' ? 1.16 : 0.5) * aspect)
    const h = w / aspect
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), [bronze, bronze, bronze, bronze, m, bronze])
    const [fx, fz] = outward(spec.door)
    const face = spec.door === 'px' || spec.door === 'nx' ? spec.w / 2 : spec.d / 2
    mesh.position.set(spec.x + fx * (face + out), y, spec.z + fz * (face + out))
    mesh.rotation.y = yawOf(spec.door)
    mesh.castShadow = false
    mesh.userData.ghost = true
    return mesh
  }

  const build = (spec: BuildingSpec): THREE.Object3D[] => {
    const style = spec.style ?? 'civic'
    const r = rng((spec.seed ?? 1) * 97 + 13)
    const { x, z, w, d } = spec
    activeChunk = chunkSize > 0 ? Math.floor(x/chunkSize)+':'+Math.floor(z/chunkSize) : ''
    const led = spec.mint ? ledMint : ledWarm
    const extra: THREE.Object3D[] = []
    if (style === 'house') {
      // Two-storey townhouse: rendered walls with shuttered windows, gabled tile roof, chimney, timber porch.
      const H = 5.6
      stoneBox(w + 0.2, 0.4, d + 0.2, x, 0, z, o.stoneDark)
      shell(__STUDIO_TITLE__ ? privateHouseFacade : F.render, w, d, 0.4, H - 0.4, x, z, 2.0, 2.6, 0.05)
      // No exterior fake room geometry or visible circulation core for homes.
      stoneBox(w + 0.25, 0.14, d + 0.25, x, H, z)
      const along = w >= d
      const span = along ? d : w, len = along ? w : d
      const shape = new THREE.Shape([new THREE.Vector2(-span / 2 - 0.35, 0), new THREE.Vector2(span / 2 + 0.35, 0), new THREE.Vector2(0, span * 0.42)])
      const roofGeo = new THREE.ExtrudeGeometry(shape, { depth: len + 0.5, bevelEnabled: false }).translate(0, 0, -(len + 0.5) / 2)
      // ExtrudeGeometry UVs are in shape units: scale so tiles stay ~0.4 m.
      const uv = roofGeo.getAttribute('uv') as THREE.BufferAttribute
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.6, uv.getY(i) * 0.6)
      if (along) roofGeo.rotateY(Math.PI / 2)
      push(tiles, roofGeo.translate(x, H + 0.14, z))
      // Gable end walls fill the triangle under the roof.
      const gable = new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-span / 2, 0), new THREE.Vector2(span / 2, 0), new THREE.Vector2(0, span * 0.42 - 0.2)]))
      for (const s of [-1, 1]) {
        const gg = gable.clone()
        if (along) gg.rotateY(s > 0 ? Math.PI / 2 : -Math.PI / 2).translate(x + s * (w / 2), H + 0.14, z)
        else gg.rotateY(s > 0 ? 0 : Math.PI).translate(x, H + 0.14, z + s * (d / 2))
        o.boxUV(gg, 0.35)
        push(o.stone, gg)
      }
      const chx = x + (along ? w * 0.28 : span * 0.2), chz = z + (along ? -span * 0.18 : d * 0.28)
      push(brickPlain, new THREE.BoxGeometry(0.7, 1.9, 0.7).translate(chx, H + 1.55, chz))
      stoneBox(0.86, 0.14, 0.86, chx, H + 2.5, chz)
      entrance(spec, 3.2)
      const s = sign(spec, 3.3, 1.5)
      if (s) extra.push(s)
      return extra
    }
    if (style === 'kiosk' || style === 'pavilion') {
      // Glass pavilion: stone plinth, slim columns, clear glazing, floating timber roof with an LED edge.
      const H = spec.h
      stoneBox(w + 0.6, 0.18, d + 0.6, x, 0, z)
      push(clearGlass, new THREE.BoxGeometry(w, H, d).translate(x, 0.18 + H / 2, z))
      push(o.stone, doorFrame(spec)(new THREE.PlaneGeometry(spec.door === 'px' || spec.door === 'nx' ? d - 0.1 : w - 0.1, H), 0, 0.18 + H / 2, -(spec.door === 'px' || spec.door === 'nx' ? w : d) + 0.08))
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) push(bronze, new THREE.BoxGeometry(0.1, H, 0.1).translate(x + sx * w / 2, 0.18 + H / 2, z + sz * d / 2))
      push(timber, new THREE.BoxGeometry(w + 1.3, 0.24, d + 1.3).translate(x, 0.18 + H + 0.12, z))
      push(style === 'kiosk' && spec.mint ? lawn : roof, new THREE.BoxGeometry(w + 1.1, 0.06, d + 1.1).translate(x, 0.18 + H + 0.27, z))
      const e = 0.04, top = 0.18 + H
      push(led, new THREE.BoxGeometry(w + 1.34, e, e).translate(x, top, z + (d + 1.3) / 2))
      push(led, new THREE.BoxGeometry(w + 1.34, e, e).translate(x, top, z - (d + 1.3) / 2))
      push(led, new THREE.BoxGeometry(e, e, d + 1.34).translate(x + (w + 1.3) / 2, top, z))
      push(led, new THREE.BoxGeometry(e, e, d + 1.34).translate(x - (w + 1.3) / 2, top, z))
      // Builders Hub has real furnished window bays; specialised shop/cafe interiors keep their own furniture.
      if (__STUDIO_TITLE__) {
        if (spec.title === 'Builders Hub') fitOut(w,d,x,z,.18,H-.18,spec.title)
        else {
          // A luminous ceiling panel makes even the small kiosks visibly open,
          // without blocking their specialised existing counter or furniture.
          stoneBox(Math.min(w*.62,3.8),.045,.20,x,H-.02,z,opal)
        }
      }
      const s = sign(spec, 0.18 + H + 0.12, Math.min(1.7, (spec.door === 'px' || spec.door === 'nx' ? d : w) * 0.6), 0.68)
      if (s) extra.push(s)
      return extra
    }
    // Civic, glass, brick and arcade blocks: shopfront podium, upper floors, crown.
    const small = w < 9 && d < 9
    const podH = small ? 3.8 : 4.4
    const floors = spec.floors ?? (style === 'glass' ? (small ? 1 : 3) : small ? 1 : 2)
    const studioCampus = __STUDIO_TITLE__ && spec.title === 'Campus' && spec.door === 'pz'
    const studioCivic = __STUDIO_TITLE__ && (studioCampus || style === 'civic' || ['Conference', 'Trade', 'Mempool', 'Supper Club'].includes(spec.title))
    const facade = campusGlass && studioCivic && (studioCampus || style === 'glass') ? campusGlass : spec.facade ? F[spec.facade] : style === 'glass' ? F.glass : style === 'brick' ? F.brick : style === 'arch' ? F.arch : F.stone
    const bodyH = floors * FLOOR
    if (__STUDIO_TITLE__) {
      if (campusGlass && (studioCampus || ['Conference','Trade','Supper Club','Terminal café'].includes(spec.title)))
        promenadeWings(spec,podH+.25,floors,campusGlass)
      if (!['Grind Market','The Velvet Room'].includes(spec.title)) storefrontShades(spec,podH)
      if (['Conference','Grind Bank','Trade','Mempool','Supper Club'].includes(spec.title)) studioEntryCanopy(spec)
    }
    podiumShell(w, d, podH, x, z)
    fitOut(w,d,x,z,.12,podH-.12,spec.title)
    if (__STUDIO_TITLE__ && spec.title === 'Conference') {
      const r=SUMMIT_RECEPTION.exterior, xx=x+r.x, zz=z+r.z
      stoneBox(r.width,1.05,r.depth,xx,.12,zz,travertine)
      stoneBox(r.width+.06,.10,r.depth+.12,xx,1.17,zz,brassStudio)
      // A real interior backdrop prevents unrelated signs beyond the building
      // showing through the lobby from the other side.
      stoneBox(w-.7,3.1,.13,x,.12,z-d*.33,podiumStudio)
      const label=document.createElement('canvas');label.width=512;label.height=128
      const ctx=label.getContext('2d')!
      ctx.fillStyle='#123f30';ctx.fillRect(0,0,512,128);ctx.font='bold 38px sans-serif';ctx.fillStyle='#f4e9d0';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(SUMMIT_RECEPTION.title,256,64,490)
      const map=new THREE.CanvasTexture(label);map.colorSpace=THREE.SRGBColorSpace
      const plaque=new THREE.Mesh(new THREE.PlaneGeometry(r.width-.18,.48),new THREE.MeshStandardMaterial({map,roughness:.75}))
      plaque.position.set(xx,.79,zz+r.depth/2+.012);plaque.name='summit-reception-plaque';extra.push(plaque)
    }
    for(let f=0;f<floors;f++)fitOut(w,d,x,z,podH+.25+f*FLOOR,FLOOR,spec.title)
    stoneBox(w + 0.36, 0.3, d + 0.36, x, podH - 0.05, z) // cornice over the shopfronts
    const bay = style === 'glass' ? 1.6 : 2.2
    shell(facade, w, d, podH + 0.25, bodyH, x, z, bay, FLOOR)
    if (studioCivic) {
      // A single kit ties the civic skyline together, without touching any door or collider.
      const at = doorFrame(spec)
      const face = spec.door === 'px' || spec.door === 'nx' ? d : w
      const ribs = studioCampus ? [-0.46, -0.23, 0.23, 0.46] : [-0.44, 0.44]
      const mid = podH + 0.25 + bodyH / 2
      for (const f of ribs) {
        push(stoneStudio, at(new THREE.BoxGeometry(studioCampus ? .6 : .31, bodyH + .26, .23), face * f, mid, .08))
        push(brassStudio, at(new THREE.BoxGeometry(.052, bodyH - .34, .029), face * f, mid, .207))
      }
      for (let floor = 0; floor <= floors; floor++) {
        const y = podH + .25 + floor * FLOOR
        stoneBox(w + .34, studioCampus ? .23 : .16, d + .34, x, y - .15, z, stoneStudio)
        push(brassStudio, at(new THREE.BoxGeometry(face + .29, .042, .04), 0, y + .06, .17))
      }
      if (studioCampus) {
        // Tall emerald portal inset and cantilevered sign above the unchanged ground-floor entry.
        push(podiumStudio, at(new THREE.BoxGeometry(4.74, 3.57, .12), 0, 4.54, .15))
        for (const side of [-1, 1]) {
          push(brassStudio, at(new THREE.BoxGeometry(.055, 3.4, .05), side * .83, 4.54, .232))
          push(stoneStudio, at(new THREE.BoxGeometry(.72, 5.84, .35), side * 2.65, 3.13, .14))
          push(stoneStudio, at(new THREE.BoxGeometry(.95, .21, .44), side * 2.65, 6.04, .17))
        }
        const portal = studioPortal(x, z + d / 2 + .29, 0, 1.9, 3.33, .18)
        extra.push(portal)
        push(stoneStudio, at(new THREE.BoxGeometry(5.32, .23, .48), 0, 5.83, .31))
        // Mount the name on the central entrance pediment, not the side wing.
        push(stoneStudio, at(new THREE.BoxGeometry(4.65, 1.21, .21), 0, 6.49, .23))
        const name = sign(spec, 6.49, 4.50, .36)
        if (name) { name.name = 'Campus entrance sign'; extra.push(name) }
      }
    }
    if (style !== 'glass') corners(w, d, podH + 0.25, bodyH, x, z, style === 'brick' ? o.stone : o.stone, 0.36)
    let top = podH + 0.25 + bodyH
    if (style === 'glass') {
      // Bronze fins on the long faces give depth and a vertical rhythm.
      const along = w >= d
      const n = Math.max(2, Math.round((along ? w : d) / 1.6))
      for (let i = 1; i < n; i++) {
        const t = -((along ? w : d) / 2) + (i * (along ? w : d)) / n
        for (const s of [-1, 1]) push(bronze, new THREE.BoxGeometry(along ? 0.08 : 0.42, bodyH, along ? 0.42 : 0.08).translate(x + (along ? t : s * (w / 2 + 0.2)), podH + 0.25 + bodyH / 2, z + (along ? s * (d / 2 + 0.2) : t)))
      }
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) push(led, new THREE.BoxGeometry(0.05, bodyH, 0.05).translate(x + sx * (w / 2 + 0.03), podH + 0.25 + bodyH / 2, z + sz * (d / 2 + 0.03)))
    }
    // Setback crown on the big blocks: a recessed glass attic floor, so the roofline steps.
    if (!small && (style === 'glass' || style === 'civic')) {
      crown(w, d, top, x, z, null, 0.5)
      const sw = w - 3, sd = d - 3
      shell(studioCivic && campusGlass ? campusGlass : F.glass, sw, sd, top + 0.1, 3.0, x, z, 1.6, 3.0)
      fitOut(sw,sd,x,z,top+.1,3,spec.title)
      top += 3.1
      crown(sw, sd, top, x, z, led, 0.6)
      if (studioCampus) extra.push(studioCampusCrown(x, top + .23, z + .55))
      else rooftop(sw, sd, top, x, z, r, 'solar')
    } else {
      crown(w, d, top, x, z, led, style === 'brick' ? 0.8 : 0.7)
      rooftop(w, d, top, x, z, r, (spec.seed ?? 0) % 3 === 0 ? 'garden' : (spec.seed ?? 0) % 3 === 1 ? 'plant' : 'solar')
    }
    entrance(spec, podH)
    const faceW = spec.door === 'px' || spec.door === 'nx' ? d : w
    const s = studioCampus ? null : sign(spec, podH - 0.75, Math.min(3.6, faceW * 0.5))
    if (s) extra.push(s)
    return extra
  }

  return {
    build,
    /** 0 = day, 1 = night. */
    setNight(n: number) {
      for (const e of nightMats) e.m.emissiveIntensity = e.day + (e.night - e.day) * n
      for (const s of signs) s.emissiveIntensity = 0.22 + n * 0.75
    },
    flush(scene: THREE.Scene) {
      for (const [m, chunks] of bag) for (const [key,list] of chunks) {
        const merged = mergeGeometries(list.map((g) => {
          for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k)
          if (!g.getAttribute('uv')) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.getAttribute('position').count * 2), 2))
          return g
        }), false)
        if (!merged) continue
        merged.computeBoundingSphere()
        const mesh = new THREE.Mesh(merged, m)
        const lit = m === ledWarm || m === ledMint || m.transparent
        mesh.castShadow = !lit
        mesh.receiveShadow = !lit
        if (m.transparent) { mesh.renderOrder = 2; mesh.userData.ghost=true; mesh.raycast=()=>undefined }
        mesh.name = 'architecture'
        if(key)mesh.userData.architectureRegion=key
        scene.add(mesh)
      }
      bag.clear()
    },
  }
}
