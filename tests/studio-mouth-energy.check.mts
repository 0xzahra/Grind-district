import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { mouthEnergy } from '../src/mouthEnergy.ts'
const track='0f80'
assert.equal(mouthEnergy(undefined,0),null)
assert.equal(mouthEnergy(track,0),0)
assert.equal(mouthEnergy(track,.025),.5)
assert.equal(mouthEnergy(track,.05),1)
assert.equal(mouthEnergy(track,1),0)
assert.equal(mouthEnergy(track,NaN),0)
const tracks=JSON.parse(readFileSync('public/assets/voice/zahra-mouth.json','utf8'))
assert(Object.values(tracks).every(t=>typeof t==='string'&&/^[0-9a-f]+$/.test(t)))
const sample=tracks['8d573e36'];assert(sample.length>=300&&sample.includes('0')&&sample.includes('f'))
assert(mouthEnergy(sample,sample.indexOf('f')/20)===1)
console.log('PASS recorded mouth energy: media-time interpolation, silence, invalid time, authored order-book recording.')
