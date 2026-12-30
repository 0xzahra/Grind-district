import {marketContinuity,marketSource} from './marketProviderUI.ts'
// Realistic OHLCV candle loader for Chart Lab.
// Fetches real exchange candles (/api/track?op=candles -> Coinbase -> Binance Vision)
// across all timeframes (1m, 5m, 15m, 1h, 4h, 1D, 1W, 1M, YTD), with a genuinely
// realistic multi-regime fallback when offline or rate-limited. Practice only; no real orders.
import { livePrice } from './livePrices.ts'
import type { ChartPair } from './chartLabData.ts'
export type MarketChartPair = ChartPair | {symbol:string; base:string; quote:'USD'; cgId:string; price:number}
export const isCatalogPair=(p:MarketChartPair):p is Extract<MarketChartPair,{cgId:string}>=>'cgId' in p

export const LAB_TIMEFRAMES = ['1m', '5m', '15m', '30m', '1h', '4h', '1D', '1W', '1M', 'YTD'] as const
export type LabTimeframe = typeof LAB_TIMEFRAMES[number]

export type OHLCV = {
  time: number     // UTC epoch seconds (candle open)
  open: number
  high: number
  low: number
  close: number
  volume: number | null
  complete: boolean
}

export type MarketSeries = {
  candles: OHLCV[]
  source: 'live' | 'fallback'
  venue: string
}

const TF_SECONDS: Record<LabTimeframe, number> = {
  '1m': 60, '5m': 300, '15m': 900, '30m': 1800, '1h': 3600, '4h': 14400,
  '1D': 86400, '1W': 604800, '1M': 2592000, 'YTD': 86400,
}

const BINANCE_TF: Record<LabTimeframe, string> = {
  '1m': '1m', '5m': '5m', '15m': '15m', '30m': '30m', '1h': '1h', '4h': '4h',
  '1D': '1d', '1W': '1w', '1M': '1M', 'YTD': '1d',
}

const COINBASE_G: Partial<Record<LabTimeframe, number>> = {
  '1m': 60, '5m': 300, '15m': 900, '30m': 1800, '1h': 3600, '1D': 86400, 'YTD': 86400,
}

const ANCHOR_PRICE: Record<ChartPair['base'], number> = {
  BTC: 88400, ETH: 3180, SOL: 192, BNB: 645, LINK: 19.4,
}

const cache = new Map<string, { at: number; series: MarketSeries }>()

function aggregateCandles(rows: OHLCV[], bucket: 'week' | 'month'): OHLCV[] {
  const map = new Map<number, OHLCV>()
  for (const r of rows) {
    const d = new Date(r.time * 1000)
    let key: number
    if (bucket === 'week') {
      const dow = (d.getUTCDay() + 6) % 7
      key = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - dow) / 1000
    } else {
      key = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1) / 1000
    }
    const prev = map.get(key)
    if (!prev) {
      map.set(key, { ...r, time: key, complete: true })
    } else {
      prev.high = Math.max(prev.high, r.high)
      prev.low = Math.min(prev.low, r.low)
      prev.close = r.close
      prev.volume = prev.volume === null || r.volume === null ? null : prev.volume + r.volume
    }
  }
  return [...map.values()].sort((a, b) => a.time - b.time)
}

function filterYtd(rows: OHLCV[]): OHLCV[] {
  if (!rows.length) return rows
  const latest = new Date(rows.at(-1)!.time * 1000)
  const jan1 = Date.UTC(latest.getUTCFullYear(), 0, 1) / 1000
  const ytd = rows.filter(r => r.time >= jan1)
  return ytd.length >= 12 ? ytd : rows.slice(-90)
}

export function observedVolume(value: unknown): number | null {
  if ((typeof value !== 'number' && typeof value !== 'string') || (typeof value === 'string' && !value.trim())) return null
  const n = Number(value)
  return Number.isFinite(n) && n >= 0 ? n : null
}
export function parseBinanceKlines(raw: unknown): OHLCV[] {
  if (!Array.isArray(raw)) return []
  const out: OHLCV[] = []
  for (const k of raw) {
    if (!Array.isArray(k) || k.length < 5) continue
    const time = Math.floor(Number(k[0]) / 1000)
    const open = Number(k[1]), high = Number(k[2]), low = Number(k[3]), close = Number(k[4])
    const volume = observedVolume(k[5])
    if (time > 0 && open > 0 && high > 0 && low > 0 && close > 0) {
      out.push({ time, open, high, low, close, volume, complete: true })
    }
  }
  return out
}

export function parseCoinbaseCandles(raw: unknown): OHLCV[] {
  if (!Array.isArray(raw)) return []
  const out: OHLCV[] = []
  for (const c of (raw as unknown[][]).slice(0, 220).reverse()) {
    if (!Array.isArray(c) || c.length < 5) continue
    const time = Math.floor(Number(c[0]))
    const low = Number(c[1]), high = Number(c[2]), open = Number(c[3]), close = Number(c[4])
    const volume = observedVolume(c[5])
    if (time > 0 && open > 0 && high > 0 && low > 0 && close > 0) {
      out.push({ time, open, high, low, close, volume, complete: true })
    }
  }
  return out
}

export function parseTrackOhlc(raw: unknown): OHLCV[] {
  if (!Array.isArray(raw)) return []
  const out: OHLCV[] = []
  for (const c of raw) {
    if (!Array.isArray(c) || c.length < 5) continue
    const time = Math.floor(Number(c[0]))
    const open = Number(c[1]), high = Number(c[2]), low = Number(c[3]), close = Number(c[4])
    const volume = observedVolume(c[5])
    if (time > 0 && open > 0 && high > 0 && low > 0 && close > 0) {
      out.push({ time, open, high, low, close, volume, complete: true })
    }
  }
  return out
}

// Deterministic PRNG (Mulberry32) for realistic offline fallback series (never sine-wave zigzags).
function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Realistic multi-regime OHLCV fallback (trends, pullbacks, consolidations, volatility clusters,
 *  and correlated volume spikes) used immediately while live data loads or when offline. */
export function realisticFallbackSeries(pair: MarketChartPair, tf: LabTimeframe, count = 120): MarketSeries {
  if (isCatalogPair(pair)) return {candles:[],source:'fallback',venue:marketSource+' data unavailable / loading'}
  const step = TF_SECONDS[tf]
  const seedStr = pair.symbol + ':' + tf
  let seed = 2166136261
  for (let i = 0; i < seedStr.length; i++) seed = Math.imul(seed ^ seedStr.charCodeAt(i), 16777619)
  const rnd = mulberry32(seed)
  const normal = () => {
    const u = Math.max(1e-7, rnd()), v = rnd()
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
  }

  const anchor = livePrice(pair.base) ?? ANCHOR_PRICE[pair.base]
  const baseVol = tf === '1m' ? 0.0014 : tf === '5m' ? 0.0026 : tf === '15m' ? 0.0042
    : tf === '1h' ? 0.0072 : tf === '4h' ? 0.013 : tf === '1D' || tf === 'YTD' ? 0.024
    : tf === '1W' ? 0.052 : 0.095

  // Multi-regime drift schedule: accumulation -> rally -> flag/pullback -> breakout -> distribution -> bounce
  const regimes: { len: number; drift: number; volMult: number }[] = [
    { len: 18, drift: 0.0004, volMult: 0.78 },
    { len: 24, drift: 0.0032, volMult: 1.15 },
    { len: 16, drift: -0.0014, volMult: 0.85 },
    { len: 22, drift: 0.0028, volMult: 1.25 },
    { len: 18, drift: -0.0026, volMult: 1.18 },
    { len: 22, drift: 0.0016, volMult: 0.96 },
  ]

  const nowSec = Math.floor(Date.now() / 1000)
  const alignedEnd = Math.floor(nowSec / step) * step
  const rawCandles: OHLCV[] = []
  let price = 100
  let volState = 1
  let rIdx = 0, rLeft = regimes[0]!.len

  for (let i = 0; i < count; i++) {
    const reg = regimes[rIdx % regimes.length]!
    rLeft--
    if (rLeft <= 0) {
      rIdx++
      rLeft = regimes[rIdx % regimes.length]!.len
    }
    // GARCH-like volatility clustering
    const shock = normal()
    volState = Math.max(0.55, Math.min(2.1, 0.78 * volState + 0.22 * (0.6 + Math.abs(shock) * 0.65)))
    const sigma = baseVol * reg.volMult * volState
    const ret = reg.drift * (baseVol / 0.0072) + shock * sigma
    const open = price
    const close = Math.max(open * 0.82, open * (1 + ret))
    const body = Math.abs(close - open)
    const upperWick = Math.abs(normal()) * sigma * open * 0.45 + body * (0.08 + rnd() * 0.25)
    const lowerWick = Math.abs(normal()) * sigma * open * 0.45 + body * (0.08 + rnd() * 0.25)
    const high = Math.max(open, close) + upperWick
    const low = Math.max(0.0001, Math.min(open, close) - lowerWick)
    const rangePct = (high - low) / open
    const baseVolume = pair.base === 'BTC' ? 420 : pair.base === 'ETH' ? 3800 : pair.base === 'SOL' ? 48000 : 18000
    const volume = baseVolume * (0.45 + (rangePct / Math.max(baseVol, 1e-4)) * 0.95) * (0.7 + rnd() * 0.6)
    const time = alignedEnd - (count - 1 - i) * step
    rawCandles.push({ time, open, high, low, close, volume, complete: true })
    price = close
  }

  // Rescale cleanly so the final close matches the realistic anchor price
  const scale = anchor / rawCandles.at(-1)!.close
  const decimals = anchor >= 1000 ? 2 : anchor >= 10 ? 3 : 4
  const round = (v: number) => Number((v * scale).toFixed(decimals))
  const candles = rawCandles.map(c => ({
    ...c,
    open: round(c.open),
    high: round(c.high),
    low: round(c.low),
    close: round(c.close),
    volume: c.volume === null ? null : Number(c.volume.toFixed(2)),
  }))

  return {
    candles: tf === 'YTD' ? filterYtd(candles) : candles,
    source: 'fallback',
    venue: 'Synthetic practice market · not real history',
  }
}

/** Fetches real OHLCV candles for a pair and timeframe, falling back gracefully if offline/rate-limited. */
export async function fetchMarketCandles(pair: MarketChartPair, tf: LabTimeframe): Promise<MarketSeries> {
  const key = `${isCatalogPair(pair)?pair.cgId:pair.symbol}:${tf}`
  const hit = cache.get(key)
  const ttl = tf === '1m' ? 20_000 : tf === '5m' ? 45_000 : 90_000
  if (hit && Date.now() - hit.at < ttl) return hit.series

  const save = (series: MarketSeries) => {
    cache.set(key, { at: Date.now(), series })
    return series
  }

  if (isCatalogPair(pair)) {
    if(marketContinuity){
      if(tf!=='1D')return realisticFallbackSeries(pair,tf)
      try{const r=await fetch('/api/track?op=cg-ohlc&id='+encodeURIComponent(pair.cgId)+'&days=30&interval=1D',{signal:AbortSignal.timeout(12000)});if(r.ok){const j=await r.json() as {interval?:string;timeBasis?:string;rows?:unknown[][]};if(j.interval==='1D'&&j.timeBasis==='open'){
        const candles=(j.rows??[]).flatMap(row=>{const [ms,o,h,l,c]=row.map(Number);const vol=row[5]===null?null:Number(row[5]);return [ms,o,h,l,c].every(x=>Number.isFinite(x)&&x>0)&&h>=Math.max(o,c)&&l<=Math.min(o,c)&&h>=l?[{time:Math.floor(ms/1000),open:o,high:h,low:l,close:c,volume:vol!==null&&Number.isFinite(vol)&&vol>=0?vol:null,complete:true}]:[]}).sort((a,b)=>a.time-b.time)
        if(candles.length)return save({candles,source:'live',venue:'CoinLore · native 1D OHLCV'})
      }}}catch{/* explicitly unavailable */}
      return realisticFallbackSeries(pair,tf)
    }
    // Demo OHLC 30-day data is four-hour bars. Never invent one-minute bars
    // or exchange volume, or substitute another same-symbol asset.
    if (tf !== '4h' && tf !== '30m' && tf !== '1D') return realisticFallbackSeries(pair,tf)
    const step=tf==='30m'?1800:14400
    try {
      const r = await fetch('/api/track?op=cg-ohlc&id='+encodeURIComponent(pair.cgId)+'&days='+(tf==='30m'?'1':'30'),{signal:AbortSignal.timeout(12000)})
      if (r.ok) {
        const j = await r.json() as {rows?:unknown[][]}
        const candles = (j.rows ?? []).flatMap(row => {
          const [ms,open,high,low,close]=row.map(Number)
          if (![ms,open,high,low,close].every(x=>Number.isFinite(x)&&x!>0) || high!<Math.max(open!,close!) || low!>Math.min(open!,close!)) return []
          return [{time:Math.floor(ms!/1000)-step,open:open!,high:high!,low:low!,close:close!,volume:null,complete:true}]
        }).sort((a,b)=>a.time-b.time)
        const groups=new Map<number,OHLCV[]>()
        if(tf==='1D'){
          for(const c of candles){const key=Math.floor(c.time/86400)*86400;const g=groups.get(key)??[];g.push(c);groups.set(key,g)}
          // Only complete days with every native four-hour bar; no fabricated gaps.
          const daily=[...groups.entries()].flatMap(([time,g])=>g.length===6&&g.every((c,i)=>c.time===time+i*14400)?[{time,open:g[0]!.open,high:Math.max(...g.map(c=>c.high)),low:Math.min(...g.map(c=>c.low)),close:g[5]!.close,volume:null,complete:true}]:[])
          if(daily.length)return save({candles:daily,source:'live',venue:'CoinGecko · 1D OHLC (4h bars) · no volume'})
        }else if(candles.length) return save({candles,source:'live',venue:'CoinGecko · '+tf+' OHLC · no volume'})
      }
    } catch { /* explicit unavailable state */ }
    return realisticFallbackSeries(pair,tf)
  }

  const binanceIv = BINANCE_TF[tf]
  const limit = tf === 'YTD' ? 365 : tf === '1M' ? 60 : tf === '1W' ? 120 : 160

  // 1. Try edge-cached /api/track?op=candles for supported granularities
  const trackG = tf === '1m' ? 60 : tf === '5m' ? 300 : tf === '15m' ? 900 : tf === '1h' ? 3600 : tf === '4h' ? 14400 : tf === '1D' || tf === 'YTD' ? 86400 : null
  if (trackG) {
    try {
      const r = await fetch(`/api/track?op=candles&s=${pair.base}&g=${trackG}`, { signal: AbortSignal.timeout(4500) })
      if (r.ok) {
        const j = await r.json() as { ohlc?: unknown[]; venue?:unknown; quote?:unknown; pair?:unknown }
        let rows = parseTrackOhlc(j?.ohlc)
        if (tf === 'YTD') rows = filterYtd(rows)
        if (rows.length >= 16 && ((j.venue==='Coinbase' && j.quote==='USD')||(j.venue==='Binance' && j.quote==='USDT')) && j.pair===pair.base+'/'+j.quote) return save({ candles: rows, source: 'live', venue: j.venue+' · '+j.pair })
      }
    } catch { /* try direct public feeds */ }
  }

  // 2. Try Binance Vision public klines (supports all 9 timeframes natively with real volume)
  try {
    const r = await fetch(`https://data-api.binance.vision/api/v3/klines?symbol=${pair.base}USDT&interval=${binanceIv}&limit=${limit}`, { signal: AbortSignal.timeout(5000) })
    if (r.ok) {
      let rows = parseBinanceKlines(await r.json())
      if (tf === 'YTD') rows = filterYtd(rows)
      if (rows.length >= 12) return save({ candles: rows, source: 'live', venue: 'Binance · '+pair.base+'/USDT' })
    }
  } catch { /* try Coinbase */ }

  // 3. Try Coinbase public candles (for 1m, 5m, 15m, 1h, 1D, 1W, 1M, YTD)
  const cbG = COINBASE_G[tf] ?? (tf === '1W' || tf === '1M' ? 86400 : undefined)
  if (cbG && pair.base !== 'BNB') {
    try {
      const r = await fetch(`https://api.exchange.coinbase.com/products/${pair.base}-USD/candles?granularity=${cbG}`, { signal: AbortSignal.timeout(5000) })
      if (r.ok) {
        let rows = parseCoinbaseCandles(await r.json())
        if (tf === '1W') rows = aggregateCandles(rows, 'week')
        else if (tf === '1M') rows = aggregateCandles(rows, 'month')
        else if (tf === 'YTD') rows = filterYtd(rows)
        if (rows.length >= 10) return save({ candles: rows, source: 'live', venue: 'Coinbase · '+pair.base+'/USD' })
      }
    } catch { /* fallback below */ }
  }

  return save(realisticFallbackSeries(pair, tf))
}

export type ReplayStage = 'open' | 'low' | 'high' | 'close'

/** Produces the intrabar forming state of a candle at sub-step 0..3:
 *  0: open -> 1: first extreme (low for bullish, high for bearish) -> 2: second extreme -> 3: close (complete). */
export function formingCandle(bar: OHLCV, subStep: 0 | 1 | 2 | 3): { candle: OHLCV; stage: ReplayStage } {
  const bullish = bar.close >= bar.open
  if (subStep === 0) {
    return {
      candle: { ...bar, high: bar.open, low: bar.open, close: bar.open, volume: null, complete: false },
      stage: 'open',
    }
  }
  if (subStep === 1) {
    if (bullish) {
      return {
        candle: { ...bar, high: bar.open, low: bar.low, close: bar.low, volume: null, complete: false },
        stage: 'low',
      }
    }
    return {
      candle: { ...bar, high: bar.high, low: bar.open, close: bar.high, volume: null, complete: false },
      stage: 'high',
    }
  }
  if (subStep === 2) {
    if (bullish) {
      return {
        candle: { ...bar, high: bar.high, low: bar.low, close: bar.high, volume: null, complete: false },
        stage: 'high',
      }
    }
    return {
      candle: { ...bar, high: bar.high, low: bar.low, close: bar.low, volume: null, complete: false },
      stage: 'low',
    }
  }
  return { candle: { ...bar, complete: true }, stage: 'close' }
}
