import assert from 'node:assert/strict'
import {gazeTarget,easeGaze} from '../src/studioGaze.ts'
assert.equal(gazeTarget(NaN,0),0)
assert.equal(gazeTarget(0,0),0)
assert(gazeTarget(Math.PI-.01,-Math.PI+.01)<0,'wrap across the short arc')
assert(Math.abs(gazeTarget(Math.PI,0))<=.42)
let a=0
for(let i=0;i<60;i++)a=easeGaze(a,.42,1/60)
assert(a>.419&&a<=.42)
for(let i=0;i<90;i++)a=easeGaze(a,0,1/60)
assert(a<.001)
assert.equal(easeGaze(0,1,-1),0)
console.log('PASS bounded, smooth, short-arc head turns and idle return')
