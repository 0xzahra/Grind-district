import assert from 'node:assert/strict'
import { studioSpeechMotion } from '../src/studioSpeechMotion.ts'
const m=studioSpeechMotion(),step=1/60
let s=m.update(step,true,1)
assert(s.visible&&s.height>.12&&s.height<.74)
for(let i=0;i<30;i++)s=m.update(step,true,.8)
const mid=s
assert(mid.phrase>.6&&mid.height>.48)
for(let i=0;i<6;i++)s=m.update(step,true,0)
assert(s.phrase>.3&&s.height<mid.height)
for(let i=0;i<90;i++)s=m.update(step,true,0)
assert(!s.visible&&s.phrase<.04)
for(let i=0;i<20;i++)s=m.update(step,true,.9)
assert(s.visible&&s.phrase>.5)
s=m.update(step,false,1); assert(!s.visible)
for(let i=0;i<90;i++)s=m.update(step,false,1)
assert(!s.visible&&s.phrase<.01)
s=m.update(NaN,true,NaN); assert(Number.isFinite(s.height)&&Number.isFinite(s.phrase))
console.log('PASS Studio speech motion: smooth envelope attack/release, phrase pause, resumed speech and silent stop.')
