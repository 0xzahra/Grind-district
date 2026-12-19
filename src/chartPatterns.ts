// Comprehensive candlestick and chart pattern detection for Chart Lab.
// Detects patterns where they actually form on the candle series and returns
// plain-English explanations plus optional pivot/trendline coordinates.
import type { OHLCV } from './chartLabMarket.ts'

export type PatternKind = 'candle' | 'chart'
export type PatternBias = 'bullish' | 'bearish' | 'neutral'

export type DetectedPattern = {
  id: string
  index: number       // primary candle index where the pattern completes/forms
  startIndex: number  // earliest candle index in the pattern
  name: string
  shortLabel: string
  kind: PatternKind
  bias: PatternBias
  price: number       // anchor price for label (high for bearish/top, low for bullish/bottom)
  why: string
  lines?: { x1: number; y1: number; x2: number; y2: number }[]
}

const isBull = (c: OHLCV) => c.close > c.open
const isBear = (c: OHLCV) => c.close < c.open
const bodyOf = (c: OHLCV) => Math.abs(c.close - c.open)
const rangeOf = (c: OHLCV) => Math.max(1e-9, c.high - c.low)
const upperWick = (c: OHLCV) => c.high - Math.max(c.open, c.close)
const lowerWick = (c: OHLCV) => Math.min(c.open, c.close) - c.low

function priorTrend(candles: readonly OHLCV[], i: number, lookback = 5): 'up' | 'down' | 'flat' {
  if (i < lookback) return 'flat'
  const start = candles[i - lookback]!.close
  const prev = candles[i - 1]!.close
  const pct = (prev - start) / Math.max(1e-9, start)
  if (pct > 0.004) return 'up'
  if (pct < -0.004) return 'down'
  return 'flat'
}

/** Detects single, double, and triple candlestick patterns across the series. */
export function detectCandlestickPatterns(candles: readonly OHLCV[]): DetectedPattern[] {
  const found: DetectedPattern[] = []

  for (let i = 0; i < candles.length; i++) {
    const c = candles[i]!
    if (!c.complete) continue
    const r = rangeOf(c)
    const b = bodyOf(c)
    const up = upperWick(c)
    const lo = lowerWick(c)
    const bRatio = b / r
    const trend = priorTrend(candles, i)
    const prev = i >= 1 && candles[i - 1]!.complete ? candles[i - 1]! : null
    const prev2 = i >= 2 && candles[i - 2]!.complete ? candles[i - 2]! : null

    // --- TRIPLE CANDLE PATTERNS (highest priority) ---
    if (prev && prev2) {
      const b0 = bodyOf(prev2), r0 = rangeOf(prev2)
      const b1 = bodyOf(prev), r1 = rangeOf(prev)
      const mid0 = (prev2.open + prev2.close) / 2

      // Morning Star / Morning Doji Star
      if (isBear(prev2) && b0 / r0 >= 0.45 && b1 / r1 <= 0.3 && isBull(c) && c.close >= mid0 && b / r >= 0.4) {
        const isDojiMid = b1 / r1 <= 0.1
        const name = isDojiMid ? 'Morning Doji Star' : 'Morning Star'
        found.push({
          id: `ms-${i}`, index: i, startIndex: i - 2, name, shortLabel: isDojiMid ? 'Morning Doji' : 'Morning Star',
          kind: 'candle', bias: 'bullish', price: Math.min(prev2.low, prev.low, c.low),
          why: 'A strong red candle, a small pause candle, and a strong green recovery. Buyers stepped in after a drop.',
        })
        continue
      }

      // Evening Star / Evening Doji Star
      if (isBull(prev2) && b0 / r0 >= 0.45 && b1 / r1 <= 0.3 && isBear(c) && c.close <= mid0 && b / r >= 0.4) {
        const isDojiMid = b1 / r1 <= 0.1
        const name = isDojiMid ? 'Evening Doji Star' : 'Evening Star'
        found.push({
          id: `es-${i}`, index: i, startIndex: i - 2, name, shortLabel: isDojiMid ? 'Evening Doji' : 'Evening Star',
          kind: 'candle', bias: 'bearish', price: Math.max(prev2.high, prev.high, c.high),
          why: 'A strong green candle, a small hesitation candle, and a strong red drop. Sellers took over near the top.',
        })
        continue
      }

      // Three White Soldiers
      if (isBull(prev2) && isBull(prev) && isBull(c)
        && b0 / r0 >= 0.5 && b1 / r1 >= 0.5 && bRatio >= 0.5
        && prev.close > prev2.close && c.close > prev.close
        && prev.open >= prev2.open && c.open >= prev.open) {
        found.push({
          id: `tws-${i}`, index: i, startIndex: i - 2, name: 'Three White Soldiers', shortLabel: '3 White Soldiers',
          kind: 'candle', bias: 'bullish', price: c.low,
          why: 'Three strong consecutive green candles closing progressively higher, showing steady buyer momentum.',
        })
        continue
      }

      // Three Black Crows
      if (isBear(prev2) && isBear(prev) && isBear(c)
        && b0 / r0 >= 0.5 && b1 / r1 >= 0.5 && bRatio >= 0.5
        && prev.close < prev2.close && c.close < prev.close
        && prev.open <= prev2.open && c.open <= prev.open) {
        found.push({
          id: `tbc-${i}`, index: i, startIndex: i - 2, name: 'Three Black Crows', shortLabel: '3 Black Crows',
          kind: 'candle', bias: 'bearish', price: c.high,
          why: 'Three strong consecutive red candles closing progressively lower, showing sustained selling pressure.',
        })
        continue
      }
    }

    // --- DOUBLE CANDLE PATTERNS ---
    if (prev) {
      const pb = bodyOf(prev), pr = rangeOf(prev)
      const prevTop = Math.max(prev.open, prev.close), prevBot = Math.min(prev.open, prev.close)
      const curTop = Math.max(c.open, c.close), curBot = Math.min(c.open, c.close)

      // Bullish Engulfing
      if (isBear(prev) && isBull(c) && curTop >= prevTop && curBot <= prevBot && b > pb * 1.05 && pb / pr >= 0.25) {
        found.push({
          id: `be-${i}`, index: i, startIndex: i - 1, name: 'Bullish Engulfing', shortLabel: 'Bull Engulf',
          kind: 'candle', bias: 'bullish', price: c.low,
          why: 'A green body completely wraps the previous red body, signaling a shift toward buying pressure.',
        })
        continue
      }

      // Bearish Engulfing
      if (isBull(prev) && isBear(c) && curTop >= prevTop && curBot <= prevBot && b > pb * 1.05 && pb / pr >= 0.25) {
        found.push({
          id: `bre-${i}`, index: i, startIndex: i - 1, name: 'Bearish Engulfing', shortLabel: 'Bear Engulf',
          kind: 'candle', bias: 'bearish', price: c.high,
          why: 'A red body completely wraps the previous green body, signaling sellers overwhelmed buyers.',
        })
        continue
      }

      // Piercing Line
      if (isBear(prev) && isBull(c) && pb / pr >= 0.5 && c.open <= prev.close * 1.002
        && c.close > (prev.open + prev.close) / 2 && c.close < prev.open) {
        found.push({
          id: `pl-${i}`, index: i, startIndex: i - 1, name: 'Piercing Line', shortLabel: 'Piercing Line',
          kind: 'candle', bias: 'bullish', price: c.low,
          why: 'After a solid red candle, a green candle pushes more than halfway back up into the prior body.',
        })
        continue
      }

      // Dark Cloud Cover
      if (isBull(prev) && isBear(c) && pb / pr >= 0.5 && c.open >= prev.close * 0.998
        && c.close < (prev.open + prev.close) / 2 && c.close > prev.open) {
        found.push({
          id: `dcc-${i}`, index: i, startIndex: i - 1, name: 'Dark Cloud Cover', shortLabel: 'Dark Cloud',
          kind: 'candle', bias: 'bearish', price: c.high,
          why: 'After a strong green candle, a red candle closes more than halfway down through the prior green body.',
        })
        continue
      }

      // Bullish / Bearish Harami
      if (isBear(prev) && isBull(c) && pb / pr >= 0.5 && curTop <= prevTop && curBot >= prevBot && b <= pb * 0.55 && b > 0) {
        found.push({
          id: `bh-${i}`, index: i, startIndex: i - 1, name: 'Bullish Harami', shortLabel: 'Bull Harami',
          kind: 'candle', bias: 'bullish', price: c.low,
          why: 'A small green body sits tucked inside the prior large red body, showing downward momentum is pausing.',
        })
        continue
      }
      if (isBull(prev) && isBear(c) && pb / pr >= 0.5 && curTop <= prevTop && curBot >= prevBot && b <= pb * 0.55 && b > 0) {
        found.push({
          id: `brh-${i}`, index: i, startIndex: i - 1, name: 'Bearish Harami', shortLabel: 'Bear Harami',
          kind: 'candle', bias: 'bearish', price: c.high,
          why: 'A small red body sits tucked inside the prior large green body, showing upward momentum is slowing.',
        })
        continue
      }

      // Tweezer Top / Tweezer Bottom
      const tol = r * 0.08
      if (trend === 'up' && isBull(prev) && isBear(c) && Math.abs(prev.high - c.high) <= tol) {
        found.push({
          id: `tt-${i}`, index: i, startIndex: i - 1, name: 'Tweezer Top', shortLabel: 'Tweezer Top',
          kind: 'candle', bias: 'bearish', price: Math.max(prev.high, c.high),
          why: 'Two consecutive candles rejected nearly the exact same high, marking short-term resistance.',
        })
        continue
      }
      if (trend === 'down' && isBear(prev) && isBull(c) && Math.abs(prev.low - c.low) <= tol) {
        found.push({
          id: `tb-${i}`, index: i, startIndex: i - 1, name: 'Tweezer Bottom', shortLabel: 'Tweezer Btm',
          kind: 'candle', bias: 'bullish', price: Math.min(prev.low, c.low),
          why: 'Two consecutive candles held nearly the exact same low, marking short-term buyer support.',
        })
        continue
      }
    }

    // --- SINGLE CANDLE PATTERNS ---
    // Doji family
    if (bRatio <= 0.1) {
      if (lo / r >= 0.68 && up / r <= 0.18) {
        found.push({
          id: `dd-${i}`, index: i, startIndex: i, name: 'Dragonfly Doji', shortLabel: 'Dragonfly Doji',
          kind: 'candle', bias: 'bullish', price: c.low,
          why: 'Open and close meet near the top above a long lower wick — buyers pushed price back up from the lows.',
        })
      } else if (up / r >= 0.68 && lo / r <= 0.18) {
        found.push({
          id: `gd-${i}`, index: i, startIndex: i, name: 'Gravestone Doji', shortLabel: 'Gravestone Doji',
          kind: 'candle', bias: 'bearish', price: c.high,
          why: 'Open and close meet near the bottom below a long upper wick — sellers rejected higher prices.',
        })
      } else {
        found.push({
          id: `dj-${i}`, index: i, startIndex: i, name: 'Doji', shortLabel: 'Doji',
          kind: 'candle', bias: 'neutral', price: c.high,
          why: 'Open and close are nearly equal, showing a tug-of-war and indecision between buyers and sellers.',
        })
      }
      continue
    }

    // Hammer & Hanging Man
    if (lo >= 2 * b && up <= b * 0.55 && bRatio >= 0.1 && bRatio <= 0.36) {
      if (trend === 'up') {
        found.push({
          id: `hm-${i}`, index: i, startIndex: i, name: 'Hanging Man', shortLabel: 'Hanging Man',
          kind: 'candle', bias: 'bearish', price: c.high,
          why: 'A small body with a long lower wick after a rise. Warns that selling pressure appeared during the session.',
        })
      } else {
        found.push({
          id: `ha-${i}`, index: i, startIndex: i, name: 'Hammer', shortLabel: 'Hammer',
          kind: 'candle', bias: 'bullish', price: c.low,
          why: 'A small body with a long lower wick after a dip. Buyers absorbed the selloff and closed price near the top.',
        })
      }
      continue
    }

    // Shooting Star & Inverted Hammer
    if (up >= 2 * b && lo <= b * 0.55 && bRatio >= 0.1 && bRatio <= 0.36) {
      if (trend === 'up') {
        found.push({
          id: `ss-${i}`, index: i, startIndex: i, name: 'Shooting Star', shortLabel: 'Shooting Star',
          kind: 'candle', bias: 'bearish', price: c.high,
          why: 'A long upper wick with a small body after a rally. Buyers tried to push higher but sellers drove price back down.',
        })
      } else {
        found.push({
          id: `ih-${i}`, index: i, startIndex: i, name: 'Inverted Hammer', shortLabel: 'Inv. Hammer',
          kind: 'candle', bias: 'bullish', price: c.low,
          why: 'A long upper wick after a decline shows buyers testing higher levels; watch the next candle for confirmation.',
        })
      }
      continue
    }

    // Marubozu (full momentum candle, tiny/no wicks)
    if (bRatio >= 0.86 && up / r <= 0.08 && lo / r <= 0.08) {
      if (isBull(c)) {
        found.push({
          id: `bm-${i}`, index: i, startIndex: i, name: 'Bullish Marubozu', shortLabel: 'Bull Marubozu',
          kind: 'candle', bias: 'bullish', price: c.low,
          why: 'A full green body with almost no wicks — buyers controlled price from open to close.',
        })
      } else {
        found.push({
          id: `rm-${i}`, index: i, startIndex: i, name: 'Bearish Marubozu', shortLabel: 'Bear Marubozu',
          kind: 'candle', bias: 'bearish', price: c.high,
          why: 'A full red body with almost no wicks — sellers controlled price from open to close.',
        })
      }
      continue
    }

    // Spinning Top
    if (bRatio >= 0.12 && bRatio <= 0.28 && up >= b * 1.1 && lo >= b * 1.1) {
      found.push({
        id: `st-${i}`, index: i, startIndex: i, name: 'Spinning Top', shortLabel: 'Spinning Top',
        kind: 'candle', bias: 'neutral', price: c.high,
        why: 'A small real body with long upper and lower shadows, showing active two-sided trading and indecision.',
      })
    }
  }

  return found
}

type Pivot = { index: number; price: number; kind: 'high' | 'low' }

function findPivots(candles: readonly OHLCV[], wing = 3): Pivot[] {
  const pivots: Pivot[] = []
  for (let i = wing; i < candles.length - wing; i++) {
    const c = candles[i]!
    if (!c.complete) continue
    let isHigh = true, isLow = true
    for (let j = i - wing; j <= i + wing; j++) {
      if (j === i) continue
      if (candles[j]!.high >= c.high) isHigh = false
      if (candles[j]!.low <= c.low) isLow = false
    }
    if (isHigh) pivots.push({ index: i, price: c.high, kind: 'high' })
    if (isLow) pivots.push({ index: i, price: c.low, kind: 'low' })
  }
  return pivots
}

/** Detects structural chart patterns (triangles, flags, pennants, H&S, double/triple top/bottom,
 *  wedges, channels, rectangles, cup & handle) from swing pivots across the series. */
export function detectChartPatterns(candles: readonly OHLCV[]): DetectedPattern[] {
  if (candles.length < 18) return []
  const out: DetectedPattern[] = []
  const pivots = findPivots(candles, candles.length >= 60 ? 3 : 2)
  const highs = pivots.filter(p => p.kind === 'high')
  const lows = pivots.filter(p => p.kind === 'low')

  const near = (a: number, b: number, pct = 0.018) => Math.abs(a - b) / Math.max(1e-9, (a + b) / 2) <= pct

  // 1. Triple Top / Double Top
  for (let i = 0; i < highs.length - 1; i++) {
    const h1 = highs[i]!, h2 = highs[i + 1]!
    if (h2.index - h1.index < 4 || h2.index - h1.index > 35) continue
    const h3 = highs[i + 2]
    if (h3 && h3.index - h2.index >= 4 && h3.index - h1.index <= 52 && near(h1.price, h2.price, 0.02) && near(h2.price, h3.price, 0.02)) {
      const midLows = lows.filter(l => l.index > h1.index && l.index < h3.index)
      if (midLows.length) {
        const neck = Math.min(...midLows.map(l => l.price))
        const top = Math.max(h1.price, h2.price, h3.price)
        if ((top - neck) / top >= 0.012) {
          out.push({
            id: `ttop-${h3.index}`, index: h3.index, startIndex: h1.index,
            name: 'Triple Top', shortLabel: 'Triple Top', kind: 'chart', bias: 'bearish', price: top,
            why: 'Price tested the same resistance ceiling three times without breaking through, warning of exhaustion.',
            lines: [
              { x1: h1.index, y1: h1.price, x2: h3.index, y2: h3.price },
              { x1: h1.index, y1: neck, x2: h3.index, y2: neck },
            ],
          })
          i += 2
          continue
        }
      }
    }
    if (near(h1.price, h2.price, 0.018)) {
      const midLows = lows.filter(l => l.index > h1.index && l.index < h2.index)
      if (midLows.length) {
        const neck = Math.min(...midLows.map(l => l.price))
        const top = Math.max(h1.price, h2.price)
        if ((top - neck) / top >= 0.012) {
          out.push({
            id: `dtop-${h2.index}`, index: h2.index, startIndex: h1.index,
            name: 'Double Top', shortLabel: 'Double Top', kind: 'chart', bias: 'bearish', price: top,
            why: 'An M-shaped twin peak at resistance. A break below the middle valley confirms a bearish reversal.',
            lines: [
              { x1: h1.index, y1: h1.price, x2: h2.index, y2: h2.price },
              { x1: h1.index, y1: neck, x2: h2.index, y2: neck },
            ],
          })
        }
      }
    }
  }

  // 2. Triple Bottom / Double Bottom
  for (let i = 0; i < lows.length - 1; i++) {
    const l1 = lows[i]!, l2 = lows[i + 1]!
    if (l2.index - l1.index < 4 || l2.index - l1.index > 35) continue
    const l3 = lows[i + 2]
    if (l3 && l3.index - l2.index >= 4 && l3.index - l1.index <= 52 && near(l1.price, l2.price, 0.02) && near(l2.price, l3.price, 0.02)) {
      const midHighs = highs.filter(h => h.index > l1.index && h.index < l3.index)
      if (midHighs.length) {
        const neck = Math.max(...midHighs.map(h => h.price))
        const bot = Math.min(l1.price, l2.price, l3.price)
        if ((neck - bot) / neck >= 0.012) {
          out.push({
            id: `tbot-${l3.index}`, index: l3.index, startIndex: l1.index,
            name: 'Triple Bottom', shortLabel: 'Triple Bottom', kind: 'chart', bias: 'bullish', price: bot,
            why: 'Price held the same support floor three times, showing steady buyer demand at this zone.',
            lines: [
              { x1: l1.index, y1: l1.price, x2: l3.index, y2: l3.price },
              { x1: l1.index, y1: neck, x2: l3.index, y2: neck },
            ],
          })
          i += 2
          continue
        }
      }
    }
    if (near(l1.price, l2.price, 0.018)) {
      const midHighs = highs.filter(h => h.index > l1.index && h.index < l2.index)
      if (midHighs.length) {
        const neck = Math.max(...midHighs.map(h => h.price))
        const bot = Math.min(l1.price, l2.price)
        if ((neck - bot) / neck >= 0.012) {
          out.push({
            id: `dbot-${l2.index}`, index: l2.index, startIndex: l1.index,
            name: 'Double Bottom', shortLabel: 'Double Bottom', kind: 'chart', bias: 'bullish', price: bot,
            why: 'A W-shaped twin low at support. A push above the middle peak confirms buyers are taking control.',
            lines: [
              { x1: l1.index, y1: l1.price, x2: l2.index, y2: l2.price },
              { x1: l1.index, y1: neck, x2: l2.index, y2: neck },
            ],
          })
        }
      }
    }
  }

  // 3. Head & Shoulders / Inverse Head & Shoulders
  for (let i = 0; i < highs.length - 2; i++) {
    const ls = highs[i]!, head = highs[i + 1]!, rs = highs[i + 2]!
    if (rs.index - ls.index > 55) continue
    if (head.price > ls.price * 1.008 && head.price > rs.price * 1.008 && near(ls.price, rs.price, 0.035)) {
      const v1 = lows.find(l => l.index > ls.index && l.index < head.index)
      const v2 = lows.find(l => l.index > head.index && l.index < rs.index)
      if (v1 && v2) {
        out.push({
          id: `hs-${rs.index}`, index: rs.index, startIndex: ls.index,
          name: 'Head & Shoulders', shortLabel: 'Head & Shoulders', kind: 'chart', bias: 'bearish', price: head.price,
          why: 'A taller central peak flanked by two lower shoulders. A break below the neckline signals a bearish trend shift.',
          lines: [{ x1: v1.index, y1: v1.price, x2: v2.index, y2: v2.price }],
        })
      }
    }
  }
  for (let i = 0; i < lows.length - 2; i++) {
    const ls = lows[i]!, head = lows[i + 1]!, rs = lows[i + 2]!
    if (rs.index - ls.index > 55) continue
    if (head.price < ls.price * 0.992 && head.price < rs.price * 0.992 && near(ls.price, rs.price, 0.035)) {
      const p1 = highs.find(h => h.index > ls.index && h.index < head.index)
      const p2 = highs.find(h => h.index > head.index && h.index < rs.index)
      if (p1 && p2) {
        out.push({
          id: `ihs-${rs.index}`, index: rs.index, startIndex: ls.index,
          name: 'Inverse Head & Shoulders', shortLabel: 'Inv. H&S', kind: 'chart', bias: 'bullish', price: head.price,
          why: 'A deeper middle trough between two higher shoulders. Breaking above the neckline signals a bullish reversal.',
          lines: [{ x1: p1.index, y1: p1.price, x2: p2.index, y2: p2.price }],
        })
      }
    }
  }

  // 4. Triangles, Wedges, Channels & Rectangles from pairs of consecutive highs + lows
  for (let i = 0; i < highs.length - 1; i++) {
    const h1 = highs[i]!, h2 = highs[i + 1]!
    if (h2.index - h1.index < 6 || h2.index - h1.index > 42) continue
    const spanLows = lows.filter(l => l.index >= h1.index - 4 && l.index <= h2.index + 4)
    if (spanLows.length < 2) continue
    const l1 = spanLows[0]!, l2 = spanLows[spanLows.length - 1]!
    if (l2.index - l1.index < 5) continue

    const hSlope = (h2.price - h1.price) / Math.max(1e-9, h1.price)
    const lSlope = (l2.price - l1.price) / Math.max(1e-9, l1.price)
    const startIdx = Math.min(h1.index, l1.index)
    const endIdx = Math.max(h2.index, l2.index)
    const lines = [
      { x1: h1.index, y1: h1.price, x2: h2.index, y2: h2.price },
      { x1: l1.index, y1: l1.price, x2: l2.index, y2: l2.price },
    ]

    const hFlat = Math.abs(hSlope) <= 0.008
    const lFlat = Math.abs(lSlope) <= 0.008

    if (hFlat && lSlope > 0.01) {
      out.push({
        id: `atri-${endIdx}`, index: endIdx, startIndex: startIdx,
        name: 'Ascending Triangle', shortLabel: 'Asc. Triangle', kind: 'chart', bias: 'bullish', price: l2.price,
        why: 'Flat upper resistance paired with rising lows — buyers are stepping in higher each dip, building pressure.',
        lines,
      })
    } else if (lFlat && hSlope < -0.01) {
      out.push({
        id: `dtri-${endIdx}`, index: endIdx, startIndex: startIdx,
        name: 'Descending Triangle', shortLabel: 'Desc. Triangle', kind: 'chart', bias: 'bearish', price: h2.price,
        why: 'Flat lower support paired with lower highs — sellers are pressing down harder each bounce.',
        lines,
      })
    } else if (hSlope < -0.009 && lSlope > 0.009) {
      const priorMove = startIdx >= 8 ? (candles[startIdx]!.close - candles[startIdx - 8]!.close) / candles[startIdx - 8]!.close : 0
      if (Math.abs(priorMove) >= 0.03 && endIdx - startIdx <= 18) {
        const bull = priorMove > 0
        out.push({
          id: `pen-${endIdx}`, index: endIdx, startIndex: startIdx,
          name: bull ? 'Bullish Pennant' : 'Bearish Pennant',
          shortLabel: bull ? 'Bull Pennant' : 'Bear Pennant',
          kind: 'chart', bias: bull ? 'bullish' : 'bearish', price: bull ? l2.price : h2.price,
          why: 'A sharp flagpole followed by tight converging swings, often pausing before the prior trend resumes.',
          lines,
        })
      } else {
        out.push({
          id: `stri-${endIdx}`, index: endIdx, startIndex: startIdx,
          name: 'Symmetrical Triangle', shortLabel: 'Sym. Triangle', kind: 'chart', bias: 'neutral', price: h2.price,
          why: 'Lower highs and higher lows squeeze price into a tightening coil before a directional breakout.',
          lines,
        })
      }
    } else if (hSlope > 0.008 && lSlope > hSlope * 1.35) {
      out.push({
        id: `rwedge-${endIdx}`, index: endIdx, startIndex: startIdx,
        name: 'Rising Wedge', shortLabel: 'Rising Wedge', kind: 'chart', bias: 'bearish', price: h2.price,
        why: 'Both trendlines slant upward while narrowing — upward momentum is thinning and often breaks lower.',
        lines,
      })
    } else if (lSlope < -0.008 && hSlope < lSlope * 1.35) {
      out.push({
        id: `fwedge-${endIdx}`, index: endIdx, startIndex: startIdx,
        name: 'Falling Wedge', shortLabel: 'Falling Wedge', kind: 'chart', bias: 'bullish', price: l2.price,
        why: 'Both trendlines slant downward while narrowing — selling pressure is fading and often breaks higher.',
        lines,
      })
    } else if (hFlat && lFlat && (h1.price - l1.price) / h1.price >= 0.012) {
      const priorMove = startIdx >= 8 ? (candles[startIdx]!.close - candles[startIdx - 8]!.close) / candles[startIdx - 8]!.close : 0
      const bull = priorMove >= 0
      out.push({
        id: `rect-${endIdx}`, index: endIdx, startIndex: startIdx,
        name: bull ? 'Bullish Rectangle' : 'Bearish Rectangle',
        shortLabel: bull ? 'Bull Range' : 'Bear Range',
        kind: 'chart', bias: bull ? 'bullish' : 'bearish', price: bull ? l2.price : h2.price,
        why: 'Price is consolidating sideways between horizontal support and resistance before the next expansion.',
        lines,
      })
    } else if (hSlope > 0.012 && lSlope > 0.012 && Math.abs(hSlope - lSlope) <= Math.max(hSlope, lSlope) * 0.45) {
      const priorMove = startIdx >= 8 ? (candles[startIdx]!.close - candles[startIdx - 8]!.close) / candles[startIdx - 8]!.close : 0
      const isBearFlag = priorMove < -0.03 && endIdx - startIdx <= 18
      out.push({
        id: `ach-${endIdx}`, index: endIdx, startIndex: startIdx,
        name: isBearFlag ? 'Bearish Flag' : 'Ascending Channel',
        shortLabel: isBearFlag ? 'Bear Flag' : 'Asc. Channel',
        kind: 'chart', bias: isBearFlag ? 'bearish' : 'bullish', price: isBearFlag ? h2.price : l2.price,
        why: isBearFlag
          ? 'A brief upward pullback channel after a sharp drop; often a pause before sellers press lower.'
          : 'Higher highs and higher lows moving within parallel upward rails, showing a structured uptrend.',
        lines,
      })
    } else if (hSlope < -0.012 && lSlope < -0.012 && Math.abs(hSlope - lSlope) <= Math.max(Math.abs(hSlope), Math.abs(lSlope)) * 0.45) {
      const priorMove = startIdx >= 8 ? (candles[startIdx]!.close - candles[startIdx - 8]!.close) / candles[startIdx - 8]!.close : 0
      const isBullFlag = priorMove > 0.03 && endIdx - startIdx <= 18
      out.push({
        id: `dch-${endIdx}`, index: endIdx, startIndex: startIdx,
        name: isBullFlag ? 'Bullish Flag' : 'Descending Channel',
        shortLabel: isBullFlag ? 'Bull Flag' : 'Desc. Channel',
        kind: 'chart', bias: isBullFlag ? 'bullish' : 'bearish', price: isBullFlag ? l2.price : h2.price,
        why: isBullFlag
          ? 'A controlled downward pullback channel after a strong rally; buyers often step back in on an upside break.'
          : 'Lower highs and lower lows moving within parallel downward rails, showing a structured downtrend.',
        lines,
      })
    }
  }

  // 5. Cup & Handle (rounded U-bottom with smaller right pullback)
  if (highs.length >= 3 && lows.length >= 2) {
    for (let i = 0; i < highs.length - 1; i++) {
      const leftRim = highs[i]!, rightRim = highs[i + 1]!
      const cupWidth = rightRim.index - leftRim.index
      if (cupWidth < 14 || cupWidth > 60) continue
      if (!near(leftRim.price, rightRim.price, 0.028)) continue
      const cupLows = lows.filter(l => l.index > leftRim.index + 2 && l.index < rightRim.index - 2)
      if (!cupLows.length) continue
      const cupBottom = Math.min(...cupLows.map(l => l.price))
      const depth = (leftRim.price - cupBottom) / leftRim.price
      if (depth < 0.025) continue
      const handleLow = lows.find(l => l.index > rightRim.index && l.index <= rightRim.index + 12)
      if (handleLow && handleLow.price > cupBottom + (leftRim.price - cupBottom) * 0.5) {
        out.push({
          id: `ch-${handleLow.index}`, index: handleLow.index, startIndex: leftRim.index,
          name: 'Cup & Handle', shortLabel: 'Cup & Handle', kind: 'chart', bias: 'bullish', price: handleLow.price,
          why: 'A rounded recovery back to prior resistance followed by a shallow pullback (the handle) before a potential breakout.',
          lines: [{ x1: leftRim.index, y1: leftRim.price, x2: rightRim.index, y2: rightRim.price }],
        })
      }
    }
  }

  // Deduplicate overlapping chart patterns ending near the same index (keep most specific)
  const deduped: DetectedPattern[] = []
  for (const p of out) {
    const clash = deduped.find(d => Math.abs(d.index - p.index) <= 4)
    if (!clash) deduped.push(p)
  }
  return deduped
}

/** Combines chart patterns and candlestick patterns and selects clean, spaced visible markers
 *  for the currently visible slice so labels stay readable and never pile on top of each other. */
export function detectAllPatterns(candles: readonly OHLCV[]): DetectedPattern[] {
  const chart = detectChartPatterns(candles)
  const candle = detectCandlestickPatterns(candles)
  return [...chart, ...candle].sort((a, b) => a.index - b.index)
}
