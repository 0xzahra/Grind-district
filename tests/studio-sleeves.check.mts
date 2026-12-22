import assert from 'node:assert/strict'
import {recolour,hexLin,sleeveCoverage,type Colours} from '../src/skinPaint.ts'
const tris=new Float32Array([0,0,1,1,0,1,0,1,1])
const sleeve=sleeveCoverage(tris,4,4)
assert.equal(sleeve[0],255);assert.equal(sleeve[15],0)
const base=new Uint8ClampedArray(4*4*4).fill(100),mask=new Uint8ClampedArray(base.length)
for(let i=0;i<16;i++){mask[i*4]=120;mask[i*4+1]=255}
mask[0]=40 // a skin texel on the sleeve UVs may never be recoloured as cloth
const target=[null,hexLin(0x996a46),null,hexLin(0x174838),null,null]
const colours:Colours={target,mean:Array.from({length:6},()=>[.13,.13,.13]),luma:Array(6).fill(.13),keep:Array(6).fill(1)}
const plain=new Uint8ClampedArray(base),studio=new Uint8ClampedArray(base)
recolour(plain,mask,4,4,colours)
recolour(studio,mask,4,4,{...colours,studioSleeves:tris})
assert.deepEqual(studio.slice(0,4),plain.slice(0,4))
assert(studio[4]!>plain[4]!+25)
assert.deepEqual(studio.slice(60,64),plain.slice(60,64))
console.log('PASS arm-UV sleeve paint affects top fabric only; skin and unrelated cloth stay unchanged')
