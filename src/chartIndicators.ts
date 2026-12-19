// Technical indicator calculations for Chart Lab.
// Optional overlays and sub-panes — price action remains the main focus.

export function calcSMA(closes: readonly number[], period: number): (number | null)[] {
  const out: (number | null)[] = new Array(closes.length).fill(null)
  if (period <= 0 || closes.length < period) return out
  let sum = 0
  for (let i = 0; i < closes.length; i++) {
    sum += closes[i]!
    if (i >= period) sum -= closes[i - period]!
    if (i >= period - 1) out[i] = sum / period
  }
  return out
}

export function calcEMA(closes: readonly number[], period: number): (number | null)[] {
  const out: (number | null)[] = new Array(closes.length).fill(null)
  if (period <= 0 || closes.length < period) return out
  const k = 2 / (period + 1)
  let sum = 0
  for (let i = 0; i < period; i++) sum += closes[i]!
  let prev = sum / period
  out[period - 1] = prev
  for (let i = period; i < closes.length; i++) {
    prev = (closes[i]! - prev) * k + prev
    out[i] = prev
  }
  return out
}

export type BollingerPoint = { upper: number; middle: number; lower: number } | null

export function calcBollinger(closes: readonly number[], period = 20, mult = 2): BollingerPoint[] {
  const out: BollingerPoint[] = new Array(closes.length).fill(null)
  if (period <= 1 || closes.length < period) return out
  for (let i = period - 1; i < closes.length; i++) {
    let sum = 0
    for (let j = i - period + 1; j <= i; j++) sum += closes[j]!
    const mean = sum / period
    let sq = 0
    for (let j = i - period + 1; j <= i; j++) {
      const d = closes[j]! - mean
      sq += d * d
    }
    const sd = Math.sqrt(sq / period)
    out[i] = { upper: mean + mult * sd, middle: mean, lower: mean - mult * sd }
  }
  return out
}

export function calcRSI(closes: readonly number[], period = 14): (number | null)[] {
  const out: (number | null)[] = new Array(closes.length).fill(null)
  if (closes.length <= period) return out
  let gains = 0, losses = 0
  for (let i = 1; i <= period; i++) {
    const d = closes[i]! - closes[i - 1]!
    if (d >= 0) gains += d
    else losses -= d
  }
  let avgGain = gains / period
  let avgLoss = losses / period
  out[period] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss)
  for (let i = period + 1; i < closes.length; i++) {
    const d = closes[i]! - closes[i - 1]!
    const g = d > 0 ? d : 0
    const l = d < 0 ? -d : 0
    avgGain = (avgGain * (period - 1) + g) / period
    avgLoss = (avgLoss * (period - 1) + l) / period
    out[i] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss)
  }
  return out
}

export type MACDPoint = { macd: number; signal: number | null; hist: number | null } | null

export function calcMACD(closes: readonly number[], fast = 12, slow = 26, signalPeriod = 9): MACDPoint[] {
  const out: MACDPoint[] = new Array(closes.length).fill(null)
  const emaFast = calcEMA(closes, fast)
  const emaSlow = calcEMA(closes, slow)
  const macdLine: number[] = []
  const macdIdx: number[] = []
  for (let i = 0; i < closes.length; i++) {
    const f = emaFast[i], s = emaSlow[i]
    if (f !== null && s !== null) {
      macdLine.push(f - s)
      macdIdx.push(i)
    }
  }
  const sig = calcEMA(macdLine, signalPeriod)
  for (let j = 0; j < macdIdx.length; j++) {
    const idx = macdIdx[j]!
    const m = macdLine[j]!
    const s = sig[j] ?? null
    out[idx] = { macd: m, signal: s, hist: s !== null ? m - s : null }
  }
  return out
}
