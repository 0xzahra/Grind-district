import assert from 'node:assert/strict'
import * as THREE from 'three'
import { fitWorkstationTech, workstationParts } from '../src/studioWorkstationTech.ts'

const desks = [[-5.6,-3.4],[-2.2,-.9],[4.6,4.4]] as const
const parts = workstationParts(desks)
assert.equal(parts.filter(p=>p.finish==='key').length, desks.length*56)
for (const [x,z] of desks) {
  const local = workstationParts([[x,z]])
  assert.ok(local.every(p=>Math.abs(p.x-x)+p.w/2 <= 1 && Math.abs(p.z-z)+p.d/2 <= .45))
  assert.ok(local.every(p=>p.y-p.h/2 >= .749))
  assert.ok(local.some(p=>p.finish==='light'))
}
const group = new THREE.Group()
fitWorkstationTech(group, desks)
assert.equal(group.children.length, 4)
assert.ok(group.children.every(m=>m instanceof THREE.InstancedMesh))
assert.equal(group.children.reduce((n,m)=>n+(m as THREE.InstancedMesh).count,0),parts.length)
assert.equal(workstationParts([]).length, 0)
const empty = new THREE.Group(); fitWorkstationTech(empty, []); assert.equal(empty.children.length,0)
console.log('Studio workstation technology: bounded parts and four batched draws passed')
