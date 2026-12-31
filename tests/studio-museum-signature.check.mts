import assert from 'node:assert/strict'
import * as THREE from 'three'
import { museumLantern, museumReception } from '../src/studioMuseumSignature.ts'
const scene=new THREE.Group()
const lantern=museumLantern(scene,1,4,2,.9),desk=museumReception(scene,-3,.71,3)
assert.equal(lantern.name,'Tidal Fold · suspended glass sculpture')
assert.equal(desk.name,'Museum welcome counter')
for(const item of [lantern,desk]){
 const box=new THREE.Box3().setFromObject(item)
 assert.ok(!box.isEmpty())
 for(const v of [...box.min.toArray(),...box.max.toArray()])assert.ok(Number.isFinite(v))
}
assert.ok(new THREE.Box3().setFromObject(lantern).min.y>3)
console.log('PASS museum suspended artwork and curved reception geometry')
