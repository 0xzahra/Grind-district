import assert from 'node:assert/strict'
import {deviceSpeechMouth} from '../src/deviceSpeechMouth.ts'
const c=deviceSpeechMouth('Mom ate now.',1)
assert.equal(c.value(100),0)
c.start(1000)
c.boundary(0,1000)
assert(c.value(1035)<.12) // lip closure approximate m
assert(c.value(1105)>.5) // open vowel 
c.pause(1110);assert.equal(c.value(1220),0)
c.resume(1310);assert(c.value(1315)>.5)
c.boundary(4,1400);assert(c.value(1435)>.5)
assert.equal(c.value(1800),0)
c.end();assert.equal(c.value(1500),0)
const fallback=deviceSpeechMouth('Oh yes.',.94);fallback.start(0);assert(fallback.value(30)>0);assert.equal(fallback.value(5000),0)
console.log('PASS word-boundary mouth cues, mute/pause, resume, finish and no-boundary fallback')
