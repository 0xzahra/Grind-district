// Lesson content: all rights reserved, see LESSONS-LICENSE.md. Not covered by the MIT license.
// Hidden-future-candle pattern & process drills and searchable visual pattern cheat sheet
// for Grind District Trading Playground. All scenarios are clearly labeled synthetic practice data.

export type DrillPillar =
  | 'All'
  | 'Candlesticks'
  | 'Chart Patterns'
  | 'SMC'
  | 'Harmonics'
  | 'Risk & No-Trade'

export type DrillAction = 'Long' | 'Short' | 'No Trade'

export type DrillCandle = { o: number; h: number; l: number; c: number; v: number }

export type ChartOverlay = {
  kind: 'hline' | 'zone'
  label: string
  price?: number
  top?: number
  bottom?: number
  color: string
}

export type TradingDrill = {
  id: string
  pillar: Exclude<DrillPillar, 'All'>
  title: string
  context: string
  timeframe: string
  /** Candles shown before submission (future candles stay hidden) */
  visibleCandles: DrillCandle[]
  /** Candles revealed only after the player submits */
  futureCandles: DrillCandle[]
  overlays: ChartOverlay[]
  patternOptions: string[]
  correctPattern: number
  correctAction: DrillAction
  riskOptions: string[]
  correctRisk: number
  defaultEntry: number
  defaultStop: number
  outcomeNote: string
  processTakeaway: string
}

export const DRILL_PILLARS: DrillPillar[] = [
  'All',
  'Candlesticks',
  'Chart Patterns',
  'SMC',
  'Harmonics',
  'Risk & No-Trade',
]

export const TRADING_DRILLS: TradingDrill[] = [
  {
    id: 'hammer-support',
    pillar: 'Candlesticks',
    title: 'Hammer rejection at daily support',
    context: 'Synthetic 4H practice chart. Price pulled back steadily into a prior support shelf at 100.0 and printed a long lower wick closing near its high.',
    timeframe: '4H (Practice)',
    visibleCandles: [
      { o: 112, h: 113, l: 109, c: 110, v: 42 },
      { o: 110, h: 111, l: 107, c: 108, v: 48 },
      { o: 108, h: 108.5, l: 104.5, c: 105, v: 55 },
      { o: 105, h: 106, l: 102, c: 102.5, v: 62 },
      { o: 102.5, h: 103, l: 100.5, c: 101, v: 58 },
      { o: 101, h: 102.2, l: 97.4, c: 101.9, v: 94 },
    ],
    futureCandles: [
      { o: 101.9, h: 105.5, l: 101.4, c: 105.0, v: 88 },
      { o: 105.0, h: 108.2, l: 104.4, c: 107.6, v: 82 },
      { o: 107.6, h: 111.0, l: 107.0, c: 110.2, v: 79 },
    ],
    overlays: [{ kind: 'hline', label: 'Key Support 100.0', price: 100, color: '#16a34a' }],
    patternOptions: ['Hammer at support', 'Hanging Man at top', 'Bearish Engulfing', 'Rising Wedge'],
    correctPattern: 0,
    correctAction: 'Long',
    riskOptions: [
      'Place invalidation below the hammer wick low (97.0) and size for 1% max risk',
      'Enter with no stop and double down if price drops below 97',
      'Place stop right at entry (101.8) so it gets hit by normal noise',
    ],
    correctRisk: 0,
    defaultEntry: 102,
    defaultStop: 97,
    outcomeNote: 'Buyers defended 100.0 and followed through with three bullish expansion candles.',
    processTakeaway: 'A hammer only matters because of its location after a decline at support, paired with clear invalidation beneath the rejection wick.',
  },
  {
    id: 'bearish-engulfing-res',
    pillar: 'Candlesticks',
    title: 'Bearish Engulfing at multi-day resistance',
    context: 'Synthetic 1D practice chart. After a five-bar climb into major resistance at 120.0, a wide red candle completely engulfs the prior green body on heavy volume.',
    timeframe: '1D (Practice)',
    visibleCandles: [
      { o: 108, h: 111, l: 107.5, c: 110.5, v: 50 },
      { o: 110.5, h: 113.5, l: 110, c: 113, v: 56 },
      { o: 113, h: 116.2, l: 112.5, c: 115.8, v: 61 },
      { o: 115.8, h: 118.6, l: 115.2, c: 118.2, v: 64 },
      { o: 118.2, h: 120.1, l: 117.8, c: 119.6, v: 58 },
      { o: 120.0, h: 120.8, l: 116.4, c: 116.8, v: 102 },
    ],
    futureCandles: [
      { o: 116.8, h: 117.4, l: 113.5, c: 114.0, v: 85 },
      { o: 114.0, h: 114.8, l: 110.8, c: 111.2, v: 80 },
      { o: 111.2, h: 112.0, l: 109.0, c: 109.8, v: 74 },
    ],
    overlays: [{ kind: 'hline', label: 'Resistance 120.0', price: 120, color: '#dc2626' }],
    patternOptions: ['Morning Star', 'Bearish Engulfing at resistance', 'Bull Flag', 'Fair Value Gap'],
    correctPattern: 1,
    correctAction: 'Short',
    riskOptions: [
      'Place invalidation above the engulfing high (121.2) and target prior support for at least 2:1 R:R',
      'Short with 20x leverage and no stop because resistance never breaks',
      'Buy immediately because the prior five candles were green',
    ],
    correctRisk: 0,
    defaultEntry: 116.8,
    defaultStop: 121.2,
    outcomeNote: 'Supply overwhelmed buyers at 120.0 and price rotated back down toward 110.',
    processTakeaway: 'Wait for candle close before acting on an engulfing bar, and define invalidation cleanly above the rejection high.',
  },
  {
    id: 'midrange-doji-notrade',
    pillar: 'Candlesticks',
    title: 'Mid-range Doji in choppy consolidation',
    context: 'Synthetic 1H practice chart. Price is bouncing sideways between 95 support and 105 resistance. A small Doji forms right in the middle near 100 with flat volume.',
    timeframe: '1H (Practice)',
    visibleCandles: [
      { o: 98.5, h: 102.0, l: 98.0, c: 101.2, v: 32 },
      { o: 101.2, h: 102.5, l: 98.8, c: 99.2, v: 30 },
      { o: 99.2, h: 101.8, l: 98.6, c: 100.8, v: 29 },
      { o: 100.8, h: 101.4, l: 98.9, c: 99.5, v: 28 },
      { o: 99.5, h: 100.9, l: 99.1, c: 100.1, v: 26 },
      { o: 100.1, h: 101.1, l: 99.2, c: 100.0, v: 24 },
    ],
    futureCandles: [
      { o: 100.0, h: 101.3, l: 98.9, c: 99.4, v: 25 },
      { o: 99.4, h: 101.2, l: 99.0, c: 100.6, v: 27 },
      { o: 100.6, h: 101.0, l: 98.7, c: 99.3, v: 26 },
    ],
    overlays: [
      { kind: 'hline', label: 'Range High 105', price: 105, color: '#dc2626' },
      { kind: 'hline', label: 'Range Low 95', price: 95, color: '#16a34a' },
    ],
    patternOptions: ['Mid-range Doji (indecision with no edge)', 'Morning Star reversal', 'Double Bottom breakout', 'Bullish Order Block'],
    correctPattern: 0,
    correctAction: 'No Trade',
    riskOptions: [
      'Stand aside and wait for price to reach range boundaries with confirmation',
      'Flip a coin and enter Long with tight stops in the middle of chop',
      'Increase position size to make small moves pay more',
    ],
    correctRisk: 0,
    defaultEntry: 100,
    defaultStop: 98,
    outcomeNote: 'Price kept chopping sideways between 99 and 101, stopping out both impatient longs and shorts.',
    processTakeaway: 'A Doji in the middle of a range is pure noise. Passing on low-edge chop is a core professional skill.',
  },
  {
    id: 'double-top-retest',
    pillar: 'Chart Patterns',
    title: 'Double Top neckline breakdown and retest',
    context: 'Synthetic 4H practice chart. Two failed rallies peaked near 130, price broke below the 120 neckline, and a weak green retest candle just rejected from 120.',
    timeframe: '4H (Practice)',
    visibleCandles: [
      { o: 119, h: 126, l: 118.5, c: 125.5, v: 64 },
      { o: 125.5, h: 130.2, l: 125, c: 129.0, v: 78 },
      { o: 129.0, h: 129.4, l: 120.2, c: 121.0, v: 70 },
      { o: 121.0, h: 129.8, l: 120.8, c: 128.6, v: 58 },
      { o: 128.6, h: 129.2, l: 119.8, c: 120.4, v: 72 },
      { o: 120.4, h: 121.0, l: 116.5, c: 117.2, v: 95 },
      { o: 117.2, h: 120.2, l: 116.8, c: 118.0, v: 52 },
    ],
    futureCandles: [
      { o: 118.0, h: 118.4, l: 113.8, c: 114.2, v: 88 },
      { o: 114.2, h: 114.9, l: 110.5, c: 111.0, v: 84 },
      { o: 111.0, h: 112.0, l: 109.2, c: 110.0, v: 76 },
    ],
    overlays: [
      { kind: 'hline', label: 'Double Top 130', price: 130, color: '#dc2626' },
      { kind: 'hline', label: 'Neckline 120', price: 120, color: '#2563eb' },
    ],
    patternOptions: ['Double Top breakdown & retest', 'Cup and Handle', 'Ascending Triangle', 'Bullish Bat Harmonic'],
    correctPattern: 0,
    correctAction: 'Short',
    riskOptions: [
      'Place invalidation above the failed retest (121.5) and size at 1% account risk',
      'Short before the neckline breaks while trend is still making higher lows',
      'Hold through a reclaim above 130 hoping it reverses later',
    ],
    correctRisk: 0,
    defaultEntry: 118,
    defaultStop: 121.5,
    outcomeNote: 'The neckline flipped from support to resistance and price fulfilled the measured move toward 110.',
    processTakeaway: 'A Double Top is only confirmed after the neckline breaks; waiting for the breakdown or retest avoids shorting an intact uptrend.',
  },
  {
    id: 'asc-triangle-breakout',
    pillar: 'Chart Patterns',
    title: 'Ascending Triangle breakout with volume',
    context: 'Synthetic 1H practice chart. Buyers stepped up at higher lows (100, 103, 106) against flat resistance at 110, then closed cleanly above 110 on rising volume.',
    timeframe: '1H (Practice)',
    visibleCandles: [
      { o: 101, h: 110, l: 100, c: 109.2, v: 60 },
      { o: 109.2, h: 109.8, l: 103, c: 103.8, v: 46 },
      { o: 103.8, h: 110.1, l: 103.4, c: 109.5, v: 55 },
      { o: 109.5, h: 110.0, l: 106.0, c: 106.5, v: 42 },
      { o: 106.5, h: 110.0, l: 106.2, c: 109.4, v: 58 },
      { o: 109.4, h: 112.8, l: 109.0, c: 112.4, v: 104 },
    ],
    futureCandles: [
      { o: 112.4, h: 113.0, l: 110.1, c: 111.8, v: 62 },
      { o: 111.8, h: 116.5, l: 111.5, c: 116.0, v: 90 },
      { o: 116.0, h: 119.2, l: 115.4, c: 118.6, v: 86 },
    ],
    overlays: [{ kind: 'hline', label: 'Flat Resistance 110', price: 110, color: '#2563eb' }],
    patternOptions: ['Head and Shoulders', 'Ascending Triangle breakout', 'Bear Flag', 'Evening Star'],
    correctPattern: 1,
    correctAction: 'Long',
    riskOptions: [
      'Define invalidation back inside the triangle below the last higher low (108.5)',
      'Chase with full account balance because breakouts never retest',
      'Short against rising higher lows because 110 held twice earlier',
    ],
    correctRisk: 0,
    defaultEntry: 112.4,
    defaultStop: 108.5,
    outcomeNote: 'Price briefly retested 110 as new support before expanding higher to 118.6.',
    processTakeaway: 'Rising higher lows plus expanding breakout volume show real demand absorption; invalidation belongs cleanly back inside the structure.',
  },
  {
    id: 'false-breakout-trap',
    pillar: 'Chart Patterns',
    title: 'False Breakout (Bull Trap) above resistance',
    context: 'Synthetic 15M practice chart. Price spiked above 150 resistance intrabar, triggered breakout buyers, and immediately closed back below 150 with a long upper wick.',
    timeframe: '15M (Practice)',
    visibleCandles: [
      { o: 145, h: 148, l: 144.5, c: 147.6, v: 45 },
      { o: 147.6, h: 149.8, l: 147.0, c: 149.4, v: 52 },
      { o: 149.4, h: 150.1, l: 148.2, c: 148.6, v: 48 },
      { o: 148.6, h: 149.9, l: 148.0, c: 149.5, v: 54 },
      { o: 149.5, h: 153.6, l: 148.4, c: 148.7, v: 112 },
    ],
    futureCandles: [
      { o: 148.7, h: 149.4, l: 145.8, c: 146.2, v: 86 },
      { o: 146.2, h: 146.8, l: 143.5, c: 144.0, v: 80 },
      { o: 144.0, h: 144.6, l: 142.2, c: 142.8, v: 74 },
    ],
    overlays: [{ kind: 'hline', label: 'Resistance / Trap 150', price: 150, color: '#dc2626' }],
    patternOptions: ['Confirmed breakout', 'False Breakout (Bull Trap)', 'Bullish Gartley', 'Morning Star'],
    correctPattern: 1,
    correctAction: 'No Trade',
    riskOptions: [
      'Do not chase longs after a failed close above resistance; wait for structure or stand aside',
      'Buy immediately because the wick reached 153.6',
      'Remove your stop so the spike cannot close you out',
    ],
    correctRisk: 0,
    defaultEntry: 148.7,
    defaultStop: 153.8,
    outcomeNote: 'Late breakout longs were trapped above 150 and forced to unwind as price dropped to 142.8.',
    processTakeaway: 'Waiting for a candle close above resistance protects you from bull traps; refusing to chase a failed breakout saves capital.',
  },
  {
    id: 'smc-bos-fvg',
    pillar: 'SMC',
    title: 'Bullish BOS + Fair Value Gap (FVG) pullback',
    context: 'Synthetic 1H SMC practice chart. Price displaced sharply above prior swing high (BOS at 108), left a clean 3-candle bullish Fair Value Gap (104 to 106) in Discount, and just tapped into the FVG.',
    timeframe: '1H (Practice)',
    visibleCandles: [
      { o: 102, h: 104, l: 101, c: 103.8, v: 44 },
      { o: 103.8, h: 109.5, l: 103.6, c: 109.2, v: 108 },
      { o: 109.2, h: 112.4, l: 106.2, c: 111.8, v: 92 },
      { o: 111.8, h: 112.2, l: 108.5, c: 108.8, v: 50 },
      { o: 108.8, h: 109.0, l: 105.0, c: 105.8, v: 46 },
    ],
    futureCandles: [
      { o: 105.8, h: 109.8, l: 105.2, c: 109.4, v: 84 },
      { o: 109.4, h: 113.5, l: 109.0, c: 113.0, v: 91 },
      { o: 113.0, h: 115.8, l: 112.4, c: 115.2, v: 88 },
    ],
    overlays: [
      { kind: 'hline', label: 'BOS 108.0', price: 108, color: '#2563eb' },
      { kind: 'zone', label: 'Bullish FVG 104-106', top: 106.2, bottom: 104.0, color: '#16a34a' },
    ],
    patternOptions: ['Bullish BOS + FVG Discount Pullback', 'Head and Shoulders Top', 'Bearish Order Block', 'Mid-range Doji'],
    correctPattern: 0,
    correctAction: 'Long',
    riskOptions: [
      'Place invalidation below the FVG / displacement origin (103.2) and target external liquidity above 112.4',
      'Buy at the top of the displacement candle at 112 with a wide random stop',
      'Short the pullback against strong bullish displacement',
    ],
    correctRisk: 0,
    defaultEntry: 105.8,
    defaultStop: 103.2,
    outcomeNote: 'Price mitigated the 104 to 106 Fair Value Gap and expanded above the 112.4 external high.',
    processTakeaway: 'SMC combines observable displacement (BOS) with defined pullback zones (FVG in discount) and crisp invalidation below the imbalance.',
  },
  {
    id: 'smc-sweep-choch',
    pillar: 'SMC',
    title: 'Sell-Side Liquidity Sweep + CHOCH shift',
    context: 'Synthetic 15M SMC practice chart. Price swept below equal lows at 90.0 (sell-side liquidity grab), snapped back aggressively, and broke the last lower high at 94.0 (CHOCH / MSS).',
    timeframe: '15M (Practice)',
    visibleCandles: [
      { o: 95.5, h: 96.0, l: 90.2, c: 91.0, v: 60 },
      { o: 91.0, h: 94.0, l: 90.5, c: 93.4, v: 52 },
      { o: 93.4, h: 93.8, l: 90.1, c: 90.6, v: 58 },
      { o: 90.6, h: 91.2, l: 88.2, c: 91.0, v: 110 },
      { o: 91.0, h: 95.2, l: 90.8, c: 94.8, v: 98 },
      { o: 94.8, h: 95.0, l: 92.4, c: 92.8, v: 46 },
    ],
    futureCandles: [
      { o: 92.8, h: 96.2, l: 92.5, c: 95.8, v: 82 },
      { o: 95.8, h: 98.5, l: 95.4, c: 98.0, v: 86 },
      { o: 98.0, h: 99.8, l: 97.4, c: 99.2, v: 78 },
    ],
    overlays: [
      { kind: 'hline', label: 'CHOCH / MSS 94.0', price: 94, color: '#2563eb' },
      { kind: 'hline', label: 'Equal Lows Swept 90.0', price: 90, color: '#16a34a' },
    ],
    patternOptions: ['Double Top', 'Liquidity Sweep + Bullish CHOCH', 'Descending Triangle', 'Bear Flag'],
    correctPattern: 1,
    correctAction: 'Long',
    riskOptions: [
      'Place invalidation below the sweep low (88.0) after the CHOCH pullback confirms',
      'Catch the falling knife at 89 before any CHOCH occurs',
      'Ignore the break above 94 and short into the reclaimed lows',
    ],
    correctRisk: 0,
    defaultEntry: 92.8,
    defaultStop: 88.0,
    outcomeNote: 'After sweeping sell-side stops below 90 and shifting structure above 94, price trended smoothly to 99.2.',
    processTakeaway: 'Wait for the Change of Character (CHOCH) after a liquidity sweep rather than guessing the bottom while price is still falling.',
  },
  {
    id: 'smc-bear-ob',
    pillar: 'SMC',
    title: 'Bearish Order Block mitigation in Premium zone',
    context: 'Synthetic 4H SMC practice chart. After breaking structure downward below 200, price rallied back into the last up-close candle (Bearish Order Block 208 to 211) in the Premium zone.',
    timeframe: '4H (Practice)',
    visibleCandles: [
      { o: 207, h: 211, l: 206.5, c: 210.4, v: 64 },
      { o: 210.4, h: 210.8, l: 201.5, c: 202.0, v: 105 },
      { o: 202.0, h: 202.8, l: 196.2, c: 197.0, v: 92 },
      { o: 197.0, h: 203.0, l: 196.8, c: 202.5, v: 55 },
      { o: 202.5, h: 209.6, l: 202.0, c: 208.8, v: 58 },
      { o: 208.8, h: 210.6, l: 206.2, c: 206.8, v: 76 },
    ],
    futureCandles: [
      { o: 206.8, h: 207.2, l: 201.0, c: 201.6, v: 88 },
      { o: 201.6, h: 202.2, l: 195.8, c: 196.4, v: 94 },
      { o: 196.4, h: 197.0, l: 193.0, c: 193.8, v: 84 },
    ],
    overlays: [
      { kind: 'zone', label: 'Bearish OB (Premium) 208-211', top: 211, bottom: 208, color: '#dc2626' },
      { kind: 'hline', label: 'Prior BOS 200', price: 200, color: '#2563eb' },
    ],
    patternOptions: ['Bearish Order Block mitigation in Premium', 'Ascending Triangle', 'Bullish Hammer', 'ABCD Bullish'],
    correctPattern: 0,
    correctAction: 'Short',
    riskOptions: [
      'Place invalidation above the Order Block high (211.6) with 1% risk',
      'Short without a stop because Order Blocks are guaranteed',
      'Buy at 210 right into premium supply after a bearish break of structure',
    ],
    correctRisk: 0,
    defaultEntry: 206.8,
    defaultStop: 211.6,
    outcomeNote: 'Price rejected cleanly from the 208 to 211 Premium Order Block and broke below the 196 low.',
    processTakeaway: 'Order Blocks are observable supply/demand origin zones, not magic walls; always cap risk above the block high.',
  },
  {
    id: 'fib-abcd-long',
    pillar: 'Harmonics',
    title: '0.618 Fibonacci Retracement + ABCD Completion',
    context: 'Synthetic 1D Harmonic practice chart. After an impulse leg from 100 to 120, price retraced in an AB=CD move directly into the 0.618 Fib level at 107.6 with bullish candle confirmation.',
    timeframe: '1D (Practice)',
    visibleCandles: [
      { o: 100, h: 108, l: 99.5, c: 107.5, v: 70 },
      { o: 107.5, h: 115, l: 107, c: 114.6, v: 82 },
      { o: 114.6, h: 120.2, l: 114, c: 119.5, v: 88 },
      { o: 119.5, h: 120.0, l: 112.5, c: 113.0, v: 56 },
      { o: 113.0, h: 115.8, l: 112.6, c: 115.2, v: 44 },
      { o: 115.2, h: 115.5, l: 107.4, c: 108.4, v: 62 },
      { o: 108.4, h: 111.2, l: 107.3, c: 110.8, v: 78 },
    ],
    futureCandles: [
      { o: 110.8, h: 115.4, l: 110.4, c: 115.0, v: 84 },
      { o: 115.0, h: 119.0, l: 114.5, c: 118.4, v: 86 },
      { o: 118.4, h: 122.2, l: 117.8, c: 121.5, v: 92 },
    ],
    overlays: [
      { kind: 'hline', label: '0.618 Fib + ABCD PRZ 107.6', price: 107.6, color: '#16a34a' },
      { kind: 'hline', label: 'Swing High 120.0', price: 120, color: '#2563eb' },
    ],
    patternOptions: ['0.618 Fib + Bullish ABCD PRZ', 'Head and Shoulders', 'Bearish Engulfing', 'False Breakout'],
    correctPattern: 0,
    correctAction: 'Long',
    riskOptions: [
      'Place invalidation below the 0.786 Fib / PRZ low (104.2) and scale out near 119 to 120',
      'Place blind limit orders across every Fib ratio with no invalidation',
      'Short the 0.618 bounce because the last three candles were red',
    ],
    correctRisk: 0,
    defaultEntry: 110.8,
    defaultStop: 104.2,
    outcomeNote: 'Confluence of the 0.618 retracement and AB=CD symmetry held and resumed the uptrend past 120.',
    processTakeaway: 'Harmonic PRZs are potential reversal zones, not guaranteed walls; wait for candle confirmation and define invalidation beyond the zone.',
  },
  {
    id: 'risk-poor-rr-notrade',
    pillar: 'Risk & No-Trade',
    title: 'Poor 0.6:1 Risk-to-Reward near Overhead Resistance',
    context: 'Synthetic 1H practice chart. Price bounced to 108.0, with major resistance sitting just overhead at 110.0 (+2.0 reward) while logical stop invalidation sits way down at 104.5 (-3.5 risk).',
    timeframe: '1H (Practice)',
    visibleCandles: [
      { o: 105.0, h: 106.4, l: 104.6, c: 106.0, v: 42 },
      { o: 106.0, h: 107.2, l: 105.5, c: 106.9, v: 46 },
      { o: 106.9, h: 108.3, l: 106.5, c: 108.0, v: 48 },
    ],
    futureCandles: [
      { o: 108.0, h: 109.9, l: 107.6, c: 109.1, v: 55 },
      { o: 109.1, h: 109.8, l: 105.8, c: 106.2, v: 78 },
      { o: 106.2, h: 106.8, l: 104.0, c: 104.4, v: 84 },
    ],
    overlays: [
      { kind: 'hline', label: 'Overhead Resistance 110.0', price: 110, color: '#dc2626' },
      { kind: 'hline', label: 'Invalidation 104.5', price: 104.5, color: '#2563eb' },
    ],
    patternOptions: ['Unfavorable R:R into resistance (No Trade)', 'High-conviction 3:1 breakout', 'Bullish Gartley', 'Liquidity Sweep'],
    correctPattern: 0,
    correctAction: 'No Trade',
    riskOptions: [
      'Skip the trade because risking 3.5 to make 2.0 (0.57:1 R:R) fails basic expectancy rules',
      'Buy anyway because the last three candles are green',
      'Artificially tighten the stop to 107.5 even though structure invalidation is 104.5',
    ],
    correctRisk: 0,
    defaultEntry: 108,
    defaultStop: 104.5,
    outcomeNote: 'Price stalled right under 110 resistance and swept back down to 104.4.',
    processTakeaway: 'Never buy directly into nearby resistance with sub-1:1 risk-to-reward. Skipping poor R:R setups protects your equity curve.',
  },
  {
    id: 'risk-good-process-loss',
    pillar: 'Risk & No-Trade',
    title: 'Valid Bull Flag that still hits stop (Process vs Outcome)',
    context: 'Synthetic 4H practice chart. Strong impulse leg from 80 to 92 followed by a neat low-volume pullback flag to 89.5 and bullish breakout bar to 91.5. Surprise news hits on the future candles.',
    timeframe: '4H (Practice)',
    visibleCandles: [
      { o: 81, h: 86, l: 80.5, c: 85.5, v: 80 },
      { o: 85.5, h: 92.2, l: 85.0, c: 91.8, v: 98 },
      { o: 91.8, h: 92.0, l: 90.0, c: 90.4, v: 42 },
      { o: 90.4, h: 90.8, l: 89.2, c: 89.6, v: 38 },
      { o: 89.6, h: 92.0, l: 89.4, c: 91.5, v: 78 },
    ],
    futureCandles: [
      { o: 91.5, h: 92.4, l: 88.2, c: 88.6, v: 118 },
      { o: 88.6, h: 89.0, l: 85.2, c: 85.8, v: 106 },
      { o: 85.8, h: 86.4, l: 84.5, c: 85.0, v: 90 },
    ],
    overlays: [{ kind: 'hline', label: 'Flag Invalidation 89.0', price: 89, color: '#2563eb' }],
    patternOptions: ['Bull Flag continuation setup', 'Double Top', 'Head and Shoulders', 'Mid-range Doji'],
    correctPattern: 0,
    correctAction: 'Long',
    riskOptions: [
      'Cap loss at 1% with stop below flag low (89.0) and accept the controlled stop-out without revenge trading',
      'Remove the stop after the red candle hits so you never realize a loss',
      'Triple your size on the next candle to win the loss back immediately',
    ],
    correctRisk: 0,
    defaultEntry: 91.5,
    defaultStop: 89.0,
    outcomeNote: 'Even a textbook Bull Flag can fail. Because you sized at 1% with a hard stop at 89.0, you lost 1% cleanly instead of blowing the account as price fell to 85.',
    processTakeaway: 'Good trading is graded on process, not any single trade outcome. Controlled 1% losses are normal business costs.',
  },
]

export type CheatCategory =
  | 'Candlesticks'
  | 'Chart Patterns'
  | 'SMC'
  | 'Harmonics'
  | 'Indicators & Risk'

export type CheatItem = {
  id: string
  category: CheatCategory
  name: string
  bias: 'Bullish' | 'Bearish' | 'Bilateral' | 'Neutral' | 'Framework'
  svgKey: string
  identify: string
  confirm: string
  invalidate: string
  mistake: string
}

export const CHEAT_CATEGORIES: CheatCategory[] = [
  'Candlesticks',
  'Chart Patterns',
  'SMC',
  'Harmonics',
  'Indicators & Risk',
]

export const CHEAT_SHEET_ITEMS: CheatItem[] = [
  // Candlesticks
  {
    id: 'cs-hammer',
    category: 'Candlesticks',
    name: 'Hammer & Shooting Star',
    bias: 'Bilateral',
    svgKey: 'hammer',
    identify: 'Small body near one end with a wick at least 2x the body length showing sharp rejection.',
    confirm: 'Appears after a clear trend at support (Hammer) or resistance (Shooting Star), followed by directional close.',
    invalidate: 'Price closes beyond the extreme tip of the rejection wick.',
    mistake: 'Trading isolated wicks in the middle of sideways chop without a key level.',
  },
  {
    id: 'cs-engulf',
    category: 'Candlesticks',
    name: 'Bullish & Bearish Engulfing',
    bias: 'Bilateral',
    svgKey: 'engulfing',
    identify: 'Second candle body completely covers the prior opposite-color candle body.',
    confirm: 'Expanding volume at a swing high/low or supply/demand boundary.',
    invalidate: 'Price closes past the opposite end of the engulfing candle.',
    mistake: 'Entering before the candle closes while the wick is still forming.',
  },
  {
    id: 'cs-star',
    category: 'Candlesticks',
    name: 'Morning Star & Evening Star',
    bias: 'Bilateral',
    svgKey: 'star',
    identify: 'Three-candle reversal: strong trend bar, small indecision star bar, then strong reversal bar closing deep into bar 1.',
    confirm: 'Third candle closes past the midpoint of the first candle on solid volume.',
    invalidate: 'Price breaks beyond the extreme of the middle star candle.',
    mistake: 'Treating any three random candles as a star without a prior directional swing.',
  },
  {
    id: 'cs-doji',
    category: 'Candlesticks',
    name: 'Doji & Indecision',
    bias: 'Neutral',
    svgKey: 'doji',
    identify: 'Open and close are nearly equal with upper and lower wicks showing balance between buyers and sellers.',
    confirm: 'A Doji by itself is a pause warning, not an entry signal; wait for the next bar to pick direction.',
    invalidate: 'No trade is valid until price breaks out of the Doji range at a meaningful level.',
    mistake: 'Treating every Doji as an automatic reversal signal.',
  },
  // Chart Patterns
  {
    id: 'cp-double',
    category: 'Chart Patterns',
    name: 'Double Top & Double Bottom',
    bias: 'Bilateral',
    svgKey: 'doubleTop',
    identify: 'Two peaks (M) or two troughs (W) at a similar price level separated by a swing neckline.',
    confirm: 'Decisive candle close past the neckline, ideally followed by a clean retest.',
    invalidate: 'Price reclaims the neckline and breaks past the twin peaks/troughs.',
    mistake: 'Shorting the second peak before the neckline actually breaks.',
  },
  {
    id: 'cp-hs',
    category: 'Chart Patterns',
    name: 'Head & Shoulders (and Inverse)',
    bias: 'Bilateral',
    svgKey: 'headShoulders',
    identify: 'Left shoulder, higher head peak, and lower right shoulder resting on a neckline.',
    confirm: 'Close through the neckline with expanding volume.',
    invalidate: 'Price closes back above the right shoulder high (or below for inverse).',
    mistake: 'Drawing imaginary shoulders on noisy ranges without a prior trend.',
  },
  {
    id: 'cp-triangle',
    category: 'Chart Patterns',
    name: 'Ascending, Descending & Symmetrical Triangles',
    bias: 'Bilateral',
    svgKey: 'triangle',
    identify: 'Converging trendlines showing volatility compression before expansion.',
    confirm: 'Full candle close outside the boundary with above-average volume.',
    invalidate: 'Immediate snapback inside the triangle (false breakout).',
    mistake: 'Guessing breakout direction early inside a symmetrical coil.',
  },
  {
    id: 'cp-flag',
    category: 'Chart Patterns',
    name: 'Bull & Bear Flags / Pennants',
    bias: 'Bilateral',
    svgKey: 'flag',
    identify: 'Sharp impulse flagpole followed by a tight, orderly counter-trend pullback on declining volume.',
    confirm: 'Breakout candle in the direction of the prior impulse.',
    invalidate: 'Pullback retraces more than 50% to 61.8% of the flagpole or breaks the flag boundary the wrong way.',
    mistake: 'Confusing a deep, violent reversal with a calm continuation flag.',
  },
  // SMC
  {
    id: 'smc-bos',
    category: 'SMC',
    name: 'BOS & CHOCH (Market Structure Shift)',
    bias: 'Framework',
    svgKey: 'bosChoch',
    identify: 'BOS continues the current trend by breaking a swing high/low; CHOCH/MSS breaks the first opposing swing after a sweep.',
    confirm: 'Body close beyond the structural level rather than a brief wick poke.',
    invalidate: 'Structure breaks back in the opposite direction before target.',
    mistake: 'Labeling every tiny 1-minute internal candle as a major trend reversal.',
  },
  {
    id: 'smc-fvg',
    category: 'SMC',
    name: 'Fair Value Gap (FVG) & Imbalance',
    bias: 'Framework',
    svgKey: 'fvg',
    identify: 'Three-candle displacement where candle 1 high and candle 3 low do not overlap (bullish FVG), leaving a price gap.',
    confirm: 'FVG aligns with higher-timeframe trend and sits in Discount (for longs) or Premium (for shorts).',
    invalidate: 'Full candle body closes cleanly through the far edge of the FVG.',
    mistake: 'Trading random gaps against the higher-timeframe trend without displacement.',
  },
  {
    id: 'smc-ob',
    category: 'SMC',
    name: 'Order Block & Liquidity Sweep',
    bias: 'Framework',
    svgKey: 'orderBlock',
    identify: 'Last opposing candle before a strong displacement move that breaks structure, often right after equal highs/lows are swept.',
    confirm: 'Clear sweep of resting stops followed by energetic displacement away from the zone.',
    invalidate: 'Price closes beyond the Order Block extreme.',
    mistake: 'Marking every red or green candle as an Order Block without displacement or BOS.',
  },
  // Harmonics
  {
    id: 'harm-abcd',
    category: 'Harmonics',
    name: 'Fibonacci Retracement & ABCD',
    bias: 'Bilateral',
    svgKey: 'abcd',
    identify: 'Symmetrical two-leg move where leg CD matches leg AB in length/ratio (0.618 to 0.786 BC retracement, 1.272 to 1.618 extension).',
    confirm: 'Reversal candle reaction inside the Potential Reversal Zone (PRZ).',
    invalidate: 'Clean break and close beyond the D completion zone.',
    mistake: 'Entering blindly on a single Fib line without structure or candle confirmation.',
  },
  {
    id: 'harm-gartley',
    category: 'Harmonics',
    name: 'Gartley, Bat & Butterfly Patterns',
    bias: 'Bilateral',
    svgKey: 'gartley',
    identify: 'Five-point XABCD structure: Gartley completes at 0.786 XA (B at 0.618), Bat at 0.886 XA (B at 0.382-0.50), Butterfly extends to 1.272 XA.',
    confirm: 'Price stalls at the D PRZ with divergence or rejection wick.',
    invalidate: 'For Gartley and Bat, a close beyond point X invalidates the pattern completely.',
    mistake: 'Forcing loose ratios to fit a pattern or trusting an auto-scanner without checking X and B manually.',
  },
  // Indicators & Risk
  {
    id: 'ind-ma-rsi',
    category: 'Indicators & Risk',
    name: 'EMA, RSI, MACD & Volume',
    bias: 'Framework',
    svgKey: 'indicators',
    identify: 'Moving averages smooth trend direction; RSI measures momentum speed; MACD tracks EMA convergence; Volume measures participation.',
    confirm: 'Use indicators to confirm price structure and spot momentum divergence, never in isolation.',
    invalidate: 'RSI overbought (>70) can stay overbought in strong uptrends; never short solely because RSI is high.',
    mistake: 'Stacking 6 lagging indicators until the candlesticks disappear.',
  },
  {
    id: 'ind-risk',
    category: 'Indicators & Risk',
    name: 'Position Sizing & Expectancy Rule',
    bias: 'Framework',
    svgKey: 'risk',
    identify: 'Position Size (units) = (Account Equity x Risk %) / |Entry - Stop Loss|.',
    confirm: 'Decide invalidation first, verify at least 1.5:1 to 2:1 R:R, and cap risk at 1% to 2% per idea.',
    invalidate: 'Never widen a stop loss after entry or revenge-trade after a loss.',
    mistake: 'Sizing by emotion or leverage multiple instead of stop distance.',
  },
]
