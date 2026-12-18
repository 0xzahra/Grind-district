// A reproducible classroom tape, not quotes or history. A record is one
// fictional execution at a known UTC second with a sample base-asset amount.
export const chartFrames = [5, 15, 30, 60, 240, 1440] as const
export const monthFrame = 43200 // Identifier only; calendar months vary in length.
export const allChartFrames = [1, ...chartFrames, 10080, monthFrame] as const
export const primaryChartFrames = [1, 5, 15, 60, 240, 1440, 10080, monthFrame] as const
export type ChartFrame = typeof allChartFrames[number]
export const frameLabel = (minutes: ChartFrame) => ({1:'1m', 5:'5m', 15:'15m', 30:'30m', 60:'1h', 240:'4h', 1440:'1d', 10080:'1w', 43200:'1M'})[minutes]

export const chartPairs = [
  { symbol:'BTC/USD', base:'BTC', quote:'USD', price:42000, bias:.046, path:'high-first' },
  { symbol:'ETH/USD', base:'ETH', quote:'USD', price:2350, bias:-.032, path:'low-first' },
  { symbol:'SOL/USDC', base:'SOL', quote:'USDC', price:118, bias:.008, path:'high-first' },
  { symbol:'BTC/USDT', base:'BTC', quote:'USDT', price:42380, bias:-.019, path:'low-first' },
  { symbol:'ETH/USDT', base:'ETH', quote:'USDT', price:2370, bias:.037, path:'high-first' },
  { symbol:'SOL/USDT', base:'SOL', quote:'USDT', price:121, bias:-.045, path:'low-first' },
  { symbol:'BNB/USDT', base:'BNB', quote:'USDT', price:590, bias:.062, path:'high-first' },
  { symbol:'LINK/USDC', base:'LINK', quote:'USDC', price:15.6, bias:-.027, path:'low-first' },
] as const
export type ChartPair = typeof chartPairs[number]
export type ChartTrade = { t: number; price: number; milliUnits: number }
export type ChartCandle = {
  start: number; end: number; open: number; high: number; low: number; close: number;
  milliVolume: number; samples: number; complete: boolean
}

const hour = 3600, day = 24 * hour, window5 = 5 * 60
const first = Date.UTC(2026, 11, 6) / 1000
export const replayStart = first + 7 * day - window5
export const replayEnd = replayStart + window5

// A separate, explicitly fictional example. Its three bars do not extend
// the regular replay history or any exchange series.
export const taggedStart = Date.UTC(2026, 11, 13, 12) / 1000
export const taggedTrades: ChartTrade[] = [
  [0,100],[120,102],[240,101],
  [300,101],[420,102],[540,98],
  [600,97],[720,96],[840,104],
].map(([t, price], index) => ({t:taggedStart+t!,price:price!,milliUnits:500+250*index}))
export const taggedSteps = [300,600,840,900] as const

type ChartTape = { trades: ChartTrade[]; replay: ChartTrade[]; archive: ChartTrade[] }

/** Six explicit time slots, not an inferred OHLC path. An omitted time slot is
 * simply no simulated trade. The closed-form background keeps the tape small;
 * only the chosen pair is loaded and all views read the exact same records. */
export function classroomTape(pair: ChartPair, includeArchive = true): ChartTape {
  const cents = (p: number) => Math.round(p * 100) / 100
  const index = chartPairs.indexOf(pair)
  const times = [14, 57, 115, 172, 231, 287] as const
  const previous = [] as ChartTrade[]
  const count = (replayStart - first) / window5
  const wobble = (i: number, slot: number) => {
    const n = Math.imul(i + 1, 1597334677) ^ Math.imul(slot + 1 + index * 11, 3812015801)
    return ((Math.imul(n ^ (n >>> 16), 0x45d9f3b) >>> 0) % 1000) / 999
  }
  let last: number = pair.price
  for (let i = 0; i < count; i++) {
    const t = first + i * window5
    const progress = (i + 1) / count
    const wave = Math.sin(i / 89 + index) * .007 + Math.sin(i / 224 + index * 2) * .01 + Math.sin(i / 17) * .003
    const late = Math.max(0, (progress - .956) / .044) * (index === 0 ? -.017 : index === 1 ? .021 : -.006)
    const next = pair.price * (1 + pair.bias * progress + wave + late)
    for (let slot = 0; slot < times.length; slot++) {
      // Not a continuous interpolation: each timestamp is one independent
      // synthetic observation around the bucket's movement.
      const base = slot === 0 ? last * (1 + (wobble(i,slot) - .5) * .0005) : slot === 5 ? next
        : last + (next - last) * slot / 5 + pair.price * (wobble(i,slot) - .5) * .004
      previous.push({ t: t + times[slot], price: cents(base), milliUnits: 40 + Math.round(wobble(i,slot+8) * 5520) })
    }
    last = next
  }
  // Different tapes fall in different orders, so replay does not teach a
  // made-up convention that every candle must touch an extreme first.
  const moves = pair.path === 'high-first'
    ? [0, .008, .001, -.006, -.003, -.004]
    : [0, -.007, -.002, .006, .004, .005]
  const replay = times.map((delta, i) => ({ t: replayStart + delta, price: cents(last + pair.price * moves[i]),
    milliUnits: [1000, 1900, 660, 2400, 1810, 900][i] }))
  // Older fictional observations are intentionally sparser than the recent
  // week. Keep exact trade timestamps (never invent minute candles or fills).
  const since = Date.UTC(2026, 0, 1) / 1000
  const archive: ChartTrade[] = []
  const slots = (first - since) / (4 * hour)
  for (let j = 0; includeArchive && j < slots; j++) {
    const at = since + j * 4 * hour
    const mid = (k: number) => pair.price * (1 + (1 - k/slots) *
      (.075 * Math.sin(k/91 + index) + .065 * Math.sin(k/231) - pair.bias * 2))
    const o = mid(j), c = mid(j+1)
    const heights = [o, Math.max(o,c) * (1.002+wobble(j,2)*.006),
      Math.min(o,c) * (.998-wobble(j,3)*.006), c]
    const px = j%2 ? [heights[0], heights[2], heights[1], heights[3]] : heights
    for (let k=0; k<4; k++) archive.push({ t:at + k*hour + 7, price:cents(px[k]),
      milliUnits:300 + Math.round(wobble(j,k+11)*3700) })
  }
  return { trades:[...previous, ...replay], replay, archive }
}

/** First/max/min/last observed price in each bucket. An empty interval is not
 * a candle. Closed intervals can contain gaps and do not imply trades were
 * observed at either boundary. Input is strictly ordered by UTC timestamp. */
export function chartCandles(trades: readonly ChartTrade[], frame: ChartFrame, through: number): ChartCandle[] {
  const duration = frame * 60
  const rows: ChartCandle[] = []
  for (const { t, price, milliUnits } of trades) {
    if (t > through) break
    // Weekly candles begin Monday 00:00 UTC, not epoch Thursday.
    const anchor = frame === 10080 ? 4 * day : 0
    const month = frame === monthFrame ? new Date(t * 1000) : null
    const start = month ? Date.UTC(month.getUTCFullYear(), month.getUTCMonth(), 1) / 1000
      : Math.floor((t - anchor) / duration) * duration + anchor
    const end = month ? Date.UTC(month.getUTCFullYear(),month.getUTCMonth()+1,1) / 1000 : start+duration
    const tail = rows[rows.length - 1]
    if (!tail || tail.start !== start) {
      rows.push({ start, end, open:price, high:price, low:price, close:price,
        samples:1, milliVolume:milliUnits, complete:through >= end })
    } else {
      tail.high = Math.max(tail.high,price)
      tail.low = Math.min(tail.low,price)
      tail.close = price
      tail.milliVolume += milliUnits
      tail.samples++
    }
  }
  return rows
}

type Pattern = {
  title: string; question: string; samples: number[][]; choices: [string,string,string]; right: number;
  hint: string; why: string
}
// Different fictional examples, fully disclosed OHLC from the order shown
// in each sample. Their names describe shapes, never an expected return.
export const candlePatterns: Pattern[] = [
  { title:'Doji', question:'Which description fits this candle best?', samples:[[105, 112, 98, 105]],
    choices:['Doji · open and close meet','Long body','Two matching lows'], right:0,
    hint:'Compare only the opening and closing prices first.',
    why:'The open and close are both 105, despite trades at 112 and 98. Near-equal open and close are also often called doji. It does not tell you which extreme happened first.' },
  { title:'Long body', question:'What stands out about the second candle?', samples:[[104, 106, 101, 102],[102, 101, 112, 111]],
    choices:['Close finished near the open','Body spans most of its range','Both candles share a low'], right:1,
    hint:'The body is |close − open|. The whole range is high − low.',
    why:'The second candle’s body is 9 within an 11-point range, and it is wider than the first body. “Long” is relative to the candle’s range and the candles around it.' },
  { title:'Tweezer bottom', question:'Which two-candle shape does this pair show?', samples:[[109, 111, 98, 101],[101, 98, 107, 106]],
    choices:['Doji','Both candles close at the same price','Tweezer bottom · matching lows'], right:2,
    hint:'Compare the ends of the two lower wicks.',
    why:'The wicks both reach 98, while the closes are 101 and 106. These two candles look like a tweezer bottom; context matters, and the label cannot guarantee a bounce.' },
  { title:'Engulfing body', question:'Which area does the second candle cover?', samples:[[109, 116, 100, 104],[102, 101, 112, 111]],
    choices:['The entire high-to-low range of the first','The first candle’s body, not both wicks','Neither the first body nor its wicks'], right:1,
    hint:'Compare the two open-to-close spans, not the highs and lows.',
    why:'The first body runs from 104 to 109, entirely inside the second body’s 102 to 111. The first high of 116 still extends higher. The “engulfing” label is about the bodies.' },
  { title:'Three advancing closes', question:'What can you conclude about these three candles?', samples:[[99, 97, 106, 105],[103, 102, 110, 109],[107, 106, 115, 114]],
    choices:['The next candle must close higher','Closes go 105 → 109 → 114','All three candles opened at the same price'], right:1,
    hint:'Read the closing level of each candle from left to right.',
    why:'Closes rose for this three-candle sample. That describes this sequence, not the next candle. A larger chart can still show a decline.' },
  { title:'Three-candle turn', question:'Which description stays within the evidence?', samples:[[114, 116, 101, 103],[102, 105, 99, 101],[102, 100, 113, 112]],
    choices:['A small middle body sits between a decline and a rebound','An up close proves buying must continue','The middle candle had no trades'], right:0,
    hint:'Look at the size and direction of all three bodies.',
    why:'This morning-star-style example has a down candle, a small body, then an up candle that closes into the first body. Some definitions require gaps; the shape does not decide what happens next.' },
]

export function exampleCandles(pattern: Pattern) {
  return chartCandles(pattern.samples.flatMap((samples,i) => samples.map((price,j) => (
    { t:first + i * window5 + (j+1) * 15, price, milliUnits:0 }
  ))), 5, first + pattern.samples.length * window5)
}
