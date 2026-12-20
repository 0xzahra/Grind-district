// Daily Chart Challenge: curated price-action scenarios for Chart Lab.
// Prices are plain numbers (practice only, play money). Each scenario shows "setup"
// candles up to the decision point, then "outcome" candles revealed after the choice.
// Plain everyday language only. No network, no account, no server calls.

export type DailyChoice = 'long' | 'short' | 'wait'
export type DailyCandle = { o: number; h: number; l: number; c: number }

export type DailyScenario = {
  id: string
  /** Shown only after the player decides, as the name of the setup. */
  name: string
  answer: DailyChoice
  setup: DailyCandle[]
  outcome: DailyCandle[]
  /** Optional horizontal guide line (for example a floor or ceiling price). */
  level?: { price: number; label: string }
  /** Plain 1-2 sentence takeaway shown after the reveal. */
  why: string
}

type Leg = { to: number; bars: number }

// Small deterministic generator so every device draws the exact same candles.
function rng(seed: number) {
  let s = seed >>> 0 || 1
  return () => {
    s ^= s << 13; s >>>= 0
    s ^= s >>> 17
    s ^= s << 5; s >>>= 0
    return s / 4294967296
  }
}
function seedOf(text: string) {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619) }
  return h >>> 0
}

const r2 = (v: number) => Math.round(v * 100) / 100

/** Build candles that walk through price waypoints, with small realistic wicks. */
function walk(seedText: string, start: number, legs: Leg[]): DailyCandle[] {
  const rand = rng(seedOf(seedText))
  const out: DailyCandle[] = []
  let price = start
  for (const leg of legs) {
    const step = (leg.to - price) / leg.bars
    for (let i = 0; i < leg.bars; i++) {
      const o = price
      const jitter = step * (rand() - 0.5) * 0.9
      let c = i === leg.bars - 1 ? leg.to : o + step + jitter
      const body = Math.abs(c - o)
      const unit = Math.max(body, Math.abs(step), start * 0.002)
      const h = Math.max(o, c) + unit * (0.15 + rand() * 0.45)
      const l = Math.min(o, c) - unit * (0.15 + rand() * 0.45)
      out.push({ o: r2(o), h: r2(h), l: r2(l), c: r2(c) })
      price = c
    }
  }
  return out
}

type Spec = {
  id: string
  name: string
  answer: DailyChoice
  start: number
  setup: Leg[]
  outcome: Leg[]
  level?: { price: number; label: string }
  why: string
  /** Extra wick on the last setup candle, to show rejection (fraction of price). */
  lastWick?: { up?: number; down?: number }
}

const specs: Spec[] = [
  {
    id: 'support-bounce', name: 'Bounce off a floor', answer: 'long', start: 112,
    setup: [{ to: 104, bars: 7 }, { to: 107, bars: 3 }, { to: 100.4, bars: 6 }, { to: 103, bars: 3 }, { to: 100.2, bars: 4 }, { to: 101.6, bars: 2 }],
    outcome: [{ to: 106, bars: 4 }, { to: 104.8, bars: 2 }, { to: 111, bars: 5 }],
    level: { price: 100, label: 'Floor' },
    why: 'Price dropped to the same floor three times and buyers stepped in each time. With sellers running out of steam there, price climbed back up.',
  },
  {
    id: 'resistance-rejection', name: 'Rejection at a ceiling', answer: 'short', start: 90,
    setup: [{ to: 97, bars: 6 }, { to: 94, bars: 3 }, { to: 99.6, bars: 5 }, { to: 96.5, bars: 3 }, { to: 99.8, bars: 4 }, { to: 98.6, bars: 2 }],
    outcome: [{ to: 94, bars: 4 }, { to: 95.2, bars: 2 }, { to: 89, bars: 5 }],
    level: { price: 100, label: 'Ceiling' },
    why: 'Price tried to push above the same ceiling three times and was pushed back every time. Buyers gave up, so sellers took price lower.',
  },
  {
    id: 'breakout-retest', name: 'Breakout and retest', answer: 'long', start: 92,
    setup: [{ to: 97, bars: 4 }, { to: 93.5, bars: 3 }, { to: 99.5, bars: 4 }, { to: 95, bars: 3 }, { to: 99.4, bars: 3 }, { to: 103.5, bars: 3 }, { to: 100.6, bars: 3 }],
    outcome: [{ to: 105, bars: 3 }, { to: 104, bars: 2 }, { to: 110, bars: 5 }],
    level: { price: 100, label: 'Old ceiling' },
    why: 'Price broke above the old ceiling, came back to test it, and held. The old ceiling turned into a floor, which often leads to another leg up.',
  },
  {
    id: 'breakdown-retest', name: 'Breakdown and retest', answer: 'short', start: 108,
    setup: [{ to: 103, bars: 4 }, { to: 106.5, bars: 3 }, { to: 100.5, bars: 4 }, { to: 105, bars: 3 }, { to: 100.6, bars: 3 }, { to: 96.5, bars: 3 }, { to: 99.4, bars: 3 }],
    outcome: [{ to: 95, bars: 3 }, { to: 96, bars: 2 }, { to: 90, bars: 5 }],
    level: { price: 100, label: 'Old floor' },
    why: 'Price fell through the old floor, bounced back up to test it, and was rejected. The old floor turned into a ceiling, so price kept falling.',
  },
  {
    id: 'bull-trap-fakeout', name: 'Fake breakout (bull trap)', answer: 'short', start: 93,
    setup: [{ to: 98, bars: 4 }, { to: 94.5, bars: 3 }, { to: 99.5, bars: 4 }, { to: 95.5, bars: 3 }, { to: 99.3, bars: 3 }, { to: 102.6, bars: 2 }, { to: 99.2, bars: 2 }],
    outcome: [{ to: 96, bars: 3 }, { to: 97, bars: 2 }, { to: 90.5, bars: 5 }],
    level: { price: 100, label: 'Ceiling' },
    why: 'Price poked above the ceiling but could not stay there and closed back below it. Buyers who chased the break were trapped, and price fell.',
  },
  {
    id: 'bear-trap-fakeout', name: 'Fake breakdown (bear trap)', answer: 'long', start: 107,
    setup: [{ to: 102, bars: 4 }, { to: 105.5, bars: 3 }, { to: 100.5, bars: 4 }, { to: 104.5, bars: 3 }, { to: 100.7, bars: 3 }, { to: 97.4, bars: 2 }, { to: 100.8, bars: 2 }],
    outcome: [{ to: 104, bars: 3 }, { to: 103, bars: 2 }, { to: 109.5, bars: 5 }],
    level: { price: 100, label: 'Floor' },
    why: 'Price dipped below the floor but snapped straight back above it. Sellers who chased the drop were trapped, and buyers pushed price higher.',
  },
  {
    id: 'uptrend-pullback', name: 'Pullback in an uptrend', answer: 'long', start: 90,
    setup: [{ to: 96, bars: 5 }, { to: 93.5, bars: 3 }, { to: 101, bars: 5 }, { to: 98, bars: 3 }, { to: 106, bars: 5 }, { to: 102.5, bars: 4 }],
    outcome: [{ to: 108, bars: 4 }, { to: 107, bars: 2 }, { to: 113, bars: 4 }],
    why: 'Price kept making higher highs and higher lows, and this dip stopped above the last low. The uptrend stayed intact and continued upward.',
  },
  {
    id: 'downtrend-pullback', name: 'Pullback in a downtrend', answer: 'short', start: 112,
    setup: [{ to: 106, bars: 5 }, { to: 108.5, bars: 3 }, { to: 101, bars: 5 }, { to: 104, bars: 3 }, { to: 96, bars: 5 }, { to: 99.5, bars: 4 }],
    outcome: [{ to: 94, bars: 4 }, { to: 95, bars: 2 }, { to: 89, bars: 4 }],
    why: 'Price kept making lower highs and lower lows, and this bounce stopped below the last high. The downtrend stayed intact and continued lower.',
  },
  {
    id: 'range-chop', name: 'Sideways range', answer: 'wait', start: 100,
    setup: [{ to: 104, bars: 4 }, { to: 97, bars: 5 }, { to: 103.5, bars: 5 }, { to: 97.5, bars: 4 }, { to: 102, bars: 3 }, { to: 99.5, bars: 2 }],
    outcome: [{ to: 103, bars: 3 }, { to: 97.8, bars: 4 }, { to: 102.5, bars: 3 }, { to: 99, bars: 2 }],
    why: 'Price kept bouncing between the same top and bottom with no clear direction. When a chart is just going sideways, waiting is often the smartest choice.',
  },
  {
    id: 'range-middle', name: 'Stuck in the middle', answer: 'wait', start: 103,
    setup: [{ to: 98, bars: 4 }, { to: 104.5, bars: 5 }, { to: 97.6, bars: 5 }, { to: 104, bars: 4 }, { to: 100.5, bars: 3 }],
    outcome: [{ to: 103.8, bars: 3 }, { to: 98.2, bars: 4 }, { to: 101, bars: 3 }],
    why: 'Price sat right in the middle of its range, far from both the top and the bottom. There was no clear edge either way, so waiting made sense.',
  },
  {
    id: 'bull-flag', name: 'Bull flag', answer: 'long', start: 88,
    setup: [{ to: 92, bars: 3 }, { to: 90.5, bars: 2 }, { to: 104, bars: 7 }, { to: 102, bars: 2 }, { to: 103, bars: 1 }, { to: 100.8, bars: 2 }, { to: 101.8, bars: 1 }, { to: 100.2, bars: 2 }],
    outcome: [{ to: 104.5, bars: 2 }, { to: 103.6, bars: 1 }, { to: 111, bars: 6 }],
    why: 'After a strong climb, price drifted down gently in a small channel, which is a pause rather than a reversal. Buyers came back and the climb continued.',
  },
  {
    id: 'bear-flag', name: 'Bear flag', answer: 'short', start: 114,
    setup: [{ to: 110, bars: 3 }, { to: 111.5, bars: 2 }, { to: 98, bars: 7 }, { to: 100, bars: 2 }, { to: 99, bars: 1 }, { to: 101.2, bars: 2 }, { to: 100.2, bars: 1 }, { to: 101.8, bars: 2 }],
    outcome: [{ to: 97.5, bars: 2 }, { to: 98.4, bars: 1 }, { to: 91, bars: 6 }],
    why: 'After a sharp drop, price drifted up gently in a small channel, which is a pause rather than a recovery. Sellers came back and the drop continued.',
  },
  {
    id: 'double-bottom', name: 'Double bottom', answer: 'long', start: 110,
    setup: [{ to: 100.5, bars: 8 }, { to: 105.5, bars: 5 }, { to: 100.3, bars: 5 }, { to: 102.4, bars: 3 }],
    outcome: [{ to: 105.6, bars: 3 }, { to: 104.5, bars: 1 }, { to: 111, bars: 6 }],
    level: { price: 100, label: 'Floor' },
    why: 'Price hit the same low twice and could not break it, forming a W shape. Buyers defended that floor both times, and price moved up.',
  },
  {
    id: 'double-top', name: 'Double top', answer: 'short', start: 90,
    setup: [{ to: 99.5, bars: 8 }, { to: 94.5, bars: 5 }, { to: 99.7, bars: 5 }, { to: 97.6, bars: 3 }],
    outcome: [{ to: 94.4, bars: 3 }, { to: 95.5, bars: 1 }, { to: 89, bars: 6 }],
    level: { price: 100, label: 'Ceiling' },
    why: 'Price hit the same high twice and could not break it, forming an M shape. Sellers defended that ceiling both times, and price moved down.',
  },
  {
    id: 'hammer-at-support', name: 'Hammer candle at a floor', answer: 'long', start: 110,
    setup: [{ to: 105, bars: 5 }, { to: 107, bars: 2 }, { to: 100.6, bars: 6 }, { to: 100.9, bars: 1 }],
    outcome: [{ to: 104, bars: 3 }, { to: 103, bars: 2 }, { to: 108.5, bars: 5 }],
    level: { price: 100, label: 'Floor' },
    lastWick: { down: 0.028 },
    why: 'The last candle dipped well below the floor but closed back near its open, leaving a long lower wick. That shows buyers stepping in, and price rose after it.',
  },
  {
    id: 'shooting-star', name: 'Shooting star at a ceiling', answer: 'short', start: 90,
    setup: [{ to: 95, bars: 5 }, { to: 93, bars: 2 }, { to: 99.4, bars: 6 }, { to: 99.1, bars: 1 }],
    outcome: [{ to: 96, bars: 3 }, { to: 97, bars: 2 }, { to: 91.5, bars: 5 }],
    level: { price: 100, label: 'Ceiling' },
    lastWick: { up: 0.028 },
    why: 'The last candle pushed well above the ceiling but closed back near its open, leaving a long upper wick. That shows sellers stepping in, and price fell after it.',
  },
  {
    id: 'ascending-triangle', name: 'Rising lows under a flat ceiling', answer: 'long', start: 94,
    setup: [{ to: 99.6, bars: 4 }, { to: 94.5, bars: 3 }, { to: 99.7, bars: 4 }, { to: 96.2, bars: 3 }, { to: 99.6, bars: 3 }, { to: 97.8, bars: 2 }, { to: 99.8, bars: 2 }],
    outcome: [{ to: 102.5, bars: 2 }, { to: 101.5, bars: 2 }, { to: 107, bars: 5 }],
    level: { price: 100, label: 'Ceiling' },
    why: 'Each dip stopped higher than the one before while the ceiling stayed flat, so buyers were getting more eager. Eventually they pushed through the ceiling.',
  },
  {
    id: 'descending-triangle', name: 'Falling highs above a flat floor', answer: 'short', start: 106,
    setup: [{ to: 100.4, bars: 4 }, { to: 105.5, bars: 3 }, { to: 100.3, bars: 4 }, { to: 103.8, bars: 3 }, { to: 100.4, bars: 3 }, { to: 102.2, bars: 2 }, { to: 100.2, bars: 2 }],
    outcome: [{ to: 97.5, bars: 2 }, { to: 98.5, bars: 2 }, { to: 93, bars: 5 }],
    level: { price: 100, label: 'Floor' },
    why: 'Each bounce stopped lower than the one before while the floor stayed flat, so sellers were getting more eager. Eventually they pushed through the floor.',
  },
  {
    id: 'uptrend-break', name: 'Uptrend breaks down', answer: 'short', start: 90,
    setup: [{ to: 96, bars: 4 }, { to: 93.5, bars: 3 }, { to: 101, bars: 4 }, { to: 98, bars: 3 }, { to: 105, bars: 4 }, { to: 97, bars: 5 }],
    outcome: [{ to: 98.5, bars: 2 }, { to: 92, bars: 5 }],
    why: 'Price had been climbing, but this drop fell below the previous low for the first time. That broke the uptrend, and price kept sliding.',
  },
  {
    id: 'downtrend-break', name: 'Downtrend breaks up', answer: 'long', start: 112,
    setup: [{ to: 106, bars: 4 }, { to: 108.5, bars: 3 }, { to: 101, bars: 4 }, { to: 104, bars: 3 }, { to: 97, bars: 4 }, { to: 105, bars: 5 }],
    outcome: [{ to: 103.5, bars: 2 }, { to: 110, bars: 5 }],
    why: 'Price had been falling, but this climb rose above the previous high for the first time. That broke the downtrend, and price kept rising.',
  },
]

function build(spec: Spec): DailyScenario {
  const setup = walk(spec.id + ':setup', spec.start, spec.setup)
  const last = setup.at(-1)!
  if (spec.lastWick?.down) last.l = r2(Math.min(last.l, Math.min(last.o, last.c) * (1 - spec.lastWick.down)))
  if (spec.lastWick?.up) last.h = r2(Math.max(last.h, Math.max(last.o, last.c) * (1 + spec.lastWick.up)))
  const outcome = walk(spec.id + ':outcome', last.c, spec.outcome)
  return { id: spec.id, name: spec.name, answer: spec.answer, setup, outcome, level: spec.level, why: spec.why }
}

export const dailyScenarios: DailyScenario[] = specs.map(build)

/** Today's date as YYYY-MM-DD in UTC, so every player worldwide shares one chart. */
export function utcDayKey(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10)
}

function dayNumber(day: string): number {
  return Math.floor(Date.parse(day + 'T00:00:00Z') / 86400000)
}

/** Deterministic pick: walk through a shuffled order so scenarios don't repeat for many weeks. */
export function scenarioForDay(day: string): DailyScenario {
  const n = dailyScenarios.length
  const order = dailyScenarios.map((_, i) => i)
  // Fixed shuffle (seeded once) keeps the order stable across devices and days.
  const rand = rng(seedOf('grind-district-daily-chart'))
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [order[i], order[j]] = [order[j]!, order[i]!] }
  const d = dayNumber(day)
  const idx = ((d % n) + n) % n
  return dailyScenarios[order[idx]!]!
}

export type DailyRecord = { day: string; scenarioId: string; choice: DailyChoice; correct: boolean }
export type DailyStore = { v: 1; records: Record<string, DailyRecord>; streak: number; best: number; lastDay: string | null }

export const DAILY_STORE_KEY = 'gd.dailyChart.v1'

export function readDailyStore(): DailyStore {
  const empty: DailyStore = { v: 1, records: {}, streak: 0, best: 0, lastDay: null }
  try {
    const raw = localStorage.getItem(DAILY_STORE_KEY)
    if (!raw) return empty
    const parsed = JSON.parse(raw) as Partial<DailyStore>
    if (!parsed || typeof parsed !== 'object') return empty
    return {
      v: 1,
      records: parsed.records && typeof parsed.records === 'object' ? parsed.records : {},
      streak: Number.isFinite(parsed.streak) ? Math.max(0, Number(parsed.streak)) : 0,
      best: Number.isFinite(parsed.best) ? Math.max(0, Number(parsed.best)) : 0,
      lastDay: typeof parsed.lastDay === 'string' ? parsed.lastDay : null,
    }
  } catch { return empty }
}

function writeDailyStore(store: DailyStore) {
  try { localStorage.setItem(DAILY_STORE_KEY, JSON.stringify(store)) } catch { /* storage blocked: keep playing */ }
}

/** Current streak as of today: 0 if the last play was before yesterday. */
export function currentStreak(store: DailyStore, today: string): number {
  if (!store.lastDay) return 0
  const gap = dayNumber(today) - dayNumber(store.lastDay)
  return gap <= 1 ? store.streak : 0
}

export function recordDailyChoice(today: string, scenario: DailyScenario, choice: DailyChoice): DailyStore {
  const store = readDailyStore()
  if (store.records[today]) return store
  const correct = choice === scenario.answer
  const prevStreak = store.lastDay && dayNumber(today) - dayNumber(store.lastDay) === 1 ? store.streak : 0
  store.records[today] = { day: today, scenarioId: scenario.id, choice, correct }
  store.streak = prevStreak + 1
  store.best = Math.max(store.best, store.streak)
  store.lastDay = today
  // Keep only the most recent 60 days.
  const keys = Object.keys(store.records).sort()
  while (keys.length > 60) delete store.records[keys.shift()!]
  writeDailyStore(store)
  return store
}

export function dailyDoneToday(today: string = utcDayKey()): boolean {
  return Boolean(readDailyStore().records[today])
}
