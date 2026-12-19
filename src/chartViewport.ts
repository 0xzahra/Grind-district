// Date ranges choose a window; intervals choose a candle; zoom only changes
// how many aggregated candles are visible. All boundaries use the tape's UTC.
import type { ChartCandle, ChartFrame } from './chartLabData.ts'
import { chartFormationAt, type FormationMark } from './chartFormations.ts'

export const rangePresets = [
  ['15m',1], ['1h',5], ['4h',15], ['1d',60], ['4d',240],
  ['1w',240], ['4w',1440], ['1mo',1440], ['3mo',1440], ['YTD',10080],
] as const satisfies readonly (readonly [string, ChartFrame])[]
export type Period = typeof rangePresets[number][0]
export const zoomCounts = [8,13,24,48,96,144] as const

export function periodStart(period: Period, through: number) {
  const dt = new Date(through * 1000)
  if (period === 'YTD') return Date.UTC(dt.getUTCFullYear(),0,1)/1000
  if (period === '1mo' || period === '3mo') {
    const day = dt.getUTCDate()
    dt.setUTCDate(1)
    dt.setUTCMonth(dt.getUTCMonth() - (period === '1mo' ? 1 : 3))
    const end = new Date(Date.UTC(dt.getUTCFullYear(),dt.getUTCMonth()+1,0)).getUTCDate()
    dt.setUTCDate(Math.min(day,end))
    return dt.getTime()/1000
  }
  const spans = {'15m':900,'1h':3600,'4h':14400,'1d':86400,'4d':4*86400,'1w':7*86400,'4w':28*86400}
  return through-spans[period]
}

export function sliceView(rows: ChartCandle[], count: number, fromLatest: number) {
  const offset = Math.max(0,Math.min(Math.trunc(fromLatest),rows.length-1))
  const end = Math.max(Math.min(rows.length,count),rows.length-offset)
  return { rows:rows.slice(Math.max(0,end-count),end), offset:rows.length-end }
}

type Mark = {label:string;why:string;formation?:FormationMark}
export function describeCandle(bar:ChartCandle,prior:readonly ChartCandle[]=[]):Mark{
  const spread=bar.high-bar.low, body=Math.abs(bar.close-bar.open)
  if (!spread)return {label:'Flat candle',why:'All observed trades were at the same price.'}
  const top=bar.high-Math.max(bar.open,bar.close),bottom=Math.min(bar.open,bar.close)-bar.low
  if(body/spread<=.1){
    if(bottom/spread>=.74&&top/spread<=.17)return {label:'Dragonfly doji',why:'Open and close nearly meet near the top, above a long lower wick.'}
    if(top/spread>=.74&&bottom/spread<=.17)return {label:'Gravestone doji',why:'Open and close nearly meet near the bottom, below a long upper wick.'}
    return {label:'Doji',why:'Open and close nearly meet. In this lab the body is at most a tenth of the range.'}
  }
  const [a,b,c]=prior.slice(-3).map(x=>x.complete?x.close:NaN)
  const rose=a!==undefined&&b!==undefined&&c!==undefined&&a<b&&b<c
  const fell=a!==undefined&&b!==undefined&&c!==undefined&&a>b&&b>c
  if(bottom>=2*body&&top<=body*.5)return {
    label:bar.complete&&fell?'Hammer':bar.complete&&rose?'Hanging man':'Long lower wick',
    why:'The lower wick is at least twice the body. The same shape can follow a fall or a rise, so read the context first.'}
  if(top>=2*body&&bottom<=body*.5)return {
    label:bar.complete&&fell?'Inverted hammer':bar.complete&&rose?'Shooting star':'Long upper wick',
    why:'The upper wick is at least twice the body. The same shape can follow a fall or a rise, so read the context first.'}
  if (body/spread>=.7) return {label:'Long body',why:'The body covers at least 70% of this candle’s range.'}
  return { label:'Mixed body and wicks',why:'The range extends beyond the distance from open to close.' }
}

export function patternAt(rows: ChartCandle[], i: number): Mark | null {
  const cur=rows[i], prev=rows[i-1]
  if (!cur?.complete) return null
  const formation=chartFormationAt(rows,i)
  if(formation)return {label:formation.label,why:formation.why,formation}
  const past=rows.slice(Math.max(0,i-12),i)
  if (past.length>=6&&prev) {
    const ceiling=Math.max(...past.map(b=>b.high)),floor=Math.min(...past.map(b=>b.low))
    if (cur.close>ceiling) return {label:'Range break ↑',why:'This close is above every high of the preceding '+past.length+' candles.'}
    if (cur.close<floor) return {label:'Range break ↓',why:'This close is below every low of the preceding '+past.length+' candles.'}
  }
  if (prev&&prev.close!==prev.open&&(cur.close-cur.open)*(prev.close-prev.open)<0 &&
    Math.max(cur.open,cur.close)>=Math.max(prev.open,prev.close)&&Math.min(cur.open,cur.close)<=Math.min(prev.open,prev.close)&&
    Math.abs(cur.close-cur.open)>Math.abs(prev.close-prev.open)) return {label:'Engulfing body',why:'This opposite-colour body covers the preceding body, not necessarily its wicks.'}
  if (prev&&rows[i-2]&&cur.close>prev.close&&prev.close>rows[i-2].close)
    return {label:'Three rising closes',why:'Three consecutive closing prices rose. The next candle is unknown.'}
  if (prev&&rows[i-2]&&cur.close<prev.close&&prev.close<rows[i-2].close)
    return {label:'Three falling closes',why:'Three consecutive closing prices fell. The next candle is unknown.'}
  return null
}
