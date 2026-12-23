import assert from 'node:assert/strict'
import { pricesHandler, observedVolume as serverVolume } from '../api/_prices.ts'
import { parseTrackOhlc, parseCoinbaseCandles, parseBinanceKlines, observedVolume, fetchMarketCandles, formingCandle } from '../src/chartLabMarket.ts'
import { chartPairs } from '../src/chartLabData.ts'

for (const parse of [observedVolume,serverVolume]) {
  assert.equal(parse(0),0); assert.equal(parse('0'),0); assert.equal(parse('2.5'),2.5)
  for (const unknown of [undefined,null,'',' ',false,-1,'not volume',Infinity]) assert.equal(parse(unknown),null)
}
const time = 1797984000
const row = [time,100,110,90,105]
assert.equal(parseTrackOhlc([[...row,0]])[0]?.volume,0)
assert.equal(parseTrackOhlc([row])[0]?.volume,null)
assert.equal(parseCoinbaseCandles([[time,90,110,100,105,0]])[0]?.volume,0)
assert.equal(parseCoinbaseCandles([[time,90,110,100,105]])[0]?.volume,null)
assert.equal(parseBinanceKlines([[time*1000,'100','110','90','105','0']])[0]?.volume,0)
assert.equal(parseBinanceKlines([[time*1000,'100','110','90','105']])[0]?.volume,null)
const bar=parseTrackOhlc([[...row,30]])[0]!
assert.equal(formingCandle(bar,1).candle.volume,null,'historical intrabar volume cannot be observed')
assert.equal(formingCandle(bar,3).candle.volume,30)
const original=globalThis.fetch
let result:any; let status=0
const res={status(n:number){status=n;return this},json(x:unknown){result=x}}
try {
  let cb=true
  globalThis.fetch=async (url)=>new Response(JSON.stringify(cb
    ? [[time,90,110,100,105,0],[time-3600,90,110,100,105]]
    : String(url).includes('coinbase')?null:[[time*1000,'100','110','90','105','0'],[(time+3600)*1000,'100','110','90','105']]))
  await pricesHandler({method:'GET',query:{op:'candles',s:'BTC',g:'3600'}},res)
  assert.equal(status,200); assert.equal(result.venue,'Coinbase'); assert.equal(result.pair,'BTC/USD')
  assert.deepEqual(result.ohlc.map((r:any[])=>r[5]),[null,0])
  cb=false
  await pricesHandler({method:'GET',query:{op:'candles',s:'BTC',g:'3600'}},res)
  assert.equal(result.venue,'Binance'); assert.equal(result.pair,'BTC/USDT')
  assert.deepEqual(result.ohlc.map((r:any[])=>r[5]),[0,null])
  const sample=Array.from({length:18},(_,i)=>[time+i*3600,100,110,90,105,i===0?0:i===1?null:10])
  globalThis.fetch=async ()=>new Response(JSON.stringify({ohlc:sample,venue:'Binance',quote:'USDT',pair:'BTC/USDT'}))
  const series=await fetchMarketCandles(chartPairs[0],'1h')
  assert.equal(series.source,'live');assert.equal(series.venue,'Binance · BTC/USDT')
  assert.equal(series.candles[0]?.volume,0);assert.equal(series.candles[1]?.volume,null)
  globalThis.fetch=async()=>new Response('rate-limited',{status:429})
  const no=await fetchMarketCandles({symbol:'SAME/USD · distinct-coin',base:'SAME',quote:'USD',cgId:'distinct-coin',price:1},'4h')
  assert.deepEqual(no.candles,[]);assert.equal(no.source,'fallback')
} finally {globalThis.fetch=original}
console.log('Market data truth: exact zero, unknown volume, proxy provenance, replay and CoinGecko outage passed')
