import assert from 'node:assert/strict'
import { chartPairs,classroomTape,chartCandles,replayEnd } from '../src/chartLabData.ts'
import { periodStart,rangePresets,sliceView,describeCandle,patternAt } from '../src/chartViewport.ts'
import { addLiquidity, sampleSwap, removeQuote } from '../src/liquidityLab.ts'
const sample=classroomTape(chartPairs[0]), obs=[...sample.archive,...sample.trades]
assert.ok(obs.every((o,i)=>!i||o.t>obs[i-1].t))
for(const [label,interval] of rangePresets){
 const since=periodStart(label,replayEnd)
 assert.ok(since<replayEnd)
 const bars=chartCandles(obs,interval,replayEnd).filter(b=>b.end>since)
 assert.ok(bars.length>=6,label+': full time window')
 assert.ok(bars[0].start<=since+interval*60)
 assert.ok(bars.at(-1)!.end>=replayEnd)
 if(label==='YTD'){assert.equal(bars.length,50);assert.ok(bars.every(b=>new Date(b.start*1000).getUTCDay()===1))}
 const last=sliceView(bars,8,0),back=sliceView(bars,8,6),huge=sliceView(bars,13,1000)
 assert.ok(back.rows[0].start<=last.rows[0].start);assert.equal(huge.rows[0].start,bars[0].start)
}
const sec=(d:string)=>Date.parse(d)/1000
assert.equal(periodStart('1mo',sec('2024-03-31T13:22:00Z')),sec('2024-02-29T13:22:00Z'))
assert.equal(periodStart('1mo',sec('2026-03-31T13:22:00Z')),sec('2026-02-28T13:22:00Z'))
assert.notEqual(periodStart('1mo',replayEnd),periodStart('4w',replayEnd))
const bars=chartCandles(obs,1440,replayEnd)
assert.ok(bars.some((_,i)=>patternAt(bars,i)?.label.startsWith('Range break')))
assert.ok(bars.some(b=>describeCandle(b).label==='Doji'))
assert.equal(patternAt([{...bars[0],complete:false}],0),null)
for (const size of [5,20,50]) {
 const open=addLiquidity(size), flat=removeQuote(open)
 assert.equal(flat.ilPct,0);assert.equal(flat.netVsHold,0);assert.equal(flat.units,size)
 const bought=sampleSwap(open,'buy'),sold=sampleSwap(open,'sell')
 assert.ok(bought.units<open.units && bought.dollars>open.dollars);assert.ok(sold.units>open.units&&sold.dollars<open.dollars)
 for(const p of [bought,sold,sampleSwap(bought,'sell')]){
  const q=removeQuote(p)
  assert.ok(p.units*p.dollars>open.units*open.dollars);assert.equal(p.fraction,open.fraction)
  assert.ok(q.feeDollars+q.feeUnits>0);assert.ok(q.ilPct<=0);assert.ok(q.value>=q.noFees)
  assert.ok(Math.abs(q.dollars+q.units*q.price-q.value)<1e-8)
 }
}
assert.throws(()=>addLiquidity(NaN));assert.throws(()=>addLiquidity(-1))
console.log('Chart: full calendar ranges, week alignment, zoom/pan and observed patterns. LP: constant product plus retained fees, both trade directions and hold comparison.')
