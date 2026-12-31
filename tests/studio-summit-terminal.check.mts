import assert from 'node:assert/strict'
import * as THREE from 'three'
import { fitSummitTerminal, paintSummitTerminal, terminalLines } from '../src/studioSummitTerminal.ts'
import { SUMMIT_RECEPTION } from '../src/summitPlan.ts'
import { schedule } from '../src/events.ts'

assert.deepEqual(terminalLines('One two three four', s=>s.length, 9), ['One two','three…'])
assert.deepEqual(terminalLines('longword', s=>s.length, 4), ['lon…'])
assert.deepEqual(terminalLines('hello', s=>s.length, 0), [])
assert.deepEqual(terminalLines('short title', s=>s.length, 20), ['short title'])
const printed: string[] = []
const g = {
  fillRect() {}, fillText(s: string) { printed.push(s) },
  measureText(s: string) { return { width: s.length * 12 } },
} as unknown as CanvasRenderingContext2D
const day = new Date(2026, 11, 31, 18, 0)
paintSummitTerminal(g, day)
assert.ok(printed.includes('Summit events'))
assert.ok(printed.some(s=>s.includes(schedule(day,5)[0]!.kind)))
assert.ok(printed.includes('Open events at the desk'))
assert.ok(!printed.some(s=>/paid|payment|ticket issued/i.test(s)))

const group = new THREE.Group()
let tick: ((dt: number)=>void) | undefined
const canvas = { getContext: ()=>g }
const texture = new THREE.CanvasTexture(canvas as unknown as HTMLCanvasElement)
fitSummitTerminal({
  group, canvasTex: (_w: number, _h: number, draw: (ctx: CanvasRenderingContext2D)=>void) => { draw(g); return texture },
  onTick: (fn: (dt: number)=>void) => { tick = fn },
} as never)
const terminal = group.getObjectByName('Summit registration terminal')!
assert.ok(terminal)
assert.equal(terminal.position.y, 1.15)
assert.ok(Math.abs(terminal.position.x - SUMMIT_RECEPTION.room.x) < SUMMIT_RECEPTION.room.width / 2)
assert.ok(terminal.children.length >= 4)
const before = texture.version
tick!(59); assert.equal(texture.version, before)
tick!(1); assert.ok(texture.version > before)
console.log('Studio Summit terminal: event text, fit, desk mounting and refresh passed')
