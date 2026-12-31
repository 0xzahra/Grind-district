import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { schedule } from './events.ts'
import type { HallCtx } from './halls.ts'
import { SUMMIT_RECEPTION } from './summitPlan.ts'

/** Fit a short title into two lines without cutting words unless one word is too wide. */
export function terminalLines(title: string, measure: (s: string) => number, width: number): string[] {
  if (!title || width <= 0) return []
  const words = title.trim().split(/\s+/)
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const next = line ? line + ' ' + word : word
    if (line && measure(next) > width) { lines.push(line); line = word }
    else line = next
  }
  if (line) lines.push(line)
  const fit = (s: string, suffix = '') => {
    if (measure(s + suffix) <= width) return s + suffix
    let chars = Array.from(s)
    while (chars.length && measure(chars.join('') + '…') > width) chars.pop()
    return chars.length ? chars.join('') + '…' : ''
  }
  if (lines.length > 2) {
    let last = lines[1]!
    while (last.includes(' ') && measure(last + '…') > width) last = last.slice(0, last.lastIndexOf(' '))
    return [fit(lines[0]!), fit(last, '…')]
  }
  return lines.map(s => fit(s))
}

/** The desk terminal mirrors the existing in-game event programme, never a payment or ticket claim. */
export function paintSummitTerminal(g: CanvasRenderingContext2D, now = new Date()): void {
  const event = schedule(now, 5)[0]
  g.fillStyle = '#102c24'; g.fillRect(0, 0, 512, 320)
  g.fillStyle = '#cfb17a'; g.fillRect(24, 66, 464, 2)
  g.textAlign = 'left'; g.textBaseline = 'alphabetic'
  g.fillStyle = '#f7efdc'; g.font = '600 28px system-ui'
  g.fillText('Summit events', 24, 46)
  if (event) {
    g.fillStyle = '#cfb17a'; g.font = '600 20px system-ui'
    g.fillText(event.label + ' · ' + event.kind + (event.open ? ' · Open' : ''), 24, 102, 464)
    g.fillStyle = '#f7efdc'; g.font = '500 24px system-ui'
    terminalLines(event.title, s => g.measureText(s).width, 464)
      .forEach((s, i) => g.fillText(s, 24, 142 + i * 31))
  }
  g.fillStyle = '#275344'; g.fillRect(24, 234, 464, 58)
  g.fillStyle = '#f7efdc'; g.font = '600 22px system-ui'
  g.fillText('Open events at the desk', 40, 271, 430)
}

/** Mount within the existing counter footprint; the existing desk interaction opens the real events panel. */
export function fitSummitTerminal(c: HallCtx): void {
  const r = SUMMIT_RECEPTION.room
  const terminal = new THREE.Group()
  terminal.name = 'Summit registration terminal'
  terminal.position.set(r.x + .95, 1.15, r.z - .08)
  c.group.add(terminal)
  const shell = new THREE.MeshStandardMaterial({ color: 0x193a30, roughness: .55, metalness: .18 })
  const metal = new THREE.MeshStandardMaterial({ color: 0xbda16e, roughness: .46, metalness: .48 })
  const rubber = new THREE.MeshStandardMaterial({ color: 0x202b27, roughness: .92 })
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, parent: THREE.Group, x: number, y: number, z: number) => {
    const mesh = new THREE.Mesh(geo, mat)
    mesh.position.set(x, y, z)
    mesh.receiveShadow = true
    parent.add(mesh)
    return mesh
  }
  add(new RoundedBoxGeometry(.46, .025, .29, 2, .012), rubber, terminal, 0, .0125, 0)
  add(new RoundedBoxGeometry(.42, .024, .26, 2, .011), metal, terminal, 0, .037, 0)
  add(new THREE.CylinderGeometry(.033, .045, .22, 12), metal, terminal, 0, .15, .025)
  const display = new THREE.Group()
  display.position.set(0, .31, 0)
  display.rotation.order = 'YXZ'
  display.rotation.y = Math.PI
  display.rotation.x = -.24
  terminal.add(display)
  add(new RoundedBoxGeometry(.64, .42, .045, 3, .018), shell, display, 0, 0, 0)
  const tex = c.canvasTex(512, 320, g => paintSummitTerminal(g))
  const glass = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })
  add(new THREE.PlaneGeometry(.593, .371), glass, display, 0, 0, .024)
  const led = new THREE.MeshBasicMaterial({ color: 0x62dd9e })
  add(new THREE.SphereGeometry(.006, 8, 6), led, display, .30, -.194, .023)
  let elapsed = 0
  c.onTick(dt => {
    elapsed += dt
    if (elapsed < 60) return
    elapsed = 0
    const g = (tex.image as HTMLCanvasElement).getContext('2d')
    if (g) { paintSummitTerminal(g); tex.needsUpdate = true }
  })
}
