import {chartCandles,type ChartTrade} from './chartLabData.ts'

const day=86400,week=7*day
const start=Date.UTC(2026,0,5)/1000 // Monday; each candle is a UTC week.
const steps=6
export const cyclePhases=[
  {label:'Range', heading:'A range after the fall',lens:'Sentiment: uncertainty',detail:'Repeated turns near 92 and 109, but no sustained direction. A range can break either way.'},
  {label:'Expansion', heading:'Expansion · bullish',lens:'Sentiment: growing confidence',detail:'Several higher highs and higher lows, with a pullback along the way. A red week does not erase the broader rise.'},
  {label:'Contraction', heading:'Contraction · bearish',lens:'Sentiment: caution',detail:'The rallies fade below the earlier peak. Highs and lows generally fall, even though some weeks close green.'},
  {label:'Recovery', heading:'Recovery attempt',lens:'Sentiment: confidence is mixed',detail:'Weekly lows start rising, but price stays below the previous peak. Recovery can stall or fail.'},
] as const
export type CyclePhase=0|1|2|3
export const cycleFrame=10080 as const

// This authored tape is separate from every practice pair. Each row is the
// opening, two separately observed in-week prices and the closing observation.
const path=[
  [102,107,94,100],[101,91,105,94],[95,107,92,101],[100,96,109,104],[104,97,108,101],[101,96,106,100],
  [101,97,111,108],[108,103,121,116],[116,109,125,122],[122,117,129,120],[120,119,139,134],[134,128,146,140],
  [140,146,129,132],[132,119,138,124],[124,115,132,129],[129,131,110,114],[114,98,121,104],[104,112,91,95],
  [95,89,104,101],[101,97,108,103],[103,94,106,98],[98,97,112,108],[108,101,118,116],[116,106,125,121],
] as const
export const cycleTrades: readonly ChartTrade[]=path.flatMap((row,i)=>row.map((price,j)=>({
  t:start+i*week+[1,2*day,4*day,week-1][j]!,price,milliUnits:1000+(i*4+j)*20
})))
export const cycleCandles=(phase:CyclePhase)=>{
  const end=start+(phase+1)*steps*week
  return chartCandles(cycleTrades.filter(t=>t.t<end),cycleFrame,end)
}
export function cycleReadout(phase:CyclePhase) {
  const bars=cycleCandles(phase).slice(-steps)
  return {first:bars[0]!.open,last:bars.at(-1)!.close,high:Math.max(...bars.map(b=>b.high)),low:Math.min(...bars.map(b=>b.low))}
}
