import assert from 'node:assert/strict'
import * as T from 'three'
import { createCanvas } from '@napi-rs/canvas'
import { giraffe, elephant } from '../src/animals.ts'
import { HABITAT_SHELTERS, habitatFurnishings } from '../src/studioParkCraft.ts'
;(globalThis as unknown as {document:unknown}).document={createElement:(tag:string)=>{assert.equal(tag,'canvas');return createCanvas(256,256)}}
for(const [species,animal] of [[0,giraffe()],[1,elephant()]] as const){
  const roof=HABITAT_SHELTERS[species]!.roofY-.105
  let tallest=0
  for(const pitch of [-.10,0,.12,.20])for(const yaw of [-.35,0,.35])for(const tilt of [-.012,.012]){
    if(animal.neck){animal.neck.rotation.x=pitch;animal.neck.rotation.y=yaw}
    animal.g.rotation.z=tilt
    const height=new T.Box3().setFromObject(animal.g).max.y
    tallest=Math.max(tallest,height)
    assert.ok(roof-height>=.30,'Roof clearance must remain above the animated animal')
  }
  console.log('PASS',species===0?'giraffe':'elephant','max animated height',tallest.toFixed(2),'roof underside',roof.toFixed(2))
}
const mesh=habitatFurnishings()
assert.ok(mesh.geometry.getAttribute('position').count>0)
assert.ok(new T.Box3().setFromObject(mesh).max.y>=HABITAT_SHELTERS[0].roofY+.2)
console.log('PASS taller species-specific shelter geometry')
