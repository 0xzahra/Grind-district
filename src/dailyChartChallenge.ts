// Daily Chart Challenge view for Chart Lab. One shared chart per UTC day, one decision,
// instant reveal with a plain-English takeaway, and a separate Daily Streak.
// Practice only · Play money. Everything runs on this device (no server calls).
import {
  currentStreak, dailyScenarios, readDailyStore, recordDailyChoice, scenarioForDay, utcDayKey,
  type DailyChoice, type DailyScenario,
} from './dailyChartData.ts'
import './dailyChart.css'

const SVG_NS = 'http://www.w3.org/2000/svg'

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = '') => {
  const n = document.createElement(tag)
  if (cls) n.className = cls
  if (text) n.textContent = text
  return n
}
function svg<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number> = {}) {
  const n = document.createElementNS(SVG_NS, tag)
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v))
  return n
}

const CHOICES: { id: DailyChoice; label: string; hint: string }[] = [
  { id: 'long', label: 'Long', hint: 'Expect it to rise' },
  { id: 'short', label: 'Short', hint: 'Expect it to fall' },
  { id: 'wait', label: 'Wait', hint: 'No clear move' },
]
const choiceLabel = (c: DailyChoice) => CHOICES.find(x => x.id === c)!.label

function fmt(v: number) {
  return v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function niceDate(day: string) {
  const d = new Date(day + 'T00:00:00Z')
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
}

export type DailyChallengeController = {
  /** Redraw for the current day (also refreshes the "done today" state). */
  refresh: () => void
  dispose: () => void
}

export function mountDailyChartChallenge(host: HTMLElement, onChange?: () => void): DailyChallengeController {
  const wrap = el('div', '', 'dc-wrap')
  wrap.setAttribute('data-daily-challenge', '')
  host.replaceChildren(wrap)

  let day = utcDayKey()
  let scenario: DailyScenario = scenarioForDay(day)
  let observer: ResizeObserver | null = null
  let dayTimer = 0

  function render() {
    day = utcDayKey()
    scenario = scenarioForDay(day)
    const store = readDailyStore()
    const record = store.records[day] ?? null
    const revealed = Boolean(record)
    wrap.replaceChildren()
    wrap.dataset.revealed = String(revealed)
    wrap.dataset.scenario = scenario.id

    // Header card
    const top = el('div', '', 'dc-top')
    const titleBox = el('div', '', 'dc-title-box')
    const title = el('div', 'Daily Chart Challenge', 'dc-title')
    title.setAttribute('role', 'heading'); title.setAttribute('aria-level', '3')
    const sub = el('p', `Today's Chart · ${niceDate(day)} · everyone gets the same chart today`, 'dc-sub')
    titleBox.append(title, sub)
    const streakPill = el('div', '', 'dc-streak-pill')
    const s = currentStreak(store, day)
    streakPill.append(el('span', 'Daily Streak', 'dc-streak-label'), el('strong', String(s), 'dc-streak-num'))
    streakPill.setAttribute('aria-label', `Daily Streak ${s}, best ${store.best}`)
    top.append(titleBox, streakPill)
    wrap.append(top)

    const prompt = el('p', revealed
      ? 'Here is what happened next on today\'s chart.'
      : 'Study the candles up to the dotted line, then make one choice: Long, Short or Wait.', 'dc-prompt')
    wrap.append(prompt)

    // Chart
    const chart = el('div', '', 'dc-chart')
    chart.setAttribute('role', 'img')
    chart.setAttribute('aria-label', revealed ? 'Today\'s chart with the outcome revealed' : 'Today\'s chart up to the decision point')
    wrap.append(chart)
    const draw = () => drawChart(chart, scenario, revealed)
    draw()
    observer?.disconnect()
    observer = new ResizeObserver(() => draw())
    observer.observe(chart)

    if (!revealed) {
      const choices = el('div', '', 'dc-choices')
      choices.setAttribute('role', 'group')
      choices.setAttribute('aria-label', 'Your decision')
      for (const c of CHOICES) {
        const b = el('button', '', `dc-choice dc-${c.id}`)
        b.type = 'button'
        b.dataset.choice = c.id
        b.append(el('strong', c.label), el('small', c.hint))
        b.onclick = () => {
          recordDailyChoice(day, scenario, c.id)
          render()
          onChange?.()
          wrap.querySelector<HTMLElement>('.dc-result')?.focus({ preventScroll: true })
        }
        choices.append(b)
      }
      wrap.append(choices)
      wrap.append(el('p', 'One choice per day. Come back tomorrow for a new chart.', 'dc-foot'))
    } else {
      const result = el('div', '', 'dc-result ' + (record!.correct ? 'ok' : 'miss'))
      result.tabIndex = -1
      result.setAttribute('role', 'status')
      result.dataset.correct = String(record!.correct)
      result.dataset.choice = record!.choice
      result.dataset.answer = scenario.answer
      result.dataset.streak = String(store.streak)
      result.dataset.best = String(store.best)
      result.dataset.day = day
      const verdict = el('div', '', 'dc-verdict')
      verdict.append(el('span', record!.correct ? '✓' : '✕', 'dc-verdict-icon'))
      verdict.append(el('strong', record!.correct ? 'You nailed it!' : 'Not this time'))
      result.append(verdict)
      const summary = el('p', '', 'dc-summary')
      summary.textContent = record!.correct
        ? `You chose ${choiceLabel(record!.choice)}, and that was the right read.`
        : `You chose ${choiceLabel(record!.choice)}. The stronger read was ${choiceLabel(scenario.answer)}.`
      result.append(summary)
      const setupName = el('p', '', 'dc-setup')
      setupName.append(el('span', 'Setup: '), el('strong', scenario.name))
      result.append(setupName)
      result.append(el('p', scenario.why, 'dc-why'))

      const stats = el('div', '', 'dc-stats')
      const streakBox = el('div', '', 'dc-stat dc-streak')
      streakBox.append(el('span', 'Daily Streak', 'dc-stat-label'), el('strong', String(store.streak)))
      const bestBox = el('div', '', 'dc-stat dc-best')
      bestBox.append(el('span', 'Best Streak', 'dc-stat-label'), el('strong', String(store.best)))
      const played = Object.values(store.records)
      const right = played.filter(r => r.correct).length
      const scoreBox = el('div', '', 'dc-stat dc-score')
      scoreBox.append(el('span', 'Right so far', 'dc-stat-label'), el('strong', `${right}/${played.length}`))
      stats.append(streakBox, bestBox, scoreBox)
      result.append(stats)
      result.append(el('p', 'Come back tomorrow for a new chart and keep your streak going.', 'dc-foot'))
      wrap.append(result)
    }
  }

  function drawChart(mount: HTMLElement, sc: DailyScenario, revealed: boolean) {
    const W = Math.max(240, Math.floor(mount.clientWidth || 320))
    const H = Math.max(180, Math.floor(mount.clientHeight || 260))
    const padR = 52, padT = 12, padB = 22
    const plotW = W - padR
    const plotH = H - padT - padB
    const shown = revealed ? [...sc.setup, ...sc.outcome] : sc.setup
    const totalSlots = sc.setup.length + sc.outcome.length
    let hi = -Infinity, lo = Infinity
    for (const c of shown) { hi = Math.max(hi, c.h); lo = Math.min(lo, c.l) }
    if (sc.level && sc.level.price <= hi * 1.02 && sc.level.price >= lo * 0.98) { hi = Math.max(hi, sc.level.price); lo = Math.min(lo, sc.level.price) }
    const span = Math.max(hi - lo, hi * 0.01)
    hi += span * 0.08; lo -= span * 0.08
    const y = (v: number) => padT + ((hi - v) / (hi - lo)) * plotH
    const slot = plotW / totalSlots
    const cw = Math.max(2, Math.min(14, slot * 0.64))
    const x = (i: number) => slot * i + slot / 2

    const root = svg('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: 'dc-svg' })
    root.append(svg('rect', { x: 0, y: 0, width: W, height: H, class: 'dc-bg' }))
    for (let k = 0; k <= 4; k++) {
      const v = lo + ((hi - lo) * k) / 4
      const yy = y(v)
      root.append(svg('line', { x1: 0, y1: yy, x2: plotW, y2: yy, class: 'dc-grid' }))
      const t = svg('text', { x: plotW + 6, y: yy + 4, class: 'dc-axis' })
      t.textContent = fmt(v)
      root.append(t)
    }
    if (!revealed) {
      root.append(svg('rect', { x: slot * sc.setup.length, y: padT, width: slot * sc.outcome.length, height: plotH, class: 'dc-future' }))
      const q = svg('text', { x: slot * sc.setup.length + (slot * sc.outcome.length) / 2, y: padT + 18, class: 'dc-future-text', 'text-anchor': 'middle' })
      q.textContent = 'What happens next?'
      root.append(q)
    }
    if (sc.level) {
      const yy = y(sc.level.price)
      root.append(svg('line', { x1: 0, y1: yy, x2: plotW, y2: yy, class: 'dc-level' }))
      const t = svg('text', { x: 6, y: yy - 5, class: 'dc-level-text' })
      t.textContent = sc.level.label
      root.append(t)
    }
    shown.forEach((c, i) => {
      const up = c.c >= c.o
      const cls = 'dc-candle ' + (up ? 'up' : 'down') + (i < sc.setup.length ? ' setup' : ' outcome')
      const g = svg('g', { class: cls })
      g.append(svg('line', { x1: x(i), y1: y(c.h), x2: x(i), y2: y(c.l), class: 'dc-wick' }))
      const top = y(Math.max(c.o, c.c))
      const bh = Math.max(1.2, Math.abs(y(c.o) - y(c.c)))
      g.append(svg('rect', { x: x(i) - cw / 2, y: top, width: cw, height: bh, class: 'dc-body', rx: 0.8 }))
      root.append(g)
    })
    const dx = slot * sc.setup.length
    root.append(svg('line', { x1: dx, y1: padT, x2: dx, y2: padT + plotH, class: 'dc-decision' }))
    const dl = svg('text', { x: dx - 5, y: H - 7, class: 'dc-decision-text', 'text-anchor': 'end' })
    dl.textContent = 'Your decision'
    root.append(dl)
    if (revealed) {
      const ol = svg('text', { x: dx + 5, y: H - 7, class: 'dc-outcome-text' })
      ol.textContent = 'What happened next'
      root.append(ol)
    }
    mount.replaceChildren(root)
  }

  // If the day rolls over (UTC midnight) while open, show the new chart.
  dayTimer = window.setInterval(() => { if (utcDayKey() !== day) { render(); onChange?.() } }, 30000)

  render()
  return {
    refresh: render,
    dispose: () => { observer?.disconnect(); window.clearInterval(dayTimer) },
  }
}

export { dailyScenarios }
