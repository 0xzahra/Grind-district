// Street dress for the Builders Hub: a simple Influencer Row tribute (plaque, softboxes, a mic and a
// decorative bounty board) in the city's black / cream / gold palette. The shell, footprint and collisions
// stay the same, and walking up still opens the Hub. The real Influencer Row at (48, 0) is unchanged.
import * as THREE from 'three'
import { lang, t } from './i18n.ts'

const BLACK = 0x14110e
const GOLD = 0xc9a25e
const CREAM = 0xf2ece0
const SOFT = 0xfff6e8

function liveTexture(width: number, height: number, draw: (g: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const g = canvas.getContext('2d')
  if (!g) throw new Error('Could not paint the tribute sign.')
  const paint = () => {
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.direction = lang() === 'ar' || lang() === 'he' ? 'rtl' : 'ltr'
    draw(g)
    tex.needsUpdate = true
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  paint()
  window.addEventListener('gd:lang', paint)
  return tex
}

function mat(color: number, extras: ConstructorParameters<typeof THREE.MeshStandardMaterial>[0] = {}): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.15, ...extras })
}

function ghost(mesh: THREE.Object3D): THREE.Object3D {
  mesh.userData.ghost = true
  mesh.castShadow = true
  mesh.receiveShadow = true
  return mesh
}

/** Softbox on a three-leg stand, matching the studio inside Influencer Row. */
function softbox(group: THREE.Group, x: number, z: number, yaw: number): void {
  const stand = mat(0x1a1c1f, { roughness: 0.4, metalness: 0.6 })
  const h = 1.95
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI * 2 + 0.5
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, h * 0.8, 6), stand)
    leg.position.set(x + Math.sin(a) * 0.19, h * 0.36, z + Math.cos(a) * 0.19)
    leg.rotation.set(Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5)
    group.add(ghost(leg))
  }
  const col = new THREE.Mesh(new THREE.BoxGeometry(0.035, h * 0.34, 0.035), stand)
  col.position.set(x, h * 0.66, z)
  group.add(ghost(col))
  const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.62, 0.36, 4, 1, true).rotateY(Math.PI / 4).rotateX(Math.PI / 2), stand)
  housing.material.side = THREE.DoubleSide
  housing.position.set(x + Math.sin(yaw) * 0.12, 2.28, z + Math.cos(yaw) * 0.12)
  housing.rotation.y = yaw
  group.add(ghost(housing))
  const face = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.86, 0.03), mat(SOFT, { emissive: SOFT, emissiveIntensity: 0.55, roughness: 0.6, metalness: 0 }))
  face.position.set(x + Math.sin(yaw) * 0.32, 2.28, z + Math.cos(yaw) * 0.32)
  face.rotation.y = yaw
  group.add(ghost(face))
}

/** A stand mic: black pole, gold clip, cream capsule. */
function micStand(group: THREE.Group, x: number, z: number): void {
  const black = mat(0x1a1c1f, { roughness: 0.35, metalness: 0.55 })
  const gold = mat(GOLD, { roughness: 0.35, metalness: 0.8 })
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.05, 16), black)
  base.position.set(x, 0.03, z)
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.35, 8), black)
  pole.position.set(x, 0.72, z)
  const clip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.07), gold)
  clip.position.set(x, 1.4, z + 0.04)
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), mat(CREAM, { roughness: 0.7, metalness: 0.1 }))
  head.position.set(x, 1.48, z + 0.08)
  const grill = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), gold)
  grill.position.set(x, 1.5, z + 0.11)
  for (const m of [base, pole, clip, head, grill]) group.add(ghost(m))
}

function plaqueFace(): THREE.CanvasTexture {
  return liveTexture(1024, 384, (g) => {
    g.fillStyle = '#14110e'
    g.fillRect(0, 0, 1024, 384)
    g.strokeStyle = '#c9a25e'
    g.lineWidth = 16
    g.strokeRect(12, 12, 1000, 360)
    g.strokeStyle = '#f2ece0'
    g.lineWidth = 2
    g.strokeRect(28, 28, 968, 328)
    g.fillStyle = '#f3e3c3'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = '700 92px -apple-system, BlinkMacSystemFont, "Inter Variable", Inter, sans-serif'
    g.fillText(t('Influencer Row'), 512, 150)
    g.font = '600 48px -apple-system, BlinkMacSystemFont, "Inter Variable", Inter, sans-serif'
    g.fillStyle = '#c9a25e'
    g.fillText(t('In tribute'), 512, 250)
  })
}

function boardFace(): THREE.CanvasTexture {
  return liveTexture(512, 768, (g) => {
    g.fillStyle = '#f2ece0'
    g.fillRect(0, 0, 512, 768)
    g.fillStyle = '#14110e'
    g.fillRect(0, 0, 512, 110)
    g.strokeStyle = '#c9a25e'
    g.lineWidth = 14
    g.strokeRect(7, 7, 498, 754)
    g.fillStyle = '#f3e3c3'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = '700 42px -apple-system, BlinkMacSystemFont, "Inter Variable", Inter, sans-serif'
    g.fillText(t('Bounty board'), 256, 58)
    // Abstract post cards — no extra copy, just the board's look.
    const cards = [150, 310, 470, 630]
    for (const y of cards) {
      g.fillStyle = '#ffffff'
      g.fillRect(36, y, 440, 132)
      g.strokeStyle = '#d9c6a0'
      g.lineWidth = 2
      g.strokeRect(36, y, 440, 132)
      g.fillStyle = '#c9a25e'
      g.fillRect(36, y, 8, 132)
      g.fillStyle = '#1b1814'
      g.fillRect(64, y + 28, 260, 14)
      g.fillStyle = '#8a7d6a'
      g.fillRect(64, y + 58, 360, 10)
      g.fillRect(64, y + 80, 300, 10)
    }
  })
}

/** Props only: does not add obstacles or change the building footprint. */
export function dressInfluencerRowTribute(spec: { x: number; z: number; w: number; d: number }): THREE.Group {
  const group = new THREE.Group()
  group.name = 'row-tribute'
  const { x, z, w } = spec
  const east = x + w / 2
  const yaw = Math.PI / 2 // face +x, the door side
  const black = mat(BLACK, { roughness: 0.6, metalness: 0.2 })
  const gold = mat(GOLD, { roughness: 0.4, metalness: 0.7 })

  // Plaque on the east glass, just south of the door.
  const plaqueMap = plaqueFace()
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.62, 0.05), [black, black, black, black, new THREE.MeshStandardMaterial({ map: plaqueMap, emissiveMap: plaqueMap, emissive: 0xffffff, emissiveIntensity: 0.2, roughness: 0.55, metalness: 0.15 }), black])
  plaque.position.set(east + 0.08, 2.15, z - 2.85)
  plaque.rotation.y = yaw
  const plaqueLip = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.7, 0.03), gold)
  plaqueLip.position.set(east + 0.05, 2.15, z - 2.85)
  plaqueLip.rotation.y = yaw
  group.add(ghost(plaqueLip), ghost(plaque))

  // Decorative bounty board on the east glass, north of the door.
  const boardMap = boardFace()
  const board = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.7, 0.05), [black, black, black, black, new THREE.MeshStandardMaterial({ map: boardMap, roughness: 0.7, metalness: 0.05 }), black])
  board.position.set(east + 0.08, 1.55, z + 3.05)
  board.rotation.y = yaw
  const boardFrame = new THREE.Mesh(new THREE.BoxGeometry(1.24, 1.8, 0.03), gold)
  boardFrame.position.set(east + 0.05, 1.55, z + 3.05)
  boardFrame.rotation.y = yaw
  group.add(ghost(boardFrame), ghost(board))

  // Softboxes and a mic on the forecourt, clear of the door path. Diffusers face the street (east),
  // angled a little toward the door.
  softbox(group, east + 1.15, z - 4.15, Math.PI / 2 - 0.35)
  softbox(group, east + 1.15, z + 4.15, Math.PI / 2 + 0.35)
  micStand(group, east + 1.05, z - 1.55)
  return group
}

