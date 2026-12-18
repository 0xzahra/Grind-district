import assert from 'node:assert/strict'
import {sampledChange,liquidationAt,liquidationBands,riskBook} from '../src/chartContextData.ts'
const tape=[{t:0,price:12,milliUnits:3},{t:150,price:10,milliUnits:1000},{t:3500,price:11,milliUnits:2000},{t:3601,price:222,milliUnits:2000}]
const result=sampledChange(tape,3600,1)!
assert.ok(Math.abs(result.percent-10)<1e-10);assert.equal(result.samples,2);assert.equal(result.volume,3)
assert.equal(sampledChange(tape,10000,1),null)
for(const rate of [.005,.02]){
 for(const p of riskBook){const mark=liquidationAt(p,rate);const eq=p.entry*p.units/p.leverage+(p.side==='long'?1:-1)*p.units*(mark-p.entry)
 assert.ok(Math.abs(eq-rate*mark*p.units)<1e-9)}
 const bands=liquidationBands(rate);assert.equal(bands.reduce((a,b)=>a+b.count,0),riskBook.length)
 assert.equal(bands.reduce((a,b)=>a+b.units,0),riskBook.reduce((a,b)=>a+b.units,0))
}
assert.notDeepEqual(liquidationBands(.005),liquidationBands(.02))
console.log('PASS heat-map cutoffs, sample volumes, isolated-margin equity boundaries and position bins.')
