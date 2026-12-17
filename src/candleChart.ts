// The candlestick view on the trading screen, drawn with TradingView's free Lightweight Charts library
// (https://www.tradingview.com/lightweight-charts/). Loaded only when a player first picks "Candles", so the
// game's first load does not grow. Real Coinbase candles keep their own periods and OHLC; practice
// assets get explicitly labeled candles grouped from their own tape. Display only. The TradingView attribution is the
// "Chart by TradingView" link under the chart (exchange.ts), as the library's licence asks.
import type { Bar } from './livePrices.ts'

type Lib = typeof import('lightweight-charts')
let lib: Promise<Lib> | null = null
const load = (): Promise<Lib> => (lib ??= import('lightweight-charts'))

export type CandleView = { el: HTMLElement; set(bars: Bar[], view: string): void; destroy(): void }

/** Decimals that keep about four significant digits, so SHIB and BTC both read well. */
const decimals = (p: number): number => (p >= 10000 ? 0 : p >= 1 ? 2 : Math.min(12, Math.max(4, Math.ceil(-Math.log10(p)) + 3)))

/** A venue may omit intervals, send duplicates, or have too few observations.
 * Chart only intact bars keyed to the requested timeframe, never inferring a bar
 * from the headline quote. Sorting also avoids a renderer error on bad input. */
export function venueCandles(bars: readonly Bar[], duration: number): Bar[] {
  const kept = new Map<number, Bar>()
  for (const bar of bars) {
    const [t,o,h,l,c] = bar
    if (bar.length<5 || !bar.slice(0,5).every(n=>Number.isFinite(n)&&n>0) || !Number.isInteger(t) || t%duration ||
      h<Math.max(o,c) || l>Math.min(o,c)) continue
    kept.set(t,bar)
  }
  return [...kept.values()].sort((a,b)=>a[0]-b[0])
}

/** Practice candles from a sequence of sample prices, not real intervals. */
export function barsFromSeries(data: number[], per = 3): Bar[] {
  const out: Bar[] = []
  const n = Math.floor(data.length / per)
  // Placeholder spacing for display only; practice mode hides its clock axis.
  const end = Math.floor(Date.now() / 3_600_000) * 3600
  for (let i = 0; i < n; i++) {
    const seg = data.slice(i * per, i * per + per)
    out.push([end - (n - 1 - i) * 3600, seg[0]!, Math.max(...seg), Math.min(...seg), seg[seg.length - 1]!])
  }
  return out
}

export function candleChart(): CandleView {
  const el = document.createElement('div')
  el.className = 'xch-candles'
  el.setAttribute('role', 'img')
  el.setAttribute('aria-label', 'Candlestick chart')
  let chart: import('lightweight-charts').IChartApi | null = null
  let series: import('lightweight-charts').ISeriesApi<'Candlestick'> | null = null
  let pending: { bars: Bar[]; view: string } | null = null
  let sig = '', latestView = '', dec = -1, dead = false, fitted = false

  const apply = (bars: Bar[], view: string) => {
    if (!series || !chart) return
    if (view !== latestView) {
      latestView = view
      sig = ''
      fitted = false
      chart.timeScale().applyOptions({ visible:view !== 'practice' })
    }
    if (!bars.length) {
      if (sig !== 'empty') series.setData([])
      sig = 'empty'
      fitted = false
      return
    }
    const tail = bars[bars.length - 1]!
    const d = decimals(tail[4])
    if (d !== dec) { dec = d; series.applyOptions({ priceFormat: { type: 'price', precision: d, minMove: 10 ** -d } }) }
    const s = bars.map(bar=>bar.join(':')).join(';')
    if (s !== sig) {
      sig = s
      series.setData(bars.map((b) => ({ time: b[0] as import('lightweight-charts').UTCTimestamp, open: b[1], high: b[2], low: b[3], close: b[4] })))
      if (!fitted) { chart.timeScale().fitContent(); fitted = true }
    }
  }

  load().then((L) => {
    if (dead) return
    const light = document.documentElement.dataset.ui === 'light'
    chart = L.createChart(el, {
      autoSize: true,
      layout: { background: { type: L.ColorType.Solid, color: 'transparent' }, textColor: light ? '#6b655a' : 'rgba(246,241,230,0.62)', fontSize: 11, fontFamily: "'Inter Variable', system-ui, sans-serif", attributionLogo: false },
      grid: { vertLines: { color: light ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.05)' }, horzLines: { color: light ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.06)' } },
      rightPriceScale: { borderVisible: false, scaleMargins: { top: 0.12, bottom: 0.08 } },
      timeScale: { borderVisible: false, timeVisible: true, secondsVisible: false, rightOffset: 3, barSpacing: 7 },
      crosshair: { mode: L.CrosshairMode.Magnet, vertLine: { color: 'rgba(217,178,106,0.5)', labelBackgroundColor: '#3a3226' }, horzLine: { color: 'rgba(217,178,106,0.5)', labelBackgroundColor: '#3a3226' } },
      // Vertical swipes scroll the sheet, not the chart; pinch and horizontal drag still work on phones.
      handleScroll: { mouseWheel: false, pressedMouseMove: true, horzTouchDrag: true, vertTouchDrag: false },
      handleScale: { mouseWheel: false, pinch: true, axisPressedMouseMove: true, axisDoubleClickReset: true },
    })
    series = chart.addSeries(L.CandlestickSeries, { upColor: '#2fc48d', downColor: '#f0616d', borderVisible: false, wickUpColor: '#2fc48d', wickDownColor: '#f0616d', priceLineColor: 'rgba(217,178,106,0.8)' })
    if (pending) apply(pending.bars, pending.view)
  }).catch(() => { el.dataset.failed = 'true'; el.textContent = 'The candle chart could not load. The line chart still works.' })

  return {
    el,
    set(bars, view) { if (dead) return; if (series) apply(bars, view); else pending = { bars, view } },
    destroy() { dead = true; try { chart?.remove() } catch { /* already gone */ } chart = null; series = null },
  }
}
