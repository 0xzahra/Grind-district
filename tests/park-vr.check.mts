import assert from 'node:assert/strict'
import { VR_GATES,VR_LANES,VR_SECONDS,vrGateLane,vrCollected,vrNextLane } from '../src/parkVrModel.ts'
for(const theme of ['orbit','reef'] as const){const seq=Array.from({length:VR_GATES},(_,i)=>vrGateLane(theme,i));assert.equal(seq.length,12);assert.ok(seq.every(v=>v>=0&&v<=2));assert.equal(new Set(seq).size,3);for(const lane of seq){assert.equal(vrCollected(VR_LANES[lane]!,lane),true);assert.equal(vrCollected(VR_LANES[lane]!+1.1,lane),false)}}
assert.equal(vrNextLane(0,-1),0);assert.equal(vrNextLane(2,1),2);assert.equal(vrNextLane(1,-1),0);assert.equal(vrNextLane(1,1),2);assert.equal(VR_SECONDS,42);console.log('park VR: gate count, scoring, steering boundaries and finite duration passed')
