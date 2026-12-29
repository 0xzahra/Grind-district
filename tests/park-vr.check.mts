import assert from 'node:assert/strict'
import { VR_GATES,VR_LANES,VR_SECONDS,vrGateLane,vrCollected,vrNextLane } from '../src/parkVrModel.ts'
for(const theme of ['orbit','reef'] as const){const seq=Array.from({length:VR_GATES},(_,i)=>vrGateLane(theme,i));assert.equal(seq.length,12);assert.ok(seq.every(v=>v>=0&&v<=2));assert.equal(new Set(seq).size,3);for(const lane of seq){assert.equal(vrCollected(VR_LANES[lane]!,lane),true);assert.equal(vrCollected(VR_LANES[lane]!+1.1,lane),false)}}
assert.equal(vrNextLane(0,-1),0);assert.equal(vrNextLane(2,1),2);assert.equal(vrNextLane(1,-1),0);assert.equal(vrNextLane(1,1),2);assert.equal(VR_SECONDS,42);console.log('park VR: gate count, scoring, steering boundaries and finite duration passed')

import { vrRunResult } from '../src/parkVrModel.ts'
for (const theme of ['orbit','reef'] as const) {
  const first = Array.from({length:VR_GATES},(_,i)=>vrGateLane(theme,i,0))
  const second = Array.from({length:VR_GATES},(_,i)=>vrGateLane(theme,i,1))
  assert.notDeepEqual(first,second)
  for(let run=0;run<24;run++) assert.ok(Array.from({length:VR_GATES},(_,i)=>vrGateLane(theme,i,run)).every(n=>n>=0&&n<=2))
}
assert.deepEqual(vrRunResult(12,12),{gates:12,streak:12,medal:'Perfect'})
assert.equal(vrRunResult(9,4).medal,'Gold')
assert.equal(vrRunResult(6,3).medal,'Silver')
assert.deepEqual(vrRunResult(3,99),{gates:3,streak:3,medal:'Explorer'})

import { VR_PAVILION, VR_FLOOR, vrGroundHeight } from '../src/parkVrModel.ts'
import { streetHeight } from '../src/galleryPlan.ts'
const p=VR_PAVILION,f=VR_FLOOR
assert.equal(streetHeight(p.x,p.z),f.top+.005)
assert.equal(streetHeight(p.x,p.z+p.d/2+.1),f.plinth+.005)
assert.equal(streetHeight(p.x,p.z+p.d/2+2),f.approach+.005)
assert.equal(vrGroundHeight(p.x+p.w/2+1,p.z),null)
assert.equal(streetHeight(0,8),.04)
console.log('Grind Immersion grounding: floor, plinth, approach and outside support agree with meshes')

// Check actual animated animal bounds against species-specific shelter roof heights.
await import("./zoo-clearance.check.mts")
