import assert from 'node:assert/strict'
import {cycleCandles,cycleReadout,cycleTrades} from '../src/marketCycleData.ts'
import {
  candlePatterns, chartCandles, chartFrames, chartPairs, classroomTape, exampleCandles,
  frameLabel, monthFrame, replayEnd, replayStart,
} from '../src/chartLabData.ts'

assert.deepEqual(chartFrames.map(frameLabel), ['5m','15m','30m','1h','4h','1d'])
for (const pair of chartPairs) {
  const { trades,replay,archive }=classroomTape(pair)
  assert.deepEqual(classroomTape(pair,false),{trades,replay,archive:[]})
  const weekly=chartCandles([...archive,...trades],10080,replayEnd).filter(r=>r.end>Date.UTC(2026,0,1)/1000)
  assert.equal(weekly.length,50,pair.symbol+' has YTD weekly observations')
  assert.ok(weekly.every(c=>c.high>=c.open&&c.high>=c.close&&c.low<=c.open&&c.low<=c.close))
  assert.equal(trades.length, 12_096)
  assert.deepEqual(trades, classroomTape(pair).trades)
  assert.ok(trades.every((trade,i)=>trade.price>0 && Number.isInteger(trade.milliUnits) &&
    trade.milliUnits>=0 && (i===0 || trade.t>trades[i-1].t)))
  assert.ok(replay.every(trade=>trade.t>=replayStart&&trade.t<replayEnd))
  const total = trades.reduce((sum,k)=>sum+k.milliUnits,0)
  for (const frame of chartFrames) {
    const rows=chartCandles(trades,frame,replayEnd)
    assert.equal(rows.length,7*1440/frame)
    assert.equal(rows.reduce((sum,k)=>sum+k.milliVolume,0),total)
    assert.equal(rows.reduce((sum,k)=>sum+k.samples,0),trades.length)
    rows.forEach((b,i)=>{
      const n=frame/5*6,sample=trades.slice(i*n,(i+1)*n)
      assert.equal(b.start%(frame*60),0)
      assert.ok(sample.every(k=>k.t>=b.start&&k.t<b.end))
      assert.equal(b.open,sample[0].price)
      assert.equal(b.close,sample[sample.length-1].price)
      assert.equal(b.high,Math.max(...sample.map(k=>k.price)))
      assert.equal(b.low,Math.min(...sample.map(k=>k.price)))
      assert.equal(b.complete,true)
    })
  }
  // Before the first observed trade, a new 5m bar cannot exist. Revealing a
  // price increments only the observed high/low/close (never future values).
  assert.notEqual(chartCandles(trades,5,replayStart-1).at(-1)?.start,replayStart)
  for (let i=0;i<replay.length;i++) {
    const seen=replay.slice(0,i+1), unfinished=chartCandles(trades,5,seen.at(-1)!.t).at(-1)!
    assert.equal(unfinished.start,replayStart)
    assert.equal(unfinished.complete,false)
    assert.equal(unfinished.samples,i+1)
    assert.equal(unfinished.close,seen.at(-1)!.price)
    assert.equal(unfinished.high,Math.max(...seen.map(k=>k.price)))
    assert.equal(unfinished.low,Math.min(...seen.map(k=>k.price)))
  }
  const hi=replay.findIndex(k=>k.price===Math.max(...replay.map(k=>k.price)))
  const low=replay.findIndex(k=>k.price===Math.min(...replay.map(k=>k.price)))
  assert.equal(hi<low,pair.path==='high-first')
}
// Exact interval boundary starts a new bar even if no trade existed for the
// intervening 5-minute window. Missing observations aren't invented.
const edge=[
  {t:0,price:100,milliUnits:1},{t:299,price:90,milliUnits:3},
  {t:600,price:102,milliUnits:4},
]
const beyond=chartCandles(edge,5,600)
assert.deepEqual(beyond.map(b=>[b.start,b.open,b.close,b.complete]),[[0,100,90,true],[600,102,102,false]])
// 1M means a UTC calendar month, not a 30-day approximation. Missing months
// stay empty and elapsed time alone cannot create an observed price.
const utc=(y:number,m:number,d:number)=>Date.UTC(y,m-1,d)/1000
const monthTape=[
  {t:utc(2024,1,31),price:10,milliUnits:2},
  {t:utc(2024,2,1),price:13,milliUnits:5},
  {t:utc(2024,2,29),price:11,milliUnits:9},
  {t:utc(2024,4,1),price:14,milliUnits:4}
]
const months=chartCandles(monthTape,monthFrame,utc(2024,4,20))
assert.deepEqual(months.map(m=>[m.start,m.end,m.open,m.close,m.milliVolume,m.complete]),[
  [utc(2024,1,1),utc(2024,2,1),10,10,2,true],
  [utc(2024,2,1),utc(2024,3,1),13,11,14,true],
  [utc(2024,4,1),utc(2024,5,1),14,14,4,false],
])
const pattern = candlePatterns.map(exampleCandles)
assert.equal(pattern[0][0].open,pattern[0][0].close)
assert.equal(pattern[2][0].low,pattern[2][1].low)
assert.equal(pattern[5].length,3)
assert.equal(new Set(chartPairs.map(p=>p.symbol)).size,8)
assert.equal(cycleTrades.length,96)
for(const phase of [0,1,2,3] as const){
  const rows=cycleCandles(phase)
  assert.equal(rows.length,(phase+1)*6)
  assert.ok(rows.every(b=>b.complete&&b.samples===4))
}
const expansions=cycleReadout(1),contraction=cycleReadout(2),recovery=cycleReadout(3)
assert.ok(expansions.first<expansions.last&&contraction.first>contraction.last&&recovery.first<recovery.last)
assert.ok(recovery.high<expansions.high,'illustrates why a bounce is not proof of a new bull market')
console.log('Chart Lab: six exact UTC aggregations, pooled volume, arbitrary replay order, and sample patterns verified')
