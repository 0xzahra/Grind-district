import assert from 'node:assert/strict'
import { venueCandles, barsFromSeries } from '../src/candleChart.ts'
import type { Bar } from '../src/livePrices.ts'
const hour=3600
const earlier:Bar=[hour,105,113,96,100]
const later:Bar=[3*hour,100,107,97,106]
const revised:Bar=[3*hour,100,108,97,107]
const raw:Bar[]=[later,[hour+50,999,1,1,NaN],[2*hour,999,1000,998,1],earlier,revised,[4*hour,100,Infinity,95,101]]
const valid=venueCandles(raw,hour)
assert.deepEqual(valid,[earlier,revised])
assert.equal(valid[0][4],100)
assert.equal(valid[1][4],107)
assert.equal(raw.length,6)
const sample=barsFromSeries([100,107,109,95,91,92])
assert.deepEqual(sample.map(c=>c.slice(1)),[[100,109,100,109],[95,95,91,92]])
console.log('Exchange keeps valid source OHLC, gaps and chart periods; sample candles only group practice data')
