import assert from 'node:assert/strict'
import {sampledChange,liquidationAt,liquidationBands,riskBook} from '../src/chartContextData.ts'
import {chartPairs,classroomTape,replayEnd} from '../src/chartLabData.ts'
const trades=[{t:1000,price:100,milliUnits:100},{t:1600,price:105,milliUnits:400},{t:1900,price:99,milliUnits:500}]
assert.deepEqual(sampledChange(trades,1600,1),{percent:100*(105/100-1),volume:.5,samples:2})
assert.equal(sampledChange(trades,999,1),null)
assert.equal(sampledChange(trades,1600,0),null)
for(const p of chartPairs)for(const h of [1,4,24]){
 const data=classroomTape(p,false).trades
 const result=sampledChange(data,replayEnd-3600,h)
 assert.ok(result&&Number.isFinite(result.percent)&&result.volume>0&&result.samples>0)
 const limited=data.filter(t=>t.t<=replayEnd-3600)
 assert.deepEqual(result,sampledChange(limited,replayEnd-3600,h))
}
for(const rate of [.005,.02]){
 const bands=liquidationBands(rate)
 assert.equal(bands.reduce((n,b)=>n+b.count,0),riskBook.length)
 assert.equal(bands.reduce((n,b)=>n+b.units,0),riskBook.reduce((n,p)=>n+p.units,0))
 for(const p of riskBook){const m=liquidationAt(p,rate),sign=p.side==='long'?1:-1;assert.ok(Math.abs(p.entry/p.leverage+sign*(m-p.entry)-rate*m)<1e-9)}
}
assert.throws(()=>liquidationAt(riskBook[0],1),/invalid/i)
console.log('Chart evidence: bounded synthetic clock, no future trades, modeled margin equality and all six positions preserved')
