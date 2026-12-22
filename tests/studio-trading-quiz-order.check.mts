import assert from 'node:assert/strict'
import {filmFor} from '../src/studio.ts'
const matches:Record<string,RegExp[]> = {
 tradeFoundations:[/100\.47/,/stop-limit/,/index/,/mean reversion/],
 tradeCandles:[/wicks/,/hanging man/,/102.*99/,/failures/],
 tradeLabRisk:[/four units/,/seven wins/i,/same driver/,/future price/],
 tradeAdvancedPatterns:[/single zigzag/,/scale/,/neckline/,/wick to 98/],
 tradeSmcStructure:[/daily swing/,/108.*106/,/right-hand bar/,/time zone/],
 tradeSmcZones:[/102 to 105/,/discount half/,/skip it/,/94 contradicts/],
}
for(const [id,patterns] of Object.entries(matches)){
 const f=filmFor(id)!
 assert.equal(f.anchors.length,f.checks.length)
 assert.equal(new Set(f.anchors).size,f.anchors.length)
 patterns.forEach((pattern,q)=>{
  assert(f.beats[f.anchors[q]!],id+' missing quiz anchor '+q)
  assert.match(f.beats[f.anchors[q]!]!.text,pattern,id+' quiz '+q+' needs a matching preceding lesson')
 })
}
console.log('PASS 24 Trading Academy question anchors follow the relevant authored explanation, grading order preserved')
