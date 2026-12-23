// Isolated classroom evidence; never reads a market feed, wallet, orders, or live chart state.
// Adapted from the older lesson-art branch without replacing the current real-OHLCV Chart Lab.
import type { ChartTrade } from './chartLabData.ts'
export function sampledChange(trades: readonly ChartTrade[], through: number, hours: number) {
  if (!Number.isFinite(through) || !Number.isFinite(hours) || hours <= 0) return null
  let first:number|undefined,last:number|undefined,quantity=0,samples=0
  for(const trade of trades){
    if(trade.t>through) break
    if(trade.t<=through-hours*3600) continue
    first??=trade.price;last=trade.price;quantity+=trade.milliUnits;samples++
  }
  return first===undefined || !first || last===undefined ? null
    : {percent:100*(last/first-1),volume:quantity/1000,samples}
}
export const riskBook=[
  {side:'long',entry:100,leverage:5,units:8}, {side:'long',entry:105,leverage:6,units:3},
  {side:'long',entry:98,leverage:10,units:7}, {side:'short',entry:100,leverage:5,units:3},
  {side:'short',entry:95,leverage:8,units:4}, {side:'short',entry:100,leverage:10,units:2},
] as const
type DemoPosition={side:'long'|'short';entry:number;leverage:number;units:number}
/** Isolated linear demonstration: equity equals maintenance on marked notional.
 * Excludes exchange-specific fees, funding, cross-margin and insurance. */
export function liquidationAt(p:DemoPosition,maintenance:number) {
  if (!Number.isFinite(maintenance)||maintenance<0||maintenance>=1) throw new Error('Invalid maintenance margin')
  const sign=p.side==='long'?1:-1
  return p.entry*(1-sign/p.leverage)/(1-sign*maintenance)
}
export function liquidationBands(maintenance:number) {
  const bands=Array.from({length:12},(_,i)=>({floor:70+i*5,count:0,units:0}))
  for(const p of riskBook){
    const trigger=liquidationAt(p,maintenance)
    const band=bands.find(b=>trigger>=b.floor&&trigger<b.floor+5)
    if(band){band.count++;band.units+=p.units}
  }
  return bands
}
