import assert from 'node:assert/strict'
import * as T from 'three'
import { paintedHorse, canopyCrown, wheelCabin, wheelLattice, habitatFurnishings, poseSafariGait } from '../src/studioParkCraft.ts'

const pieces = [paintedHorse(false),paintedHorse(true),canopyCrown(),wheelCabin(0x195142),wheelLattice(13,16),habitatFurnishings()]
for(const mesh of pieces){
  assert.equal(mesh.children.length,0,mesh.name+' is not batched')
  assert.equal(mesh.geometry.groups.length,0)
  const pos=mesh.geometry.getAttribute('position'), col=mesh.geometry.getAttribute('color')
  assert.equal(pos.count,col.count)
  assert.ok(pos.count/3 < 40000, mesh.name+' triangle budget')
  for(const a of Object.values(mesh.geometry.attributes))assert.ok(Array.from(a.array).every(Number.isFinite))
  mesh.geometry.computeBoundingBox()
  assert.ok(!mesh.geometry.boundingBox!.isEmpty())
}
const roof=pieces[2]!.geometry.boundingBox!, cabin=pieces[3]!.geometry.boundingBox!
assert.ok(roof.max.y>=7 && roof.max.x<7.2)
assert.ok(cabin.min.y>=-2.31 && cabin.max.y<.08,'contact height must match ride boarding path')
const legs=[0,1,2,3].map((i)=>{const p=new T.Object3D();p.userData.front=i<2;p.userData.knee=new T.Object3D();return p})
for(let t=0;t<5;t+=1/30)poseSafariGait(legs,t*3.5,.9,'browse',1/30)
assert.ok(Math.abs(legs[0]!.rotation.x-legs[2]!.rotation.x)>.01,'feet move out of phase')
for(let i=0;i<60;i++)poseSafariGait(legs,5*3.5,0,'browse',1/30)
assert.ok(legs.every(l=>Math.abs(l.rotation.x)<.001 && Math.abs(l.userData.knee.rotation.x)<.001),'resting joints return to neutral')
console.log('Studio park geometry and motion:',pieces.map(p=>[p.name,p.geometry.getAttribute('position').count/3]))
