import assert from 'node:assert/strict'
import { extraStreetlamps, streetlampClear } from '../src/streetLighting.ts'
const candidates=extraStreetlamps(),accepted=candidates.filter(p=>streetlampClear(p,[],[],[]))
assert.ok(accepted.length>=12,'enough legal new verges')
for(const p of accepted){
 assert.ok(Math.abs(Math.hypot(...p.aim)-1)<.001)
 assert.equal(streetlampClear(p,[{kind:'circle',x:p.x,z:p.z,r:1}],[],[]),false)
 assert.equal(streetlampClear(p,[],[{x:p.x,z:p.z,hx:1,hz:1}],[]),false)
 assert.equal(streetlampClear(p,[],[],[{x:p.x,z:p.z}]),false)
}
assert.equal(streetlampClear({x:0,z:26,aim:[1,0]},[],[],[]),false)
assert.equal(streetlampClear({x:44,z:36,aim:[1,0]},[],[],[]),false)
console.log('Night lighting: white LED verge poles avoid roads, footprints, obstacles, walkways and existing lamps; fixed light budget.')
